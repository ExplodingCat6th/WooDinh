// The public website's address, for links out of the CMS and for resolving the two original
// photos that are stored as paths on that site. PUBLIC_SITE_URL overrides it (previews, local).
export const PUBLIC_SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://www.woodinh-craftsmen.com.au').replace(/\/+$/, '');
