import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PostProps } from '../types/feed';
import { EvidenceUploadForm } from './EvidenceUploadForm';

describe('EvidenceUploadForm (native FormData & WCAG form shell — Sprint 1, S1.1)', () => {
  it('links every input with <label htmlFor> via useId() and blocks short captions on native submit', async () => {
    const user = userEvent.setup();
    const onUpload = vi.fn();

    render(<EvidenceUploadForm authorName="Himass_Reviewer" onUpload={onUpload} onPostCreated={vi.fn()} />);

    const matchTagInput = screen.getByLabelText(/match tag/i);
    const captionInput = screen.getByLabelText(/evidence dossier/i);
    const fileInput = screen.getByLabelText(/attach evidence/i);

    expect(matchTagInput).toHaveAttribute('id');
    expect(captionInput).toHaveAttribute('id');
    expect(fileInput).toHaveAttribute('id');

    await user.type(matchTagInput, 'PGC-R14');
    await user.type(captionInput, 'too short');
    await user.click(screen.getByRole('button', { name: /publish evidence/i }));

    expect(onUpload).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 10 characters/i);
  });

  it('submits payload including optional File via onUpload, calls onPostCreated, and resets fields', async () => {
    const user = userEvent.setup();
    const createdPost: PostProps = {
      _id: 'dossier-submitted-1',
      author: 'Himass_Reviewer',
      authorRole: 'Community',
      verified: false,
      matchTag: 'PGC-R14 · Erangel',
      timestamp: '2026-12-18 15:10',
      caption: 'Frame-by-frame crosshair alignment confirms zero snap anomaly.',
      likes: 0,
      verifications: 0,
      shares: 0,
    };

    const onUpload = vi.fn().mockResolvedValue(createdPost);
    const onPostCreated = vi.fn();

    render(
      <EvidenceUploadForm
        authorName="Himass_Reviewer"
        onUpload={onUpload}
        onPostCreated={onPostCreated}
      />,
    );

    const file = new File(['png-bytes'], 'crosshair-frame.png', { type: 'image/png' });
    await user.clear(screen.getByLabelText(/match tag/i));
    await user.type(screen.getByLabelText(/match tag/i), 'PGC-R14 · Erangel');
    await user.type(
      screen.getByLabelText(/evidence dossier/i),
      'Frame-by-frame crosshair alignment confirms zero snap anomaly.',
    );
    await user.upload(screen.getByLabelText(/attach evidence/i), file);
    await user.click(screen.getByRole('button', { name: /publish evidence/i }));

    await waitFor(() => {
      expect(onUpload).toHaveBeenCalledWith({
        author: 'Himass_Reviewer',
        matchTag: 'PGC-R14 · Erangel',
        caption: 'Frame-by-frame crosshair alignment confirms zero snap anomaly.',
        file,
      });
    });

    expect(onPostCreated).toHaveBeenCalledWith(createdPost);
    expect(screen.getByLabelText(/evidence dossier/i)).toHaveValue('');
  });

  it('source rules: uses useId(), native <form onSubmit>, and zero <center> tags', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/EvidenceUploadForm.tsx'),
      'utf8',
    );
    expect(source).toMatch(/useId\(/);
    expect(source).toMatch(/<form[^>]*onSubmit=/);
    expect(source).toMatch(/htmlFor=/);
    expect(source).not.toMatch(/<center\b/i);
  });
});
