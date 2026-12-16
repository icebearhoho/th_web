import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReelCard } from './ReelCard.jsx';

const base = {
  _id: 'reel-1',
  title: 'Himass handcam POV 01',
  videoUrl: 'https://example.com/reel-1.mp4',
};

describe('ReelCard telemetry HUD', () => {
  it('shows the HUD from the reel telemetry fields', () => {
    render(<ReelCard reel={{ ...base, fps: 59.8, verticalRecoilDeg: 14.2, syncOffsetMs: 12 }} />);
    const hud = screen.getByRole('group', { name: 'Recoil telemetry' });
    expect(hud).toHaveTextContent('59.8 fps');
    expect(hud).toHaveTextContent('12 ms');
  });

  it('treats a missing syncOffsetMs as 0 ms', () => {
    render(<ReelCard reel={{ ...base, fps: 60, verticalRecoilDeg: 14.2 }} />);
    expect(screen.getByRole('group', { name: 'Recoil telemetry' })).toHaveTextContent('0 ms');
  });

  it('shows no HUD for a reel without telemetry', () => {
    render(<ReelCard reel={base} />);
    expect(screen.queryByRole('group', { name: 'Recoil telemetry' })).not.toBeInTheDocument();
  });
});
