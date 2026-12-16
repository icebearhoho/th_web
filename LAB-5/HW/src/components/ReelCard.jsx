import { ChevronUp, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { endorseReel } from '../api/reels.js';
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';

export function ReelCard({ reel }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [endorsements, setEndorsements] = useState(reel.endorsements ?? 0);
  const [endorseFailed, setEndorseFailed] = useState(false);

  // Viewport auto-play engine: play at 75% visibility, pause when it leaves.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Trap the rejection when the browser blocks unmuted autoplay.
          videoRef.current?.play().catch(() => setMuted(true));
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 }
    );

    if (containerRef.current) observer.observe(containerRef.current);

    // Explicit teardown prevents observer leaks.
    return () => observer.disconnect();
  }, []);

  const handleToggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch(() => setMuted(true));
    }
  };

  // The button is never disabled while a request is pending, so every click
  // reaches the server. The server's atomic $inc is the single source of truth;
  // Math.max keeps a late, lower response from rolling the count back.
  const handleEndorse = () => {
    setEndorseFailed(false);
    endorseReel(reel._id)
      .then((updated) => {
        setEndorsements((current) => Math.max(current, updated.endorsements));
      })
      .catch(() => setEndorseFailed(true));
  };

  const tickerText = `HANDCAM TELEMETRY // ${reel.title} // 60FPS`;

  return (
    <article ref={containerRef} className="reel-card">
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      {typeof reel.fps === 'number' && typeof reel.verticalRecoilDeg === 'number' && (
        <RecoilTelemetryHud
          telemetry={{
            fps: reel.fps,
            verticalRecoilDeg: reel.verticalRecoilDeg,
            syncOffsetMs: reel.syncOffsetMs ?? 0,
          }}
        />
      )}
      <h2 className="reel-title">{reel.title}</h2>
      <button
        type="button"
        className="reel-toggle"
        aria-pressed={isPlaying}
        aria-label="Toggle reel playback"
        onClick={handleToggle}
      >
        {isPlaying ? <Pause aria-hidden="true" size={22} /> : <Play aria-hidden="true" size={22} />}
      </button>
      <button
        type="button"
        className="reel-endorse"
        aria-label={`Endorse ${reel.title}`}
        onClick={handleEndorse}
      >
        <ChevronUp aria-hidden="true" size={20} />
        <output>{endorsements}</output>
      </button>
      {endorseFailed && (
        <p role="alert" className="reel-error">
          Could not endorse this reel. Try again.
        </p>
      )}
      <div className="ticker" aria-hidden="true">
        <p className="ticker-track">
          <span>{tickerText}</span>
          <span>{tickerText}</span>
        </p>
      </div>
    </article>
  );
}
