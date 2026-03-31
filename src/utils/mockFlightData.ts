import type { TelemetryData } from '../types/telemetry';

export interface HistoricalFlight {
  id: string;
  date: Date;
  duration: number;
  maxAltitude: number;
  maxSpeed: number;
  distance: number;
  telemetryData: TelemetryData[];
}

export function generateHistoricalFlights(): HistoricalFlight[] {
  const flights: HistoricalFlight[] = [];
  const now = new Date();

  for (let i = 0; i < 5; i++) {
    const flightDate = new Date(now);
    flightDate.setDate(flightDate.getDate() - (i + 1));

    const hour = 8 + Math.floor(Math.random() * 10);
    const minute = Math.floor(Math.random() * 60);
    flightDate.setHours(hour, minute, 0, 0);

    const duration = 15 + Math.floor(Math.random() * 30);
    const maxAltitude = 50 + Math.random() * 150;
    const maxSpeed = 10 + Math.random() * 15;
    const distance = (duration * 60 * maxSpeed * 0.7) / 1000;

    flights.push({
      id: `flight-${i}`,
      date: flightDate,
      duration,
      maxAltitude,
      maxSpeed,
      distance,
      telemetryData: generateTelemetrySequence(flightDate, duration),
    });
  }

  return flights;
}

function generateTelemetrySequence(startDate: Date, durationMinutes: number): TelemetryData[] {
  const telemetry: TelemetryData[] = [];
  const points = durationMinutes * 2;

  const baseAltitude = 50 + Math.random() * 100;
  const baseSpeed = 10 + Math.random() * 10;
  const baseLat = 37.7749 + (Math.random() - 0.5) * 0.1;
  const baseLon = -122.4194 + (Math.random() - 0.5) * 0.1;

  for (let i = 0; i < points; i++) {
    const progress = i / points;
    const timestamp = new Date(startDate.getTime() + (durationMinutes * 60000 * progress));

    const phase = progress < 0.2 ? 'takeoff' :
                  progress > 0.8 ? 'landing' : 'cruise';

    let altitude = baseAltitude;
    let speed = baseSpeed;

    if (phase === 'takeoff') {
      altitude = baseAltitude * (progress / 0.2);
      speed = baseSpeed * (progress / 0.2);
    } else if (phase === 'landing') {
      const landingProgress = (progress - 0.8) / 0.2;
      altitude = baseAltitude * (1 - landingProgress);
      speed = baseSpeed * (1 - landingProgress);
    } else {
      altitude = baseAltitude + Math.sin(progress * Math.PI * 4) * 20;
      speed = baseSpeed + Math.sin(progress * Math.PI * 3) * 3;
    }

    const batteryPercent = 100 - (progress * 60);
    const batteryVoltage = 12.6 - (progress * 1.2);

    telemetry.push({
      timestamp: timestamp.toISOString(),
      latitude: baseLat + Math.sin(progress * Math.PI * 2) * 0.005,
      longitude: baseLon + Math.cos(progress * Math.PI * 2) * 0.005,
      altitude: Math.max(0, altitude + (Math.random() - 0.5) * 5),
      heading: (progress * 360 + (Math.random() - 0.5) * 20) % 360,
      groundSpeed: Math.max(0, speed + (Math.random() - 0.5) * 2),
      airSpeed: Math.max(0, speed + (Math.random() - 0.5) * 2 + 1),
      batteryVoltage: Math.max(10.5, batteryVoltage),
      batteryPercent: Math.max(20, batteryPercent),
      flightMode: phase === 'takeoff' ? 'GUIDED' :
                  phase === 'landing' ? 'LAND' : 'AUTO',
      armed: phase !== 'landing' || progress < 0.95,
      sessionId: `session-${startDate.toISOString().split('T')[0]}`,
    });
  }

  return telemetry;
}

export function getFlightById(id: string): HistoricalFlight | undefined {
  const flights = generateHistoricalFlights();
  return flights.find(f => f.id === id);
}
