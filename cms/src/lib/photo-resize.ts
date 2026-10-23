// Shrinks an uploaded photo before it is stored. Phone photos arrive at 4000px+ and several MB;
// the public site only ever shows them at screen size, so storing the original just makes
// every page heavier. No `server-only` import, so it can be exercised from a plain script.
import sharp from 'sharp';

const MAX_EDGE = 2400; // sharp on a large display, a fraction of a phone photo's size
const QUALITY = 82;

export type ResizedPhoto = { body: Buffer; name: string; contentType: string };

export async function resizeForWeb(file: File): Promise<ResizedPhoto> {
  const original = Buffer.from(await file.arrayBuffer());
  try {
    // rotate() applies the EXIF orientation, so an upright phone photo is stored upright;
    // re-encoding also drops the metadata, including any GPS location.
    const body = await sharp(original)
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer();
    // Never make a small, already-optimised upload bigger.
    if (body.length < original.length) {
      return { body, name: file.name.replace(/\.[^.]+$/, '') + '.webp', contentType: 'image/webp' };
    }
  } catch (err) {
    // A format sharp can't read (HEIC from a phone, say): keep the upload rather than lose it.
    console.warn('[photo] could not resize', file.name, '- storing the original:', err);
  }
  return { body: original, name: file.name, contentType: file.type || 'application/octet-stream' };
}
