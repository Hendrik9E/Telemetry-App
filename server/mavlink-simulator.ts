import dgram from 'dgram';
import { MAVLinkModule } from 'node-mavlink';

const TARGET_HOST = 'localhost';
const TARGET_PORT = 14550;

class MAVLinkSimulator {
  private socket: dgram.Socket;
  private mavlink: any;
  private systemId = 1;
  private componentId = 1;
  private sequence = 0;

  private altitude = 30;
  private latitude = 37.7749; // San Francisco
  private longitude = -122.4194;
  private heading = 0;
  private groundSpeed = 0;
  private airSpeed = 0;
  private batteryVoltage = 12600; // 12.6V
  private batteryPercent = 100;
  private flightMode = 0;
  private armed = false;
  private time = 0;

  constructor() {
    this.socket = dgram.createSocket('udp4');
    this.mavlink = new MAVLinkModule();
    console.log('MAVLink Simulator started');
    this.startSimulation();
  }

  private startSimulation() {
    console.log(`Sending MAVLink telemetry to ${TARGET_HOST}:${TARGET_PORT}`);

    setInterval(() => {
      this.updateSimulatedValues();
      this.sendHeartbeat();
    }, 1000);

    setInterval(() => {
      this.sendGlobalPositionInt();
    }, 200);

    setInterval(() => {
      this.sendVfrHud();
    }, 200);

    setInterval(() => {
      this.sendSysStatus();
    }, 1000);
  }

  private updateSimulatedValues() {
    this.time += 1;

    if (this.time > 5 && !this.armed) {
      this.armed = true;
      this.flightMode = 0; // STABILIZE
      console.log('Drone armed - taking off');
    }

    if (this.armed) {
      if (this.altitude < 50) {
        this.altitude += 0.5;
        this.groundSpeed = 2;
        this.airSpeed = 2.5;
      } else {
        this.groundSpeed = 5 + Math.sin(this.time / 10) * 2;
        this.airSpeed = this.groundSpeed + 1;

        this.latitude += 0.0001 * Math.cos(this.heading * Math.PI / 180);
        this.longitude += 0.0001 * Math.sin(this.heading * Math.PI / 180);

        this.heading = (this.heading + 1) % 360;

        this.altitude = 50 + Math.sin(this.time / 20) * 10;
      }

      this.batteryPercent = Math.max(0, 100 - this.time / 10);
      this.batteryVoltage = 11000 + (this.batteryPercent / 100) * 1600;
    }
  }

  private sendHeartbeat() {
    const message = this.mavlink.createMessage('HEARTBEAT', {
      type: 2, // MAV_TYPE_QUADROTOR
      autopilot: 3, // MAV_AUTOPILOT_ARDUPILOTMEGA
      base_mode: this.armed ? 209 : 81, // Armed/disarmed
      custom_mode: this.flightMode,
      system_status: 4, // MAV_STATE_ACTIVE
      mavlink_version: 3,
    }, this.systemId, this.componentId);

    this.sendMessage(message);
  }

  private sendGlobalPositionInt() {
    const message = this.mavlink.createMessage('GLOBAL_POSITION_INT', {
      time_boot_ms: this.time * 1000,
      lat: Math.round(this.latitude * 1e7),
      lon: Math.round(this.longitude * 1e7),
      alt: Math.round(this.altitude * 1000),
      relative_alt: Math.round(this.altitude * 1000),
      vx: Math.round(this.groundSpeed * 100),
      vy: 0,
      vz: 0,
      hdg: Math.round(this.heading * 100),
    }, this.systemId, this.componentId);

    this.sendMessage(message);
  }

  private sendVfrHud() {
    const message = this.mavlink.createMessage('VFR_HUD', {
      airspeed: this.airSpeed,
      groundspeed: this.groundSpeed,
      heading: Math.round(this.heading),
      throttle: this.armed ? 50 : 0,
      alt: this.altitude,
      climb: 0,
    }, this.systemId, this.componentId);

    this.sendMessage(message);
  }

  private sendSysStatus() {
    const message = this.mavlink.createMessage('SYS_STATUS', {
      onboard_control_sensors_present: 0,
      onboard_control_sensors_enabled: 0,
      onboard_control_sensors_health: 0,
      load: 500,
      voltage_battery: this.batteryVoltage,
      current_battery: -1,
      battery_remaining: Math.round(this.batteryPercent),
      drop_rate_comm: 0,
      errors_comm: 0,
      errors_count1: 0,
      errors_count2: 0,
      errors_count3: 0,
      errors_count4: 0,
    }, this.systemId, this.componentId);

    this.sendMessage(message);
  }

  private sendMessage(message: any) {
    const buffer = message.serialize();
    this.socket.send(buffer, TARGET_PORT, TARGET_HOST, (err) => {
      if (err) {
        console.error('Send error:', err);
      }
    });
  }

  public stop() {
    this.socket.close();
    console.log('Simulator stopped');
  }
}

const simulator = new MAVLinkSimulator();

process.on('SIGINT', () => {
  console.log('\nShutting down simulator...');
  simulator.stop();
  process.exit(0);
});
