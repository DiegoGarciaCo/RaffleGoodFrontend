/**
 * Image uploads via presigned S3 PUT.
 *
 * Flow:
 *   1. ask the API to sign a short-lived PUT URL  (presignUpload)
 *   2. PUT the file bytes straight to S3          (uploadImageAsync)
 *   3. return the public URL to store on the raffle (image_urls[]) or org (image)
 *
 * The file bytes never pass through the Go server. We use plain fetch + blob —
 * no expo-file-system import, so there is nothing extra to install. The backend
 * does NOT sign the Content-Type, so there is no 403-mismatch risk; we still
 * send the header so S3 records a correct content type on the object.
 */

import { apiFetch, ApiError } from './client';

export type UploadKind = 'raffle' | 'org-logo';

export interface PresignResponse {
  upload_url: string;
  public_url: string;
  key: string;
  expires_in: number;
}

// Extension → Content-Type, used only when the picker doesn't give a mimeType.
const EXT_CONTENT_TYPE: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
};

export function contentTypeFor(uri: string, mimeType?: string | null): string {
  if (mimeType && mimeType.startsWith('image/')) return mimeType;
  const ext = uri.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  return EXT_CONTENT_TYPE[ext] ?? 'image/jpeg';
}

export async function presignUpload(contentType: string, kind: UploadKind): Promise<PresignResponse> {
  return apiFetch<PresignResponse>('/uploads/presign', {
    method: 'POST',
    body: { content_type: contentType, kind },
  });
}

/**
 * Uploads a single local image (a file:// URI from expo-image-picker) and
 * returns its public URL. Pass the picker asset's `mimeType` when you have it.
 */
export async function uploadImageAsync(
  localUri: string,
  kind: UploadKind,
  mimeType?: string | null,
): Promise<string> {
  const contentType = contentTypeFor(localUri, mimeType);
  const { upload_url, public_url } = await presignUpload(contentType, kind);

  // Read the local file into a blob, then PUT it to the presigned URL.
  const fileResp = await fetch(localUri);
  const blob = await fileResp.blob();

  const put = await fetch(upload_url, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: blob,
  });

  if (!put.ok) {
    throw new ApiError(put.status, `image upload failed (${put.status})`);
  }
  return public_url;
}

/** Uploads several images in sequence, returning the public URLs in order. */
export async function uploadImagesAsync(
  assets: { uri: string; mimeType?: string | null }[],
  kind: UploadKind,
): Promise<string[]> {
  const urls: string[] = [];
  for (const a of assets) {
    urls.push(await uploadImageAsync(a.uri, kind, a.mimeType));
  }
  return urls;
}
