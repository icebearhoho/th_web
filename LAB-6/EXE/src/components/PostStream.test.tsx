import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PostProps } from '../types/feed';
import { PostStream } from './PostStream';

const samplePosts: PostProps[] = [
  {
    _id: 'dossier-himass-01',
    author: 'Himass',
    authorRole: 'Player',
    verified: true,
    matchTag: 'PGC-R14',
    timestamp: '2026-12-18 14:10',
    caption: 'Raw 240fps handcam POV aligned with match server tick log.',
    likes: 142,
    verifications: 18,
    shares: 31,
    liked: false,
    verifiedByMe: false,
  },
  {
    _id: 'dossier-tanvuu-02',
    author: 'TanVuu',
    authorRole: 'Player',
    verified: true,
    matchTag: 'PGC-R14',
    timestamp: '2026-12-18 14:22',
    caption: 'Peripheral USB device audit & anti-cheat checksum verification.',
    likes: 98,
    verifications: 14,
    shares: 20,
    liked: true,
    verifiedByMe: false,
  },
];

describe('PostStream & PostCard (stable keys, semantic <button> actions — Ex 0.2.2)', () => {
  it('renders all posts with zero React console warnings or missing key errors', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <PostStream
        posts={samplePosts}
        onToggleLike={vi.fn()}
        onToggleVerify={vi.fn()}
        onShare={vi.fn()}
      />,
    );

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByText(/Raw 240fps handcam POV/i)).toBeInTheDocument();
    expect(screen.getByText(/Peripheral USB device audit/i)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('exposes Like, Verify and Share strictly as semantic <button> elements with dynamic aria-pressed and aria-label', async () => {
    const user = userEvent.setup();
    const onToggleLike = vi.fn();
    const onToggleVerify = vi.fn();
    const onShare = vi.fn();

    render(
      <PostStream
        posts={samplePosts}
        onToggleLike={onToggleLike}
        onToggleVerify={onToggleVerify}
        onShare={onShare}
      />,
    );

    const likeBtn1 = screen.getByRole('button', { name: /like post by himass/i });
    const likeBtn2 = screen.getByRole('button', { name: /unlike post by tanvuu/i });
    const verifyBtn1 = screen.getByRole('button', { name: /verify evidence by himass/i });
    const shareBtn1 = screen.getByRole('button', { name: /share evidence by himass/i });

    expect(likeBtn1.tagName).toBe('BUTTON');
    expect(likeBtn1).toHaveAttribute('aria-pressed', 'false');
    expect(likeBtn2).toHaveAttribute('aria-pressed', 'true');
    expect(verifyBtn1).toHaveAttribute('aria-pressed', 'false');

    await user.click(likeBtn1);
    await user.click(verifyBtn1);
    await user.click(shareBtn1);

    expect(onToggleLike).toHaveBeenCalledWith('dossier-himass-01');
    expect(onToggleVerify).toHaveBeenCalledWith('dossier-himass-01');
    expect(onShare).toHaveBeenCalledWith('dossier-himass-01');
  });

  it('source rules: uses stable key={post._id}, zero console.log in JSX, and zero clickable <div className="post__option">', () => {
    const streamSource = readFileSync(resolve(process.cwd(), 'src/components/PostStream.tsx'), 'utf8');
    const cardSource = readFileSync(resolve(process.cwd(), 'src/components/PostCard.tsx'), 'utf8');

    expect(streamSource).toMatch(/key=\{post\._id\}/);
    expect(streamSource).not.toMatch(/console\.log/);
    expect(cardSource).not.toMatch(/console\.log/);
    expect(cardSource).not.toMatch(/<div[^>]*post__option/);
    expect(cardSource).toMatch(/<button\b/);
    expect(cardSource).toMatch(/aria-pressed=/);
    expect(cardSource).toMatch(/aria-label=/);
  });
});
