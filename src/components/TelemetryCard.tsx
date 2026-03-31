import { Video as LucideIcon } from 'lucide-react';

interface TelemetryCardProps {
  title: string;
  value: string | number | undefined;
  unit?: string;
  icon: LucideIcon;
  status?: 'normal' | 'warning' | 'danger';
}

export function TelemetryCard({ title, value, unit, icon: Icon, status = 'normal' }: TelemetryCardProps) {
  const statusColors = {
    normal: 'bg-blue-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
  };

  const displayValue = value !== undefined && value !== null ? value : '--';

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg border border-slate-700 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
            <Icon className="w-4 h-4" />
            <span>{title}</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {displayValue}
            {unit && value !== undefined && <span className="text-xl text-slate-400 ml-1">{unit}</span>}
          </div>
        </div>
        <div className={`w-2 h-2 rounded-full ${statusColors[status]} shadow-lg`} />
      </div>
    </div>
  );
}
