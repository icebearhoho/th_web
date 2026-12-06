import { useEffect, useRef, useState } from 'react';

export function ReelCard({ reel }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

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
      <h2 className="reel-title">{reel.title}</h2>
      <button
        type="button"
        className="reel-toggle"
        aria-pressed={isPlaying}
        aria-label="Toggle reel playback"
        onClick={handleToggle}
      >
        <span aria-hidden="true">{isPlaying ? '❚❚' : '▶'}</span>
      </button>
      <div className="ticker" aria-hidden="true">
        <p className="ticker-track">
          <span>{tickerText}</span>
          <span>{tickerText}</span>
        </p>
      </div>
    </article>
  );
}
