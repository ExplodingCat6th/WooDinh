import 'server-only';
import { put } from '@vercel/blob';
import { resizeForWeb } from './photo-resize';

// Resizes `file` and stores it in Vercel Blob under `<pathPrefix>-<timestamp>-<name>`.
// Returns the same shape as `put`, so callers keep using `blob.url`.
export async function uploadPhoto(pathPrefix: string, file: File) {
  const { body, name, contentType } = await resizeForWeb(file);
  return put(`${pathPrefix}-${Date.now()}-${name}`, body, { access: 'public', contentType });
}
