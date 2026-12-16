import { calcZoneDelta, getBadgeState } from '../lib/telemetry.js';
import '../styles/Hud.css';

// Plain derived markup: everything is computed during render from the props.
export function RecoilTelemetryHud({ telemetry, zone }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
  const state = getBadgeState(fps);
  const delta = calcZoneDelta(verticalRecoilDeg, zone);

  return (
    <div role="group" aria-label="Recoil telemetry" className="hud-overlay-canvas">
      {/* The status is written out, so it never relies on colour alone. */}
      <span className="hud-badge" data-state={state}>
        {state}
      </span>
      <dl className="hud-metrics">
        <div>
          <dt>Frame rate</dt>
          <dd>{fps.toFixed(1)} fps</dd>
        </div>
        <div>
          <dt>Vertical recoil</dt>
          <dd>{verticalRecoilDeg}°</dd>
        </div>
        <div>
          <dt>Sync offset</dt>
          <dd>{syncOffsetMs} ms</dd>
        </div>
      </dl>
      {delta !== null && (
        <p className="hud-zone">
          {delta > 0 ? '+' : ''}
          {delta}° vs {zone.name}
        </p>
      )}
    </div>
  );
}
