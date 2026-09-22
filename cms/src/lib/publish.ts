import 'server-only';

// Firing this is what makes a "Save" in the CMS actually reach the public site: it tells
// Vercel to rebuild `woodinh-website`, whose build.mjs reads projects/posts/settings straight
// from this database. Wire it up once, from the Vercel dashboard:
// woodinh-website project → Settings → Git → Deploy Hooks → create one, paste its URL here
// as DEPLOY_HOOK_URL on the woodinh-cms project's env vars.
export async function triggerPublish() {
  const url = process.env.DEPLOY_HOOK_URL;
  if (!url) {
    console.warn('[publish] DEPLOY_HOOK_URL not set — saved to the database, but the public site will not rebuild until it is.');
    return;
  }
  await fetch(url, { method: 'POST' });
}
