import { type ChangeEvent, type FormEvent, useId, useRef, useState } from 'react';
import { CheckCircle2, CloudUpload, Database, KeyRound, ShieldCheck } from 'lucide-react';
import {
  persistEvidencePost,
  requestPresignedUpload,
  uploadBinaryWithProgress,
  validateMediaFile,
  type CommitPostPayload,
  type PresignRequest,
  type PresignResponse,
} from '../api/media';
import type { PostProps } from '../types/feed';

export type UploadStage = 'idle' | 'signing' | 'uploading' | 'persisting' | 'done' | 'error';

export interface ImageUploadProps {
  authorName: string;
  getAuthToken: () => Promise<string>;
  onPostCreated: (post: PostProps) => void;
  requestSign?: (req: PresignRequest, idToken: string) => Promise<PresignResponse>;
  uploadBinary?: (
    uploadUrl: string,
    file: File,
    onProgress?: (percent: number) => void,
  ) => Promise<void>;
  persistPost?: (payload: CommitPostPayload, idToken: string) => Promise<PostProps>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageUpload({
  authorName,
  getAuthToken,
  onPostCreated,
  requestSign = requestPresignedUpload,
  uploadBinary = uploadBinaryWithProgress,
  persistPost = persistEvidencePost,
}: ImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validatedMeta, setValidatedMeta] = useState<PresignRequest | null>(null);
  const [caption, setCaption] = useState('');
  const [matchTag, setMatchTag] = useState('PGC-R14 · R2 Presigned');
  const [stage, setStage] = useState<UploadStage>('idle');
  const [progress, setProgress] = useState(0);
  const [cdnUrl, setCdnUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const headingId = useId();
  const fileId = useId();
  const matchTagId = useId();
  const captionId = useId();
  const errorId = useId();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setCdnUrl(null);
    setProgress(0);
    setStage('idle');

    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      setValidatedMeta(null);
      return;
    }

    const validation = validateMediaFile(file);
    if (!validation.ok) {
      setSelectedFile(null);
      setValidatedMeta(null);
      setError(validation.error);
      setStage('error');
      return;
    }

    setSelectedFile(file);
    setValidatedMeta(validation.data);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!selectedFile || !validatedMeta) {
      setError('Select a valid JPEG, PNG, or WebP evidence image (max 5MB) first.');
      setStage('error');
      return;
    }

    const cleanCaption = caption.trim();
    if (cleanCaption.length < 5) {
      setError('Please enter a caption of at least 5 characters.');
      setStage('error');
      return;
    }

    try {
      const idToken = await getAuthToken();

      setStage('signing');
      setProgress(10);
      const signed = await requestSign(validatedMeta, idToken);

      setStage('uploading');
      await uploadBinary(signed.uploadUrl, selectedFile, (pct) => {
        setProgress(pct);
      });

      setStage('persisting');
      const savedPost = await persistPost(
        {
          caption: cleanCaption,
          matchTag: matchTag.trim() || 'PGC-R14 · R2',
          mediaUrl: signed.cdnUrl,
          author: authorName,
        },
        idToken,
      );

      setCdnUrl(signed.cdnUrl);
      setProgress(100);
      setStage('done');
      onPostCreated(savedPost);
      setCaption('');
      setSelectedFile(null);
      setValidatedMeta(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: unknown) {
      setStage('error');
      setError(err instanceof Error ? err.message : 'Direct media upload failed.');
    }
  }

  const busy = stage === 'signing' || stage === 'uploading' || stage === 'persisting';

  return (
    <section className="presign-card" aria-labelledby={headingId}>
      <div className="presign-card__header">
        <div className="presign-card__title-row">
          <CloudUpload size={19} className="presign-card__icon" aria-hidden="true" />
          <div>
            <h2 id={headingId} className="section-heading">
              Direct Presigned Storage Upload
            </h2>
            <p className="presign-card__subtitle">
              Zero GridFS · Express 5 Presign -&gt; Direct R2/S3/Cloudinary PUT -&gt; MongoDB CDN URL
            </p>
          </div>
        </div>
        <span className="zero-gridfs-badge">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>Max 5MB · JPEG/PNG/WebP</span>
        </span>
      </div>

      <ol className="pipeline-steps" aria-label="Direct upload architecture stages">
        <li
          className={`pipeline-step ${
            stage === 'signing'
              ? 'pipeline-step--active'
              : stage === 'uploading' || stage === 'persisting' || stage === 'done'
                ? 'pipeline-step--done'
                : ''
          }`}
        >
          <KeyRound size={15} aria-hidden="true" />
          <span>1. Presign URL (&le; 300s)</span>
        </li>
        <li
          className={`pipeline-step ${
            stage === 'uploading'
              ? 'pipeline-step--active'
              : stage === 'persisting' || stage === 'done'
                ? 'pipeline-step--done'
                : ''
          }`}
        >
          <CloudUpload size={15} aria-hidden="true" />
          <span>2. Direct Binary PUT</span>
        </li>
        <li
          className={`pipeline-step ${
            stage === 'persisting'
              ? 'pipeline-step--active'
              : stage === 'done'
                ? 'pipeline-step--done'
                : ''
          }`}
        >
          <Database size={15} aria-hidden="true" />
          <span>3. Persist CDN JSON</span>
        </li>
      </ol>

      <form onSubmit={handleSubmit} className="presign-form" noValidate>
        <div className="upload-form__row">
          <div className="form-field">
            <label htmlFor={fileId} className="form-label">
              Select Evidence Image
            </label>
            <input
              ref={fileInputRef}
              id={fileId}
              name="directEvidenceImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="form-input form-input--file"
              onChange={handleFileChange}
              aria-invalid={error !== null}
              aria-describedby={error ? errorId : undefined}
            />
          </div>

          <div className="form-field">
            <label htmlFor={matchTagId} className="form-label">
              Evidence Tag
            </label>
            <input
              id={matchTagId}
              name="directMatchTag"
              type="text"
              value={matchTag}
              onChange={(event) => setMatchTag(event.target.value)}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor={captionId} className="form-label">
            Direct Upload Caption
          </label>
          <input
            id={captionId}
            name="directCaption"
            type="text"
            placeholder="e.g. Verified 240fps handcam frame hosted via Edge CDN..."
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            className="form-input"
            aria-invalid={error !== null}
            aria-describedby={error ? errorId : undefined}
          />
        </div>

        {selectedFile && (
          <p className="presign-file-meta">
            Ready: <strong>{selectedFile.name}</strong> ({selectedFile.type} ·{' '}
            {formatBytes(selectedFile.size)})
          </p>
        )}

        {(busy || progress > 0) && (
          <div className="progress-block">
            <div className="progress-block__labels">
              <span>
                {stage === 'signing' && 'Requesting cryptographically signed URL...'}
                {stage === 'uploading' && 'Streaming binary directly to cloud storage...'}
                {stage === 'persisting' && 'Committing immutable CDN URL to MongoDB...'}
                {stage === 'done' && 'Direct upload & CDN metadata commit complete'}
              </span>
              <strong>{progress}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Direct media upload progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className={`progress-fill ${busy ? 'progress-fill--animated' : ''}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {cdnUrl && (
          <p className="cdn-success" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>
              Committed immutable CDN URL: <code>{cdnUrl}</code>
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
            Bypasses server RAM &amp; MongoDB 255KB BSON chunks
          </span>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            <CloudUpload size={16} aria-hidden="true" />
            <span>{busy ? 'Uploading...' : 'Upload Directly to Storage'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
