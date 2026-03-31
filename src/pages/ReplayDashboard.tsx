import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Gauge, Wind, Mountain, Battery, Clock } from 'lucide-react';
import { getFlightById } from '../utils/mockFlightData';
import { TelemetryCard } from '../components/TelemetryCard';
import { GPSDisplay } from '../components/GPSDisplay';
import { FlightStatus } from '../components/FlightStatus';
import { LiveVideo } from '../components/LiveVideo';
import type { TelemetryData } from '../types/telemetry';

export function ReplayDashboard() {
  const { flightId } = useParams<{ flightId: string }>();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const flight = flightId ? getFlightById(flightId) : undefined;
  const telemetry: TelemetryData | undefined = flight?.telemetryData[currentIndex];

  useEffect(() => {
    if (!flight) return;

    let interval: NodeJS.Timeout | undefined;

    if (isPlaying && currentIndex < flight.telemetryData.length - 1) {
      interval = setInterval(() => {
        setCurrentIndex(prev => {
          if (prev >= flight.telemetryData.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 500 / playbackSpeed);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentIndex, flight, playbackSpeed]);

  if (!flight || !telemetry) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Flight not found</div>
      </div>
    );
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }) + ' at ' + date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getBatteryStatus = () => {
    if (!telemetry?.batteryPercent) return 'normal';
    if (telemetry.batteryPercent < 20) return 'danger';
    if (telemetry.batteryPercent < 40) return 'warning';
    return 'normal';
  };

  const progress = (currentIndex / (flight.telemetryData.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/replay')}
            className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Flight History</span>
          </button>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Flight Replay: {formatDate(flight.date)}
              </h1>
              <p className="text-slate-400">Duration: {flight.duration} minutes</p>
            </div>
          </div>

          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 mb-4">
            <div className="flex items-center gap-4 mb-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                {isPlaying ? 'Pause' : 'Play'}
              </button>

              <button
                onClick={() => setCurrentIndex(0)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
              >
                Reset
              </button>

              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                className="px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600"
              >
                <option value={0.5}>0.5x</option>
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={4}>4x</option>
              </select>

              <div className="flex items-center gap-2 text-slate-300 ml-auto">
                <Clock className="w-4 h-4" />
                <span>
                  {currentIndex + 1} / {flight.telemetryData.length} data points
                </span>
              </div>
            </div>

            <div className="relative w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-blue-600 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {telemetry && (
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Clock className="w-4 h-4" />
              <span>Timestamp: {new Date(telemetry.timestamp).toLocaleString()}</span>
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
              value={telemetry?.altitude?.toFixed(1)}
              unit="m"
              icon={Mountain}
            />
            <TelemetryCard
              title="Ground Speed"
              value={telemetry?.groundSpeed?.toFixed(1)}
              unit="m/s"
              icon={Gauge}
            />
            <TelemetryCard
              title="Air Speed"
              value={telemetry?.airSpeed?.toFixed(1)}
              unit="m/s"
              icon={Wind}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <TelemetryCard
            title="Battery Voltage"
            value={telemetry?.batteryVoltage?.toFixed(2)}
            unit="V"
            icon={Battery}
            status={getBatteryStatus()}
          />
          <TelemetryCard
            title="Battery Remaining"
            value={telemetry?.batteryPercent?.toFixed(0)}
            unit="%"
            icon={Battery}
            status={getBatteryStatus()}
          />
          <TelemetryCard
            title="Heading"
            value={telemetry?.heading?.toFixed(0)}
            unit="°"
            icon={Gauge}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
          <div className="bg-slate-800 rounded-lg p-6 shadow-lg border border-slate-700">
            <h3 className="text-white font-semibold mb-4">Flight Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Max Altitude:</span>
                <span className="text-white font-medium">{flight.maxAltitude.toFixed(0)}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Max Speed:</span>
                <span className="text-white font-medium">{flight.maxSpeed.toFixed(1)}m/s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Distance:</span>
                <span className="text-white font-medium">{flight.distance.toFixed(2)}km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Duration:</span>
                <span className="text-white font-medium">{flight.duration}min</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
