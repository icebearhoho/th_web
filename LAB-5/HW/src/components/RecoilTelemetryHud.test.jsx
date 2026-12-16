import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import source from './RecoilTelemetryHud.jsx?raw';
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';

const telemetry = { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 };
const hud = () => screen.getByRole('group', { name: 'Recoil telemetry' });

describe('RecoilTelemetryHud', () => {
  it('shows fps, vertical recoil and sync offset in a labelled group', () => {
    render(<RecoilTelemetryHud telemetry={telemetry} />);
    expect(hud()).toHaveTextContent('60.0 fps');
    expect(hud()).toHaveTextContent('14.2°');
    expect(hud()).toHaveTextContent('0 ms');
  });

  it('writes the status as text, so it never depends on colour alone', () => {
    render(<RecoilTelemetryHud telemetry={telemetry} />);
    expect(screen.getByText('NOMINAL')).toHaveAttribute('data-state', 'NOMINAL');
  });

  it('shows MARGINAL and DESYNC for lower frame rates', () => {
    const { rerender } = render(<RecoilTelemetryHud telemetry={{ ...telemetry, fps: 57 }} />);
    expect(screen.getByText('MARGINAL')).toBeInTheDocument();

    rerender(<RecoilTelemetryHud telemetry={{ ...telemetry, fps: 40 }} />);
    expect(screen.getByText('DESYNC')).toBeInTheDocument();
  });

  it('shows the difference to the zone baseline when a zone is given', () => {
    render(<RecoilTelemetryHud telemetry={telemetry} zone={{ name: 'Zone A', baselineRecoilDeg: 12 }} />);
    expect(hud()).toHaveTextContent('+2.2° vs Zone A');
  });

  it('shows a negative difference with a minus sign', () => {
    render(<RecoilTelemetryHud telemetry={telemetry} zone={{ name: 'Zone A', baselineRecoilDeg: 16 }} />);
    expect(hud()).toHaveTextContent('-1.8° vs Zone A');
  });

  it('shows no comparison line without a zone', () => {
    render(<RecoilTelemetryHud telemetry={telemetry} />);
    expect(hud()).not.toHaveTextContent(' vs ');
  });

  it('is pure CSS and plain markup: no timers, no effects, no inline HTML', () => {
    expect(source).not.toMatch(/useEffect|setInterval|setTimeout|dangerouslySetInnerHTML/);
  });
});
