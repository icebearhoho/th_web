import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MAX_MEDIA_BYTES } from '../api/media';
import type { PostProps } from '../types/feed';
import { ImageUpload } from './ImageUpload';

describe('ImageUpload (Presigned Direct Upload UI & Progress Bar — Ex 1.1.2)', () => {
  it('immediately rejects invalid MIME types and files over 5MB with role="alert"', async () => {
    const user = userEvent.setup();
    const requestSign = vi.fn();

    render(
      <ImageUpload
        authorName="Himass"
        getAuthToken={async () => 'token-123'}
        requestSign={requestSign}
        uploadBinary={vi.fn()}
        persistPost={vi.fn()}
        onPostCreated={vi.fn()}
      />,
    );

    const fileInput = screen.getByLabelText(/select evidence image/i);
    const badFile = new File(['bad'], 'malware.exe', { type: 'application/x-msdownload' });

    // bypass HTML accept filter to simulate real browser / drag-drop bypass
    await user.upload(fileInput, badFile, { applyAccept: false });
    expect(screen.getByRole('alert')).toHaveTextContent(/jpeg, png, and webp/i);

    const hugeFile = new File([new Uint8Array(MAX_MEDIA_BYTES + 10)], 'huge.png', {
      type: 'image/png',
    });
    await user.upload(fileInput, hugeFile);
    expect(screen.getByRole('alert')).toHaveTextContent(/5mb/i);
    expect(requestSign).not.toHaveBeenCalled();
  });

  it('executes the 3-step direct-upload pipeline (Sign -> Direct PUT w/ progress -> Persist JSON) and prepends post', async () => {
    const user = userEvent.setup();
    const requestSign = vi.fn().mockResolvedValue({
      uploadUrl: 'https://r2.example.com/signed-put',
      cdnUrl: 'https://cdn.example.com/evidence/handcam.png',
      contentType: 'image/png',
      expiresIn: 180,
    });
    const uploadBinary = vi.fn().mockImplementation(
      async (_url: string, _file: File, onProgress?: (pct: number) => void) => {
        onProgress?.(45);
        onProgress?.(100);
      },
    );
    const savedPost: PostProps = {
      _id: 'dossier-r2-01',
      author: 'Himass',
      authorRole: 'Player',
      verified: false,
      matchTag: 'PGC-R14 · R2',
      timestamp: '2026-12-18 15:25',
      caption: 'Direct R2 presigned handcam snapshot',
      imageUrl: 'https://cdn.example.com/evidence/handcam.png',
      likes: 0,
      verifications: 0,
      shares: 0,
    };
    const persistPost = vi.fn().mockResolvedValue(savedPost);
    const onPostCreated = vi.fn();

    render(
      <ImageUpload
        authorName="Himass"
        getAuthToken={async () => 'firebase-token-abc'}
        requestSign={requestSign}
        uploadBinary={uploadBinary}
        persistPost={persistPost}
        onPostCreated={onPostCreated}
      />,
    );

    const validFile = new File(['png-bytes'], 'handcam.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/select evidence image/i), validFile);
    await user.type(
      screen.getByLabelText(/direct upload caption/i),
      'Direct R2 presigned handcam snapshot',
    );
    await user.click(screen.getByRole('button', { name: /upload directly to storage/i }));

    await waitFor(() => {
      expect(persistPost).toHaveBeenCalledWith(
        expect.objectContaining({
          caption: 'Direct R2 presigned handcam snapshot',
          mediaUrl: 'https://cdn.example.com/evidence/handcam.png',
        }),
        'firebase-token-abc',
      );
    });

    expect(requestSign).toHaveBeenCalledTimes(1);
    expect(uploadBinary).toHaveBeenCalledWith(
      'https://r2.example.com/signed-put',
      validFile,
      expect.any(Function),
    );
    expect(onPostCreated).toHaveBeenCalledWith(savedPost);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });
});
