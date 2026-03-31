import { useEffect, useState } from 'react';
import { Plane, Clock, Signal } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { TelemetrySession } from '../types/telemetry';

interface LiveFlightData extends TelemetrySession {
  lastUpdate?: string;
  altitude?: number;
  groundSpeed?: number;
}

export function LiveFlights() {
  const [liveFlights, setLiveFlights] = useState<LiveFlightData[]>([]);

  useEffect(() => {
    loadLiveFlights();

    const interval = setInterval(() => {
      loadLiveFlights();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  async function loadLiveFlights() {
    const { data: sessions, error: sessionsError } = await supabase
      .from('telemetry_sessions')
      .select('*')
      .is('ended_at', null)
      .order('started_at', { ascending: false });

    if (sessionsError) {
      console.error('Error loading live flights:', sessionsError);
      return;
    }

    if (!sessions || sessions.length === 0) {
      setLiveFlights([]);
      return;
    }

    const flightsWithData = await Promise.all(
      sessions.map(async (session) => {
        const { data: latestTelemetry } = await supabase
          .from('telemetry_data')
          .select('timestamp, altitude, ground_speed')
          .eq('session_id', session.id)
          .order('timestamp', { ascending: false })
          .limit(1)
          .maybeSingle();

        return {
          ...session,
          lastUpdate: latestTelemetry?.timestamp,
          altitude: latestTelemetry?.altitude,
          groundSpeed: latestTelemetry?.ground_speed,
        };
      })
    );

    setLiveFlights(flightsWithData);
  }

  const getTimeSinceUpdate = (lastUpdate?: string) => {
    if (!lastUpdate) return 'No data';

    const seconds = Math.floor((Date.now() - new Date(lastUpdate).getTime()) / 1000);

    if (seconds < 10) return 'Just now';
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
  };

  const getStatusColor = (lastUpdate?: string) => {
    if (!lastUpdate) return 'bg-slate-500';

    const seconds = Math.floor((Date.now() - new Date(lastUpdate).getTime()) / 1000);

    if (seconds < 10) return 'bg-green-500';
    if (seconds < 30) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Signal className="w-4 h-4" />
          <span>Live Flights</span>
        </div>
        <div className="px-2 py-1 bg-slate-700 rounded text-xs text-slate-400">
          {liveFlights.length} active
        </div>
      </div>

      <div className="space-y-3">
        {liveFlights.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Plane className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No active flights</p>
            <p className="text-xs mt-1">Start the server to begin tracking</p>
          </div>
        ) : (
          liveFlights.map((flight) => (
            <div
              key={flight.id}
              className="p-4 bg-slate-700 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Plane className="w-5 h-5 text-blue-400" />
                  <div>
                    <div className="text-white font-semibold">{flight.drone_id}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Started {new Date(flight.started_at).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{getTimeSinceUpdate(flight.lastUpdate)}</span>
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(flight.lastUpdate)} animate-pulse`} />
                </div>
              </div>

              {flight.altitude !== undefined && flight.groundSpeed !== undefined && (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Altitude</span>
                    <span className="text-white font-mono">{flight.altitude.toFixed(1)}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Speed</span>
                    <span className="text-white font-mono">{flight.groundSpeed.toFixed(1)}m/s</span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
