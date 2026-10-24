// Shrinks an uploaded photo before it is stored. Phone photos arrive at 4000px+ and several MB;
// the public site only ever shows them at screen size, so storing the original just makes
// every page heavier. No `server-only` import, so it can be exercised from a plain script.
import sharp from 'sharp';

const MAX_EDGE = 2400; // sharp on a large display, a fraction of a phone photo's size
const QUALITY = 82;
const MAX_INPUT_PIXELS = 100_000_000; // refuse decompression bombs; a 48MP phone photo is well under this
const KEEP_AS_IS = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);

export type ResizedPhoto = { body: Buffer; name: string; contentType: string };

export async function resizeForWeb(file: File): Promise<ResizedPhoto> {
  const original = Buffer.from(await file.arrayBuffer());
  try {
    // rotate() applies the EXIF orientation, so an upright phone photo is stored upright;
    // re-encoding also drops the metadata, including any GPS location.
    const body = await sharp(original, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer();
    // Never make a small, already-optimised upload bigger — unless its claimed type isn't a plain
    // web image, in which case the re-encoded copy is the only thing safe to store.
    if (body.length < original.length || !KEEP_AS_IS.has(file.type)) {
      return { body, name: file.name.replace(/\.[^.]+$/, '') + '.webp', contentType: 'image/webp' };
    }
  } catch (err) {
    console.warn('[photo] could not resize', file.name, ':', err);
    // Blob is public and serves a file with the type we give it, so only a plain web image is
    // kept as it came; anything else (HEIC, SVG, HTML…) is refused rather than stored.
    if (!KEEP_AS_IS.has(file.type)) throw new Error('That photo could not be read. Please use a JPEG, PNG or WebP image.');
  }
  return { body: original, name: file.name, contentType: file.type || 'application/octet-stream' };
}
