export interface TelemetryData {
  timestamp: string;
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

export interface TelemetrySession {
  id: string;
  drone_id: string;
  started_at: string;
  ended_at: string | null;
  created_at: string;
}
