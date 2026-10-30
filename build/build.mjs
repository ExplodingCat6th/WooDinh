// Static site generator: node build/build.mjs  →  writes HTML into ./site (assets are authored in place).
// Projects, journal posts and most of `site` now live in the CMS database — see
// fetch-content.mjs. content.mjs keeps only what the wireframe's Settings screen calls
// "not editable here": nav labels and Home/About/Contact prose.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site as staticSite, nav, eras as staticEras, copy as staticCopy } from './content.mjs';
import { fetchCmsContent } from './fetch-content.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');

async function main() {

const { projects, posts, settings, sitePhotos, copyOverrides, eras: cmsEras } = await fetchCmsContent();
const eras = cmsEras.length ? cmsEras : staticEras;

// Home/About wording edited in the CMS replaces the matching entry in content.mjs. A list in
// content.mjs (paragraphs, principles, steps) is stored as blank-line-separated text.
const copy = structuredClone(staticCopy);
for (const [key, value] of Object.entries(copyOverrides)) {
  const path = key.split('.');
  const field = path.pop();
  const parent = path.reduce((node, part) => node?.[part], copy);
  if (!parent || !(field in parent)) { console.warn(`Ignoring saved wording for unknown field "${key}"`); continue; }
  parent[field] = Array.isArray(parent[field]) ? value.split(/\n\s*\n/).map(t => t.trim()).filter(Boolean) : value;
}
const site = { ...staticSite, ...settings };
const SITE_URL = (process.env.SITE_URL || site.url).replace(/\/$/, '');
// Cloudflare Turnstile widget on the contact form; without a site key the form is unchanged.
const TURNSTILE_SITE_KEY = process.env.TURNSTILE_SITE_KEY || '';
const absUrl = path => `${SITE_URL}/${path.replace(/^index\.html$/, '')}`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// A CMS-uploaded photo is an absolute Vercel Blob URL; a hand-authored one is a path
// relative to site/ that still needs the page's own '' / '../' prefix.
const resolveSrc = (src, prefix) => (src && /^https?:\/\//.test(src) ? src : src && prefix + src);
// Image for link previews (og:image): the hero photo if John has uploaded one, else the first
// project photo. Must be absolute; a hand-authored relative path is served from the site root.
const shareImage = (() => {
  const src = sitePhotos.hero || projects.find(p => p.photo)?.photo;
  return src && (/^https?:\/\//.test(src) ? src : `${SITE_URL}/${src.replace(/^\//, '')}`);
})();
// "Donvale VIC" -> locality + region for the LocalBusiness data; anything else stays whole.
const [, locality = site.location, region] = /^(.*?)\s+(NSW|VIC|QLD|SA|WA|TAS|NT|ACT)$/.exec(site.location) ?? [];
const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: site.name,
  url: SITE_URL + '/',
  description: copy.home.description,
  image: shareImage,
  founder: { '@type': 'Person', name: 'John Dinh' },
  address: { '@type': 'PostalAddress', addressLocality: locality, ...(region && { addressRegion: region }), addressCountry: 'AU' },
  ...(site.instagram && { sameAs: [site.instagram] }),
};
const projectHref = (p, prefix) => `${prefix}work/${p.slug}.html`;
const postHref = (post, prefix) => `${prefix}journal/${post.slug}.html`;
// Dates are authored as plain yyyy-mm-dd; pin them to UTC so the build machine's timezone cannot shift them a day.
const longDate = iso => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- Shared pieces ---------- */

// `eager` is for the photo at the top of a page: it is what the visitor waits for, so don't lazy-load it.
const photo = ({ label, alt, ratio, src, cls = '', hint = '', tag = 'div', portrait = false, eager = false }) => {
  const style = ratio ? ` style="--ratio:${ratio}"` : '';
  const inner = src
    ? `<img src="${esc(src)}" alt="${esc(alt || label)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`
    : `<span class="photo__ph" role="img" aria-label="${esc(alt || label)}">${esc(label)}</span>`;
  // Upright photos in a landscape box crop from the top, so the piece itself survives the crop.
  const classes = ['photo', portrait && src ? 'photo--from-portrait' : '', cls].filter(Boolean).join(' ');
  return `<${tag} class="${classes}"${style}>${inner}${hint}</${tag}>`;
};

const meta = (p, { dims = false } = {}) =>
  esc([p.year, p.timber, dims && p.dimensions].filter(Boolean).join(' · '));

const card = (p, prefix, { dims = false } = {}) => `
<article class="card">
  ${photo({ label: 'Project photo', alt: `${p.title} — photo`, src: resolveSrc(p.photo, prefix), portrait: p.portrait })}
  <h3 class="card__title"><a href="${projectHref(p, prefix)}">${esc(p.title)}</a></h3>
  ${p.joinery ? `<ul class="chips"><li class="chip">${esc(p.joinery)}</li></ul>` : ''}
  <p class="meta">${meta(p, { dims })}</p>
</article>`;

const commissionsBadge = () => site.acceptingCommissions
  ? '<span class="badge badge--open">Currently accepting commissions</span>'
  : '<span class="badge badge--closed">Not currently accepting commissions</span>';

const ctaBand = (prefix, text, button, href = 'contact.html') => `
<section class="cta-band">
  <div class="wrap cta-band__inner">
    <p class="cta-band__text">${esc(text)}</p>
    <a class="btn btn--primary" href="${prefix}${href}">${esc(button)}</a>
  </div>
</section>`;

const header = (pageId, prefix, section = false) => `
<header class="site-header">
  <div class="wrap header-inner">
    <a class="wordmark" href="${prefix}index.html" aria-label="${esc(site.name)} — home"><img class="wordmark__logo" src="${prefix}assets/img/logo.png" alt="" width="36" height="36">${esc(site.wordmark)}<span aria-hidden="true">.</span></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span>Menu</span></button>
    <nav class="site-nav" id="site-nav" aria-label="Primary">
      <ul>
        ${nav.map(n => `<li><a class="nav-link" href="${prefix}${n.href}"${n.id === pageId ? ` aria-current="${section ? 'true' : 'page'}"` : ''}>${esc(n.label)}</a></li>`).join('\n        ')}
      </ul>
    </nav>
  </div>
</header>`;

const footer = prefix => `
<footer class="site-footer">
  <div class="wrap footer-inner">
    <div class="footer-brand">
      <a class="wordmark" href="${prefix}index.html" aria-label="${esc(site.name)} — home"><img class="wordmark__logo" src="${prefix}assets/img/logo.png" alt="" width="28" height="28">${esc(site.wordmark)}<span aria-hidden="true">.</span></a>
      <p class="meta">${esc(site.location)} · © ${new Date().getFullYear()} ${esc(site.name)}</p>
    </div>
    <nav class="footer-nav" aria-label="Footer">
      <ul>
        ${site.instagram ? `<li><a href="${esc(site.instagram)}" rel="noopener">Instagram</a></li>` : ''}
        <li><a href="${prefix}contact.html">Contact</a></li>
      </ul>
    </nav>
  </div>
</footer>`;

const page = ({ id, prefix = '', path, title, description, body, after = '', section = false, type = 'website', jsonLd }) => `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#FBF8F2">
<link rel="canonical" href="${esc(absUrl(path))}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="en_AU">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(absUrl(path))}">
${shareImage ? `<meta property="og:image" content="${esc(shareImage)}">\n<meta name="twitter:image" content="${esc(shareImage)}">\n` : ''}<meta name="twitter:card" content="${shareImage ? 'summary_large_image' : 'summary'}">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>\n` : ''}<link rel="icon" href="${prefix}assets/favicon.png" type="image/png">
<link rel="preload" href="${prefix}assets/fonts/fraunces-latin-1.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${prefix}assets/fonts/public-sans-latin-3.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefix}assets/css/fonts.css">
<link rel="stylesheet" href="${prefix}assets/css/tokens.css">
<link rel="stylesheet" href="${prefix}assets/css/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${header(id, prefix, section)}
<main id="main">
${body}
</main>
${footer(prefix)}
${after}
<script src="${prefix}assets/js/site.js" defer></script>
</body>
</html>
`;

/* ---------- Pages ---------- */

const home = () => {
  const c = copy.home;
  const featured = projects.filter(p => p.featured);
  return page({
    id: 'home', path: 'index.html', jsonLd: localBusiness,
    title: `${site.name} — bespoke timber furniture, ${site.location}`,
    description: c.description,
    body: `
<div data-fade>${photo({ label: 'Hero photo — 16:9', alt: 'Hero photo of a recent commission', src: sitePhotos.hero, cls: 'photo--bleed hero-photo', eager: true })}</div>
<section class="wrap hero-copy" aria-labelledby="hero-h">
  <div class="hero-copy__col">
    <h1 class="h-hero" id="hero-h">${esc(c.headline)}</h1>
    <p class="lead prose">${esc(c.lead)}</p>
  </div>
  <div class="hero-copy__col hero-copy__col--right">
    <div class="prose">${c.body.map(t => `<p>${esc(t)}</p>`).join('')}</div>
    <a class="btn btn--primary" href="contact.html">${esc(c.cta)}</a>
  </div>
</section>
<section class="wrap section section--end" aria-labelledby="selected-h">
  <div class="section-head">
    <h2 class="h-section" id="selected-h">Selected work</h2>
    <a class="text-link only-desktop" href="past-works.html">View all projects</a>
  </div>
  <div class="grid-2">
    ${featured.map((p, i) => i === 0 ? card(p, '') : `<div class="card-wrap--extra">${card(p, '')}</div>`).join('\n')}
  </div>
  <a class="text-link only-mobile" href="past-works.html">View all projects</a>
</section>`,
  });
};

const about = () => {
  const c = copy.about;
  return page({
    id: 'about', path: 'about.html',
    title: `About — ${site.name}`,
    description: c.description,
    body: `
<section class="wrap page-title">
  <h1 class="display">About</h1>
  <div class="prose about-intro"><p class="lead">${esc(c.intro)}</p></div>
</section>
<section class="wrap section section--tight">
  <div class="prose">
    ${c.company.map(t => `<p>${esc(t)}</p>`).join('\n    ')}
    <ul class="principles">
      ${c.principles.map(t => `<li>${esc(t)}</li>`).join('\n      ')}
    </ul>
    <p>${esc(c.guarantee)}</p>
  </div>
</section>
<section class="wrap section section--tight">
  ${photo({ label: 'Workshop photo — full width', alt: 'The Donvale workshop bench', src: sitePhotos.workshop, cls: 'about-photo' })}
</section>
<section class="wrap section" aria-labelledby="founder-h">
  <h2 class="h-section rule about-heading" id="founder-h">${esc(c.founder.heading)}</h2>
  <div class="prose about-body">${c.founder.before.map(t => `<p>${esc(t)}</p>`).join('')}</div>
  <div class="grid-2">
    ${c.founder.photos.map(ph => photo({ ...ph, src: sitePhotos[ph.slot] })).join('\n    ')}
  </div>
  <div class="prose about-body">${c.founder.after.map(t => `<p>${esc(t)}</p>`).join('')}</div>
</section>
<section class="wrap section section--tight">
  ${photo({ label: 'Portrait of John', alt: 'Portrait of John Dinh at work', src: sitePhotos.portrait, cls: 'about-portrait' })}
</section>
<section class="wrap section" aria-labelledby="method-h">
  <div class="narrow">
    <h2 class="h-section rule about-heading" id="method-h">${esc(c.process.heading)}</h2>
    <div class="prose about-body"><p>${esc(c.process.intro)}</p></div>
    <ol class="method">
      ${c.process.steps.map((t, i) => `<li class="step"><span class="step__num">0${i + 1}</span><span class="step__body">${esc(t)}</span></li>`).join('\n      ')}
    </ol>
  </div>
</section>
${ctaBand('', site.timelineNote, 'Enquire about a commission')}`,
  });
};

const pastWorks = () => {
  const sections = eras.map(era => {
    const list = projects.filter(p => p.era === era.id);
    return `
  <section class="era" aria-labelledby="era-${era.id}">
    <div class="era__head"><h2 class="h-era" id="era-${era.id}">${esc(era.heading)}</h2></div>
    <div class="grid-2">
      ${list.map(p => card(p, '', { dims: true })).join('\n')}
    </div>
  </section>`;
  }).join('\n');
  return page({
    id: 'past-works', path: 'past-works.html',
    title: `Past Works — ${site.name}`,
    description: copy.pastWorks.description,
    body: `
<section class="wrap page-title">
  <h1 class="display">Past Works</h1>
</section>
<div class="wrap section--end">${sections}
</div>`,
  });
};

const contact = () => {
  const c = copy.contact;
  return page({
    id: 'contact', path: 'contact.html',
    after: TURNSTILE_SITE_KEY ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : '',
    title: `Get in Touch — ${site.name}`,
    description: c.description,
    body: `
<section class="wrap page-title">
  <h1 class="display">Get in Touch</h1>
</section>
<div class="wrap contact-grid">
  <div>
    <form class="form" id="enquiry-form" method="post" novalidate${site.enquiryEndpoint ? ` action="${esc(site.enquiryEndpoint)}"` : ''}>
      <div class="field">
        <label for="name">Name</label>
        <input class="input" id="name" name="name" type="text" autocomplete="name" required>
        <span class="field__error" id="name-error" aria-live="polite" hidden></span>
      </div>
      <div class="field">
        <label for="email">Email</label>
        <input class="input" id="email" name="email" type="email" autocomplete="email" inputmode="email" required>
        <span class="field__error" id="email-error" aria-live="polite" hidden></span>
      </div>
      <div class="field">
        <label for="message">Tell John about the piece</label>
        <textarea class="input" id="message" name="message" rows="6" aria-describedby="message-hint" required></textarea>
        <span class="field__hint" id="message-hint">Timber, rough dimensions, and when you’d like it.</span>
        <span class="field__error" id="message-error" aria-live="polite" hidden></span>
      </div>
      <div class="hp" aria-hidden="true"><label>Leave this empty <input name="hp_field" type="text" tabindex="-1" autocomplete="off"></label></div>${TURNSTILE_SITE_KEY ? `
      <div class="cf-turnstile" data-sitekey="${esc(TURNSTILE_SITE_KEY)}" data-appearance="interaction-only" data-theme="light"></div>` : ''}
      <div class="form-actions">
        <button class="btn btn--primary" type="submit">Send enquiry</button>
        <p class="form__status" role="alert" hidden></p>
      </div>
    </form>
    <div class="form-success" id="enquiry-sent" tabindex="-1" hidden>
      <p>${esc(c.sent)}</p>
      <a class="text-link" href="past-works.html">View all projects</a>
    </div>
  </div>
  <aside class="contact-panel" aria-label="Workshop details">
    ${commissionsBadge()}
    <dl class="panel-item"><dt>Workshop</dt><dd>${esc(site.location)}</dd></dl>
    <dl class="panel-item"><dt>Timeline</dt><dd>${esc(site.timelineNoteShort)}</dd></dl>
    ${site.instagram ? `<div class="panel-links"><a class="text-link" href="${esc(site.instagram)}" rel="noopener">Instagram</a></div>` : ''}
  </aside>
</div>`,
  });
};

const projectPage = p => {
  const prefix = '../';
  const rows = [['Year', p.year], ['Timber', p.timber], ['Dimensions', p.dimensions]].filter(([, v]) => v);
  const specLine = `A ${p.title.toLowerCase()} made in ${p.timber}${p.year ? ` in ${p.year}` : ''}.`;
  const summary = p.description || specLine;
  const lead = photo({
    label: p.portrait ? 'Lead photo — 3:4' : 'Lead photo — 16:9', alt: `${p.title} — lead photo`, src: resolveSrc(p.photo, prefix),
    hint: '<span class="photo-button__hint" aria-hidden="true">Enlarge</span>', tag: 'span', portrait: p.portrait, eager: true,
  });
  return page({
    id: 'past-works', prefix, path: `work/${p.slug}.html`,
    title: `${p.title} — ${site.name}`,
    description: `${specLine} Made by WooDinh Craftsmen, ${site.location}.`,
    body: `
<section class="wrap detail-top">
  <a class="back-link" href="${prefix}past-works.html">← Past Works</a>
  <h1 class="display" style="padding-top:8px">${esc(p.title)}</h1>
  <button class="photo-button detail-lead${p.portrait ? ' detail-lead--portrait' : ''}" type="button" data-lightbox-trigger aria-haspopup="dialog" aria-label="Enlarge photo: ${esc(p.title)}">${lead}</button>
</section>
<section class="wrap detail-grid">
  <div class="prose"><p>${esc(summary)}</p></div>
  <div>
    <dl class="specs">
      ${rows.map(([k, v]) => `<div class="specs__row"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('\n      ')}
    </dl>
    ${p.joinery ? `<ul class="chips"><li class="chip">${esc(p.joinery)}</li></ul>` : ''}
  </div>
</section>
<section class="wrap detail-photos" aria-label="Detail photos">
  ${(p.detailPhotos && p.detailPhotos.length ? p.detailPhotos : [null, null]).map((src, i) =>
    photo({ label: `Detail photo ${i + 1}`, alt: `${p.title} — detail photo ${i + 1}`, src })
  ).join('\n  ')}
</section>
${ctaBand(prefix, 'Something like this, in your timber', 'Enquire about a piece like this')}`,
    after: `<dialog class="lightbox" aria-label="${esc(p.title)} — enlarged photo">
  <div class="lightbox__bar"><span class="lightbox__title">${esc(p.title)}</span><button class="lightbox__close" type="button">Close</button></div>
  <div class="lightbox__body"></div>
</dialog>`,
    section: true,
  });
};

const live = posts.filter(post => post.published !== false)
  .slice().sort((a, b) => b.date.localeCompare(a.date));

const journal = () => {
  const c = copy.journal;
  const list = live.map(post => `
    <li class="post-item">
      ${post.photo ? photo({ label: 'Post photo', alt: `${post.title} — photo`, src: resolveSrc(post.photo, ''), cls: 'post-item__photo', portrait: post.portrait }) : ''}
      <div class="post-item__body">
        <p class="meta"><time datetime="${esc(post.date)}">${esc(longDate(post.date))}</time></p>
        <h2 class="post-item__title"><a href="${postHref(post, '')}">${esc(post.title)}</a></h2>
        ${post.standfirst ? `<p class="post-item__standfirst">${esc(post.standfirst)}</p>` : ''}
      </div>
    </li>`).join('\n');
  return page({
    id: 'journal', path: 'journal.html',
    title: `Journal — ${site.name}`,
    description: c.description,
    body: `
<section class="wrap page-title">
  <h1 class="display">Journal</h1>
  <div class="prose about-intro"><p class="lead">${esc(c.intro)}</p></div>
</section>
<div class="wrap section--end">
  ${live.length ? `<ol class="post-list">${list}\n  </ol>` : `<p class="prose journal-empty">${esc(c.empty)}</p>`}
</div>`,
  });
};

const postPage = post => {
  const prefix = '../';
  return page({
    id: 'journal', prefix, path: `journal/${post.slug}.html`, type: 'article',
    title: `${post.title} — ${site.name}`,
    description: post.standfirst || `A note from the WooDinh Craftsmen workshop, ${site.location}.`,
    body: `
<section class="wrap detail-top post-head">
  <a class="back-link" href="${prefix}journal.html">← Journal</a>
  <p class="meta post-head__date"><time datetime="${esc(post.date)}">${esc(longDate(post.date))}</time></p>
  <h1 class="display">${esc(post.title)}</h1>
  ${post.standfirst ? `<p class="lead prose post-head__standfirst">${esc(post.standfirst)}</p>` : ''}
</section>
${post.photo ? `<section class="wrap section section--tight">${photo({ label: 'Post photo', alt: `${post.title} — photo`, src: resolveSrc(post.photo, prefix), cls: post.portrait ? 'post-photo post-photo--portrait' : 'post-photo', portrait: post.portrait })}</section>` : ''}
<section class="wrap section section--tight">
  <div class="prose">${post.body.map(t => `<p>${esc(t)}</p>`).join('')}</div>
</section>
${ctaBand(prefix, site.timelineNote, 'Enquire about a commission')}`,
    section: true,
  });
};

/* ---------- Write ---------- */

const files = {
  'index.html': home(),
  'about.html': about(),
  'past-works.html': pastWorks(),
  'journal.html': journal(),
  'contact.html': contact(),
  ...Object.fromEntries(projects.map(p => [`work/${p.slug}.html`, projectPage(p)])),
  ...Object.fromEntries(live.map(post => [`journal/${post.slug}.html`, postPage(post)])),
};

for (const dir of ['work', 'journal']) rmSync(join(OUT, dir), { recursive: true, force: true });
mkdirSync(join(OUT, 'work'), { recursive: true });
mkdirSync(join(OUT, 'journal'), { recursive: true });
mkdirSync(join(OUT, 'assets'), { recursive: true });
for (const [path, html] of Object.entries(files)) writeFileSync(join(OUT, path), html);

// Crawler files. Every generated page is public, so the sitemap is just the file list.
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(files).map(path => `  <url><loc>${esc(absUrl(path))}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`Wrote ${Object.keys(files).length} pages (plus sitemap.xml, robots.txt) to ${OUT}`);

}

main().catch(err => { console.error(err); process.exit(1); });
