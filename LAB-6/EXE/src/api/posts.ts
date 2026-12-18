import { postSchema, type EvidenceUploadPayload, type PostProps } from '../types/feed';

const DEFAULT_POSTS_ENDPOINT = '/api/posts';

// Uses the native browser FormData API so the engine sets the multipart boundary automatically.
export function buildEvidenceFormData(payload: EvidenceUploadPayload): FormData {
  const formData = new FormData();
  formData.append('caption', payload.caption.trim());
  formData.append('author', payload.author.trim());
  formData.append('matchTag', payload.matchTag.trim());
  if (payload.file) {
    formData.append('evidenceFile', payload.file);
  }
  return formData;
}

export async function uploadEvidencePost(
  payload: EvidenceUploadPayload,
  endpoint: string = DEFAULT_POSTS_ENDPOINT,
): Promise<PostProps> {
  const postData = buildEvidenceFormData(payload);

  const response = await fetch(endpoint, {
    method: 'POST',
    body: postData,
  });

  if (!response.ok) {
    throw new Error(`Evidence upload failed with status ${response.status} (${response.statusText}).`);
  }

  const rawBody: unknown = await response.json();
  return postSchema.parse(rawBody);
}

export async function fetchPosts(endpoint: string = DEFAULT_POSTS_ENDPOINT): Promise<PostProps[]> {
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`Failed to fetch posts (${response.status}).`);
  }

  const rawBody: unknown = await response.json();
  return postSchema.array().parse(rawBody);
}
