// The fixed photo slots on the public Home and About pages. `slot` is the key stored in
// site_photos and read by build/build.mjs; `ratio` is the shape the upload box previews. The
// editors (components/page-editor.tsx) place each slot where it appears on its page.
export const SITE_PHOTO_SLOTS = [
  { slot: 'hero', label: 'Hero photo', ratio: '16/9' },
  { slot: 'workshop', label: 'Workshop photo', ratio: '16/9' },
  { slot: 'toolbox', label: 'John’s first toolbox', ratio: '4/3' },
  { slot: 'dovetails', label: 'Dovetail joints, side by side', ratio: '4/3' },
  { slot: 'portrait', label: 'Portrait of John', ratio: '4/3' },
] as const;

export type SitePhotoSlot = (typeof SITE_PHOTO_SLOTS)[number]['slot'];

export const isSitePhotoSlot = (s: string): s is SitePhotoSlot => SITE_PHOTO_SLOTS.some(p => p.slot === s);
