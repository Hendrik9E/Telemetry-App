import { useState, useRef, useEffect } from 'react';
import { Video, VideoOff, Maximize2, Minimize2, Settings } from 'lucide-react';

interface LiveVideoProps {
  videoUrl?: string;
}

export function LiveVideo({ videoUrl }: LiveVideoProps) {
  const defaultVideoUrl = 'https://www.youtube.com/embed/ZquwIAXB_3M';
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [activeUrl, setActiveUrl] = useState(videoUrl || defaultVideoUrl);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (videoUrl) {
      setActiveUrl(videoUrl);
    }
  }, [videoUrl]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoContainerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customUrl.trim()) {
      setActiveUrl(customUrl.trim());
      setShowSettings(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div
      ref={videoContainerRef}
      className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 overflow-hidden"
    >
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Video className="w-4 h-4" />
          <span>Live Flight Video</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
            title="Video Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="p-4 bg-slate-700 border-b border-slate-600">
          <form onSubmit={handleUrlSubmit} className="space-y-3">
            <div>
              <label className="block text-slate-400 text-sm mb-2">
                Video Stream URL
              </label>
              <input
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="rtsp://... or http://... or ws://..."
                className="w-full bg-slate-800 text-white px-3 py-2 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
            <div className="text-xs text-slate-400 space-y-1">
              <p>Supported formats:</p>
              <ul className="list-disc list-inside pl-2 space-y-1">
                <li>YouTube URLs (e.g., https://youtu.be/VIDEO_ID)</li>
                <li>RTSP streams (requires browser extension or media server)</li>
                <li>HTTP/HTTPS video streams (MJPEG, HLS)</li>
                <li>WebRTC streams</li>
                <li>Direct video file URLs (MP4, WebM)</li>
              </ul>
            </div>
          </form>
        </div>
      )}

      <div className="relative bg-black aspect-video">
        {activeUrl ? (
          <>
            {activeUrl.includes('youtube.com') || activeUrl.includes('youtu.be') ? (
              <iframe
                className="w-full h-full"
                src={activeUrl}
                title="Live Flight Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : activeUrl.endsWith('.m3u8') ? (
              <video
                className="w-full h-full object-contain"
                controls
                autoPlay
                muted
                playsInline
              >
                <source src={activeUrl} type="application/x-mpegURL" />
                Your browser does not support HLS video playback.
              </video>
            ) : activeUrl.startsWith('rtsp://') ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-8">
                <VideoOff className="w-16 h-16 mb-4 opacity-50" />
                <p className="text-center mb-2">RTSP streams require a media server</p>
                <p className="text-sm text-slate-500 text-center">
                  Consider using a tool like FFmpeg or GStreamer to convert RTSP to WebRTC/HLS
                </p>
                <p className="text-xs text-slate-600 mt-4 font-mono break-all text-center">
                  {activeUrl}
                </p>
              </div>
            ) : (
              <video
                className="w-full h-full object-contain"
                controls
                autoPlay
                muted
                playsInline
                src={activeUrl}
              >
                Your browser does not support video playback.
              </video>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
            <VideoOff className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-center mb-2">No video stream configured</p>
            <p className="text-sm text-slate-500 text-center">
              Click the settings icon to configure a video stream
            </p>
            <button
              onClick={() => setShowSettings(true)}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
            >
              Configure Video Stream
            </button>
          </div>
        )}
      </div>

      <div className="p-3 bg-slate-750 border-t border-slate-700">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            {activeUrl ? (
              <>Stream: {activeUrl.substring(0, 50)}{activeUrl.length > 50 ? '...' : ''}</>
            ) : (
              'No stream'
            )}
          </span>
          {activeUrl && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span>LIVE</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
