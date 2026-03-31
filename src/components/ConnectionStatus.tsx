import { Wifi, WifiOff } from 'lucide-react';

interface ConnectionStatusProps {
  connected: boolean;
}

export function ConnectionStatus({ connected }: ConnectionStatusProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700">
      {connected ? (
        <>
          <Wifi className="w-5 h-5 text-green-500" />
          <span className="text-sm text-slate-300">Connected</span>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </>
      ) : (
        <>
          <WifiOff className="w-5 h-5 text-red-500" />
          <span className="text-sm text-slate-300">Disconnected</span>
          <div className="w-2 h-2 rounded-full bg-red-500" />
        </>
      )}
    </div>
  );
}
