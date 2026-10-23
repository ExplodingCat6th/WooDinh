// The fixed photo slots on the public Home and About pages. `slot` is the key stored in
// site_photos and read by build/build.mjs; `ratio` is the shape the upload box previews.
export const SITE_PHOTO_SLOTS = [
  { slot: 'hero', label: 'Home — hero photo', ratio: '16/9' },
  { slot: 'workshop', label: 'About — workshop photo', ratio: '16/9' },
  { slot: 'toolbox', label: 'About — John\u2019s first toolbox', ratio: '4/3' },
  { slot: 'dovetails', label: 'About — dovetail joints, side by side', ratio: '4/3' },
  { slot: 'portrait', label: 'About — portrait of John', ratio: '4/3' },
] as const;

export type SitePhotoSlot = (typeof SITE_PHOTO_SLOTS)[number]['slot'];

export const isSitePhotoSlot = (s: string): s is SitePhotoSlot => SITE_PHOTO_SLOTS.some(p => p.slot === s);
