import { Gauge, Wind, Mountain, Battery, Clock } from 'lucide-react';
import { useTelemetryWebSocket } from '../hooks/useTelemetryWebSocket';
import { TelemetryCard } from '../components/TelemetryCard';
import { GPSDisplay } from '../components/GPSDisplay';
import { FlightStatus } from '../components/FlightStatus';
import { LiveFlights } from '../components/LiveFlights';
import { LiveVideo } from '../components/LiveVideo';

export function LiveDashboard() {
  const { telemetry } = useTelemetryWebSocket();

  const getBatteryStatus = () => {
    if (!telemetry?.batteryPercent) return 'normal';
    if (telemetry.batteryPercent < 20) return 'danger';
    if (telemetry.batteryPercent < 40) return 'warning';
    return 'normal';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          {telemetry && (
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Clock className="w-4 h-4" />
              <span>Last Update: {new Date(telemetry.timestamp).toLocaleString()}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
          <div className="lg:col-span-3">
            <LiveVideo />
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 gap-6">
            <TelemetryCard
              title="Altitude"
              value= "30" // mock data for testing
              unit="m"
              icon={Mountain}
            />
            <TelemetryCard
              title="Ground Speed"
              value="22" // mock data for testing
              unit="m/s"
              icon={Gauge}
            />
            <TelemetryCard
              title="Air Speed"
              value="0.6" // mock data for testing
              unit="m/s"
              icon={Wind}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <TelemetryCard
            title="Battery Voltage"
            value="12.5" // mock data for testing
            unit="V"
            icon={Battery}
            status={getBatteryStatus()}
          />
          <TelemetryCard
            title="Battery Remaining"
            value="50" // mock data for testing
            unit="%"
            icon={Battery}
            status={getBatteryStatus()}
          />
          <TelemetryCard
            title="Heading"
            value="-5" // mock data for testing
            unit="°"
            icon={Gauge}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <GPSDisplay
            latitude={telemetry?.latitude}
            longitude={telemetry?.longitude}
            heading={telemetry?.heading}
          />
          <FlightStatus
            flightMode={telemetry?.flightMode}
            armed={telemetry?.armed}
            batteryPercent={telemetry?.batteryPercent}
          />
          <LiveFlights />
        </div>
      </div>
    </div>
  );
}
