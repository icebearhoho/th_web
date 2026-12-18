import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { StoryProps } from '../types/feed';
import { StoriesStrip } from './StoriesStrip';

const sampleStories: StoryProps[] = [
  {
    _id: 'story-himass-1',
    player: 'Himass',
    title: 'R14 240fps Handcam',
    matchCode: 'PGC-R14',
    timestamp: '14:10',
    severity: 'verified',
    summary: 'Raw 240fps overhead camera matches server tick #48210 within 2ms.',
  },
  {
    _id: 'story-tanvuu-2',
    player: 'TanVuu',
    title: 'USB Checksum Dump',
    matchCode: 'PGC-R14',
    timestamp: '14:22',
    severity: 'critical',
    summary: 'Zero unsigned drivers detected during pre-match hardware verification.',
  },
];

describe('StoriesStrip (real-time player incident logs — Sprint 1, S1.1)', () => {
  it('renders all player incident stories as accessible <button> items with zero console warnings', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <StoriesStrip stories={sampleStories} selectedStoryId={null} onSelectStory={vi.fn()} />,
    );

    const himassBtn = screen.getByRole('button', { name: /himass.*r14 240fps handcam/i });
    const tanvuuBtn = screen.getByRole('button', { name: /tanvuu.*usb checksum dump/i });

    expect(himassBtn).toHaveAttribute('aria-pressed', 'false');
    expect(tanvuuBtn).toHaveAttribute('aria-pressed', 'false');
    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('calls onSelectStory on click and displays the active incident log summary', async () => {
    const user = userEvent.setup();
    const onSelectStory = vi.fn();

    render(
      <StoriesStrip
        stories={sampleStories}
        selectedStoryId="story-himass-1"
        onSelectStory={onSelectStory}
      />,
    );

    const himassBtn = screen.getByRole('button', { name: /himass.*r14 240fps handcam/i });
    expect(himassBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Raw 240fps overhead camera matches server tick/i)).toBeInTheDocument();

    const tanvuuBtn = screen.getByRole('button', { name: /tanvuu.*usb checksum dump/i });
    await user.click(tanvuuBtn);
    expect(onSelectStory).toHaveBeenCalledWith(sampleStories[1]);
  });

  it('source rules: uses stable key={story._id} and semantic <button>', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/components/StoriesStrip.tsx'), 'utf8');
    expect(source).toMatch(/key=\{story\._id\}/);
    expect(source).toMatch(/<button\b/);
    expect(source).toMatch(/aria-pressed=/);
  });
});
