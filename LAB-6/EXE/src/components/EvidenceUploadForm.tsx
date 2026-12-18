import { type FormEvent, useId, useRef, useState } from 'react';
import { FileUp, Paperclip, Send } from 'lucide-react';
import { z } from 'zod';
import { uploadEvidencePost } from '../api/posts';
import type { EvidenceUploadPayload, PostProps } from '../types/feed';

const evidenceFormSchema = z.object({
  matchTag: z.string().trim().min(2, 'Please provide a match tag (e.g. PGC-R14).'),
  caption: z.string().trim().min(10, 'Evidence dossier description must be at least 10 characters.'),
});

export interface EvidenceUploadFormProps {
  authorName: string;
  onPostCreated: (post: PostProps) => void;
  onUpload?: (payload: EvidenceUploadPayload) => Promise<PostProps>;
}

export function EvidenceUploadForm({
  authorName,
  onPostCreated,
  onUpload = uploadEvidencePost,
}: EvidenceUploadFormProps) {
  const [matchTag, setMatchTag] = useState('PGC-R14 · Erangel');
  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const headingId = useId();
  const matchTagId = useId();
  const captionId = useId();
  const fileId = useId();
  const errorId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = evidenceFormSchema.safeParse({ matchTag, caption });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the evidence form fields.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onUpload({
        author: authorName,
        matchTag: parsed.data.matchTag,
        caption: parsed.data.caption,
        file: selectedFile,
      });

      onPostCreated(created);
      setCaption('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to publish evidence dossier.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="upload-card" aria-labelledby={headingId}>
      <div className="upload-card__header">
        <div className="upload-card__title-row">
          <FileUp size={18} className="upload-card__icon" aria-hidden="true" />
          <h2 id={headingId} className="section-heading">
            Submit Community Evidence
          </h2>
        </div>
        <span className="upload-card__author">Posting as {authorName}</span>
      </div>

      <form onSubmit={handleSubmit} className="upload-form" noValidate>
        <div className="upload-form__row">
          <div className="form-field">
            <label htmlFor={matchTagId} className="form-label">
              Match Tag
            </label>
            <input
              id={matchTagId}
              name="matchTag"
              type="text"
              placeholder="e.g. PGC-R14 · Erangel"
              value={matchTag}
              onChange={(event) => setMatchTag(event.target.value)}
              aria-invalid={error !== null}
              aria-describedby={error ? errorId : undefined}
              className="form-input"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor={fileId} className="form-label">
              Attach Evidence Image (Optional)
            </label>
            <input
              ref={fileInputRef}
              id={fileId}
              name="evidenceFile"
              type="file"
              accept="image/*"
              className="form-input form-input--file"
              onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor={captionId} className="form-label">
            Evidence Dossier Summary
          </label>
          <textarea
            id={captionId}
            name="caption"
            rows={3}
            placeholder="Describe handcam timestamp, server tick, hardware checksum, or replay observation..."
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            aria-invalid={error !== null}
            aria-describedby={error ? errorId : undefined}
            className="form-input form-textarea"
            required
          />
        </div>

        {selectedFile && (
          <p className="upload-file-chip">
            <Paperclip size={14} aria-hidden="true" />
            <span>
              Attached via native <code>FormData</code>: {selectedFile.name}
            </span>
          </p>
        )}

        {error && (
          <p id={errorId} role="alert" className="form-error">
            {error}
          </p>
        )}

        <div className="upload-form__footer">
          <span className="upload-form__hint">
            Uses native browser <code>FormData</code> + <code>_id</code> delta prepend
          </span>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            <Send size={16} aria-hidden="true" />
            <span>{submitting ? 'Publishing...' : 'Publish Evidence'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
