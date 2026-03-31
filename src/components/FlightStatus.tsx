import { Radio, Shield, ShieldAlert } from 'lucide-react';

interface FlightStatusProps {
  flightMode?: string;
  armed?: boolean;
  batteryPercent?: number;
}

export function FlightStatus({ flightMode, armed, batteryPercent }: FlightStatusProps) {
  const getBatteryStatus = () => {
    if (batteryPercent === undefined) return 'normal';
    if (batteryPercent < 20) return 'danger';
    if (batteryPercent < 40) return 'warning';
    return 'normal';
  };

  const batteryStatus = getBatteryStatus();

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg border border-slate-700">
      <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
        <Radio className="w-4 h-4" />
        <span>Flight Status</span>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
          <span className="text-slate-400 text-sm">Flight Mode</span>
          <span className="text-white font-semibold">{flightMode || 'UNKNOWN'}</span>
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
          <span className="text-slate-400 text-sm">Armed Status</span>
          <div className="flex items-center gap-2">
            {armed ? (
              <>
                <ShieldAlert className="w-4 h-4 text-red-500" />
                <span className="text-red-500 font-semibold">ARMED</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 text-slate-500" />
                <span className="text-slate-500 font-semibold">DISARMED</span>
              </>
            )}
          </div>
        </div>

        {batteryPercent !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Battery Level</span>
              <span className={`font-semibold ${
                batteryStatus === 'danger' ? 'text-red-500' :
                batteryStatus === 'warning' ? 'text-amber-500' :
                'text-green-500'
              }`}>
                {batteryPercent.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  batteryStatus === 'danger' ? 'bg-red-500' :
                  batteryStatus === 'warning' ? 'bg-amber-500' :
                  'bg-green-500'
                }`}
                style={{ width: `${batteryPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
