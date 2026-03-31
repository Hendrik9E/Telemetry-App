import { useState, useEffect } from 'react';
import { History, Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { TelemetrySession, TelemetryData } from '../types/telemetry';

interface SessionReplayProps {
  onReplayData: (data: TelemetryData) => void;
}

export function SessionReplay({ onReplayData }: SessionReplayProps) {
  const [sessions, setSessions] = useState<TelemetrySession[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [telemetryData, setTelemetryData] = useState<TelemetryData[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (selectedSession) {
      loadSessionData(selectedSession);
    }
  }, [selectedSession]);

  useEffect(() => {
    if (isPlaying && currentIndex < telemetryData.length) {
      const timer = setTimeout(() => {
        onReplayData(telemetryData[currentIndex]);
        setCurrentIndex(currentIndex + 1);
      }, 200 / playbackSpeed);

      return () => clearTimeout(timer);
    } else if (currentIndex >= telemetryData.length) {
      setIsPlaying(false);
      setCurrentIndex(0);
    }
  }, [isPlaying, currentIndex, telemetryData, playbackSpeed]);

  async function loadSessions() {
    const { data, error } = await supabase
      .from('telemetry_sessions')
      .select('*')
      .order('started_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error loading sessions:', error);
    } else {
      setSessions(data || []);
    }
  }

  async function loadSessionData(sessionId: string) {
    const { data, error } = await supabase
      .from('telemetry_data')
      .select('*')
      .eq('session_id', sessionId)
      .order('timestamp', { ascending: true });

    if (error) {
      console.error('Error loading session data:', error);
    } else {
      setTelemetryData(data || []);
      setCurrentIndex(0);
      setIsPlaying(false);
    }
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg border border-slate-700">
      <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
        <History className="w-4 h-4" />
        <span>Session Replay</span>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-slate-400 text-sm mb-2">Select Session</label>
          <select
            value={selectedSession || ''}
            onChange={(e) => setSelectedSession(e.target.value)}
            className="w-full bg-slate-700 text-white px-3 py-2 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500"
          >
            <option value="">-- Select a session --</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {new Date(session.started_at).toLocaleString()} - {session.drone_id}
              </option>
            ))}
          </select>
        </div>

        {telemetryData.length > 0 && (
          <>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentIndex(0)}
                className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                disabled={isPlaying}
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex-1 flex items-center justify-center gap-2"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Play</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setCurrentIndex(telemetryData.length - 1)}
                className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                disabled={isPlaying}
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>Progress</span>
                <span>{currentIndex} / {telemetryData.length}</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${(currentIndex / telemetryData.length) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 text-sm mb-2">Playback Speed</label>
              <div className="flex gap-2">
                {[0.5, 1, 2, 5].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setPlaybackSpeed(speed)}
                    className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                      playbackSpeed === speed
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
