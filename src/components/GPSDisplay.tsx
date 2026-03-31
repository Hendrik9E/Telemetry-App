import { MapPin, Navigation } from 'lucide-react';

interface GPSDisplayProps {
  latitude?: number;
  longitude?: number;
  heading?: number;
}

export function GPSDisplay({ latitude, longitude, heading }: GPSDisplayProps) {
  const hasGPS = latitude !== undefined && longitude !== undefined;

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg border border-slate-700">
      <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
        <MapPin className="w-4 h-4" />
        <span>GPS Position</span>
      </div>

      {hasGPS ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500 mb-1">Latitude</div>
              <div className="text-lg font-mono text-white">{latitude.toFixed(6)}°</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Longitude</div>
              <div className="text-lg font-mono text-white">{longitude.toFixed(6)}°</div>
            </div>
          </div>

          {heading !== undefined && (
            <div className="flex items-center gap-3 pt-3 border-t border-slate-700">
              <Navigation
                className="w-5 h-5 text-blue-400"
                style={{ transform: `rotate(${heading}deg)` }}
              />
              <div>
                <div className="text-xs text-slate-500">Heading</div>
                <div className="text-lg font-mono text-white">{heading.toFixed(0)}°</div>
              </div>
            </div>
          )}

          <a
            href={`https://www.google.com/maps?q=${latitude},${longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-sm text-blue-400 hover:text-blue-300 transition-colors mt-4 py-2 bg-slate-700 rounded-lg"
          >
            View on Google Maps
          </a>
        </div>
      ) : (
        <div className="text-slate-500 text-center py-8">
          No GPS data available
        </div>
      )}
    </div>
  );
}
