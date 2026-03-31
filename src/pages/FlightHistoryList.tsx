import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Mountain, Gauge, Navigation } from 'lucide-react';
import { generateHistoricalFlights } from '../utils/mockFlightData';

export function FlightHistoryList() {
  const navigate = useNavigate();
  const flights = generateHistoricalFlights();

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Flight History</h2>
          <p className="text-slate-400">Review and analyze previous flight sessions</p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {flights.map((flight) => (
            <button
              key={flight.id}
              onClick={() => navigate(`/replay/${flight.id}`)}
              className="bg-slate-800 rounded-lg p-6 shadow-lg border border-slate-700 hover:border-blue-500 hover:shadow-xl transition-all duration-300 text-left group"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 text-white mb-2">
                    <Calendar className="w-5 h-5 text-blue-400" />
                    <h3 className="text-xl font-semibold">{formatDate(flight.date)}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Clock className="w-4 h-4" />
                    <span>Departed at {formatTime(flight.date)}</span>
                  </div>
                </div>
                <div className="px-3 py-1 bg-blue-600 rounded-lg text-white text-sm font-medium">
                  {formatDuration(flight.duration)}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-900 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Mountain className="w-4 h-4" />
                    <span className="text-xs">Max Altitude</span>
                  </div>
                  <p className="text-white text-lg font-semibold">
                    {flight.maxAltitude.toFixed(0)}m
                  </p>
                </div>

                <div className="bg-slate-900 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Gauge className="w-4 h-4" />
                    <span className="text-xs">Max Speed</span>
                  </div>
                  <p className="text-white text-lg font-semibold">
                    {flight.maxSpeed.toFixed(1)}m/s
                  </p>
                </div>

                <div className="bg-slate-900 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Navigation className="w-4 h-4" />
                    <span className="text-xs">Distance</span>
                  </div>
                  <p className="text-white text-lg font-semibold">
                    {flight.distance.toFixed(2)}km
                  </p>
                </div>

                <div className="bg-slate-900 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs">Data Points</span>
                  </div>
                  <p className="text-white text-lg font-semibold">
                    {flight.telemetryData.length}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end text-blue-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
                <span>View Flight Details →</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
