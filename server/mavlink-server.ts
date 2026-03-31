import dgram from 'dgram';
import { WebSocketServer, WebSocket } from 'ws';
import { MAVLinkModule } from 'node-mavlink';
import { createClient } from '@supabase/supabase-js';

const UDP_PORT = 14550; // Standard MAVLink UDP port
const WS_PORT = 8080;
const FORWARD_HOST = 'localhost';
const FORWARD_PORT = 14551; // Forward to another port

interface TelemetryData {
  timestamp: Date;
  altitude?: number;
  groundSpeed?: number;
  airSpeed?: number;
  latitude?: number;
  longitude?: number;
  heading?: number;
  batteryVoltage?: number;
  batteryPercent?: number;
  flightMode?: string;
  armed?: boolean;
  rawData?: any;
}

class MAVLinkTelemetryServer {
  private udpServer: dgram.Socket;
  private forwardSocket: dgram.Socket;
  private wsServer: WebSocketServer;
  private mavlink: any;
  private clients: Set<WebSocket> = new Set();
  private supabase: any;
  private currentSessionId: string | null = null;
  private telemetryBuffer: TelemetryData[] = [];
  private flushInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.udpServer = dgram.createSocket('udp4');
    this.forwardSocket = dgram.createSocket('udp4');
    this.wsServer = new WebSocketServer({ port: WS_PORT });
    this.mavlink = new MAVLinkModule();

    const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';
    this.supabase = createClient(supabaseUrl, supabaseKey);

    this.setupUDPServer();
    this.setupWebSocketServer();
    this.setupMAVLink();
    this.startSession();
    this.startFlushInterval();
  }

  private async startSession() {
    try {
      const { data, error } = await this.supabase
        .from('telemetry_sessions')
        .insert({
          drone_id: 'drone_001',
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating session:', error);
      } else {
        this.currentSessionId = data.id;
        console.log('Started telemetry session:', this.currentSessionId);
      }
    } catch (err) {
      console.error('Failed to start session:', err);
    }
  }

  private setupUDPServer() {
    this.udpServer.on('message', (msg, rinfo) => {
      console.log(`Received ${msg.length} bytes from ${rinfo.address}:${rinfo.port}`);

      this.forwardSocket.send(msg, FORWARD_PORT, FORWARD_HOST, (err) => {
        if (err) {
          console.error('Forward error:', err);
        }
      });

      this.mavlink.parse(msg);
    });

    this.udpServer.on('listening', () => {
      const address = this.udpServer.address();
      console.log(`UDP Server listening on ${address.address}:${address.port}`);
    });

    this.udpServer.on('error', (err) => {
      console.error('UDP Server error:', err);
    });

    this.udpServer.bind(UDP_PORT);
  }

  private setupWebSocketServer() {
    this.wsServer.on('connection', (ws: WebSocket) => {
      console.log('New WebSocket client connected');
      this.clients.add(ws);

      ws.on('close', () => {
        console.log('WebSocket client disconnected');
        this.clients.delete(ws);
      });

      ws.on('error', (err) => {
        console.error('WebSocket error:', err);
        this.clients.delete(ws);
      });
    });

    console.log(`WebSocket Server listening on port ${WS_PORT}`);
  }

  private setupMAVLink() {
    this.mavlink.on('message', (message: any) => {
      const telemetry = this.extractTelemetry(message);

      if (telemetry) {
        this.broadcast(telemetry);
        this.bufferTelemetry(telemetry);
      }
    });

    this.mavlink.on('error', (err: any) => {
      console.error('MAVLink parse error:', err);
    });
  }

  private extractTelemetry(message: any): TelemetryData | null {
    const telemetry: TelemetryData = {
      timestamp: new Date(),
      rawData: message,
    };

    let hasData = false;

    if (message.name === 'GLOBAL_POSITION_INT') {
      telemetry.altitude = message.relative_alt / 1000; // mm to m
      telemetry.latitude = message.lat / 1e7;
      telemetry.longitude = message.lon / 1e7;
      telemetry.heading = message.hdg / 100;
      hasData = true;
    }

    if (message.name === 'VFR_HUD') {
      telemetry.groundSpeed = message.groundspeed;
      telemetry.airSpeed = message.airspeed;
      telemetry.altitude = message.alt;
      telemetry.heading = message.heading;
      hasData = true;
    }

    if (message.name === 'SYS_STATUS') {
      telemetry.batteryVoltage = message.voltage_battery / 1000;
      telemetry.batteryPercent = message.battery_remaining;
      hasData = true;
    }

    if (message.name === 'HEARTBEAT') {
      telemetry.flightMode = this.getFlightMode(message.custom_mode);
      telemetry.armed = (message.base_mode & 128) !== 0;
      hasData = true;
    }

    return hasData ? telemetry : null;
  }

  private getFlightMode(customMode: number): string {
    const modes: { [key: number]: string } = {
      0: 'STABILIZE',
      1: 'ACRO',
      2: 'ALT_HOLD',
      3: 'AUTO',
      4: 'GUIDED',
      5: 'LOITER',
      6: 'RTL',
      7: 'CIRCLE',
      9: 'LAND',
    };
    return modes[customMode] || `UNKNOWN(${customMode})`;
  }

  private broadcast(telemetry: TelemetryData) {
    const message = JSON.stringify(telemetry);
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  private bufferTelemetry(telemetry: TelemetryData) {
    this.telemetryBuffer.push(telemetry);
  }

  private startFlushInterval() {
    this.flushInterval = setInterval(() => {
      this.flushTelemetryBuffer();
    }, 5000); // Flush every 5 seconds
  }

  private async flushTelemetryBuffer() {
    if (this.telemetryBuffer.length === 0 || !this.currentSessionId) {
      return;
    }

    const buffer = [...this.telemetryBuffer];
    this.telemetryBuffer = [];

    try {
      const records = buffer.map((telemetry) => ({
        session_id: this.currentSessionId,
        timestamp: telemetry.timestamp.toISOString(),
        altitude: telemetry.altitude,
        ground_speed: telemetry.groundSpeed,
        air_speed: telemetry.airSpeed,
        latitude: telemetry.latitude,
        longitude: telemetry.longitude,
        heading: telemetry.heading,
        battery_voltage: telemetry.batteryVoltage,
        battery_percent: telemetry.batteryPercent,
        flight_mode: telemetry.flightMode,
        armed: telemetry.armed,
        raw_data: telemetry.rawData,
      }));

      const { error } = await this.supabase
        .from('telemetry_data')
        .insert(records);

      if (error) {
        console.error('Error saving telemetry:', error);
        this.telemetryBuffer.unshift(...buffer);
      } else {
        console.log(`Saved ${records.length} telemetry records to database`);
      }
    } catch (err) {
      console.error('Failed to flush telemetry buffer:', err);
      this.telemetryBuffer.unshift(...buffer);
    }
  }

  public async stop() {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }

    await this.flushTelemetryBuffer();

    if (this.currentSessionId) {
      await this.supabase
        .from('telemetry_sessions')
        .update({ ended_at: new Date().toISOString() })
        .eq('id', this.currentSessionId);
    }

    this.udpServer.close();
    this.forwardSocket.close();
    this.wsServer.close();
    console.log('Server stopped');
  }
}

const server = new MAVLinkTelemetryServer();

process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await server.stop();
  process.exit(0);
});
