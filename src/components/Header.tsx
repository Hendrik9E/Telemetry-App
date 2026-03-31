import { useNavigate, useLocation } from 'react-router-dom';
import { Plane } from 'lucide-react';
import { ConnectionStatus } from './ConnectionStatus';

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const isLiveMode = location.pathname === '/';
  const isReplayMode = location.pathname.startsWith('/replay');

  return (
    <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600 rounded-lg">
            <Plane className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Halo Dashboard</h1>
            <p className="text-slate-400">Real-time drone telemetry monitoring</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isLiveMode
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            }`}
          >
            Live Mode
          </button>
          <button
            onClick={() => navigate('/replay')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isReplayMode
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            }`}
          >
            Replay Mode
          </button>
          <ConnectionStatus connected={true} />
        </div>
      </div>
    </div>
  );
}
