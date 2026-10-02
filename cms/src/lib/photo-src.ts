const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || 'https://woodinh-website.vercel.app';

// Uploaded photos are absolute Vercel Blob URLs. The two original hand-authored pieces still
// store a path relative to the public site (assets/img/…), which only resolves over there —
// so point those at the live site before showing them in the CMS.
export function photoSrc(url: string | null | undefined) {
  if (!url) return null;
  return /^https?:\/\//.test(url) ? url : `${PUBLIC_SITE_URL}/${url.replace(/^\//, '')}`;
}
