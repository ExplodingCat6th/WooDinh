// Static, rarely-changing site copy — nav labels, era headings, and the Home/About/Contact
// prose. This is the "not editable here" material from the CMS Settings wireframe: it changes
// about once a year and the hero layout depends on its length, so John sends wording through
// rather than typing it into a CMS field.
//
// Everything else — projects, journal posts, location, timeline note, accepting-commissions,
// Instagram — now lives in the Workshop CMS database and is pulled in at build time by
// build/fetch-content.mjs. Run `npm run build` (repo root) to regenerate ./site from it.
// Copy marked DRAFT is placeholder wording built only from facts in the brief — replace with John's own.

export const site = {
  name: 'WooDinh Craftsmen',
  wordmark: 'WooDinh',
};

export const nav = [
  { id: 'home', href: 'index.html', label: 'Home' },
  { id: 'about', href: 'about.html', label: 'About' },
  { id: 'past-works', href: 'past-works.html', label: 'Past Works' },
  { id: 'journal', href: 'journal.html', label: 'Journal' },
  { id: 'contact', href: 'contact.html', label: 'Contact' },
];

export const eras = [
  { id: 'recent', heading: '2022 — Now' },
  { id: 'earlier', heading: '2018 — 2021' },
];

export const copy = {
  home: {
    description: 'WooDinh Craftsmen — bespoke hand-jointed timber furniture and joinery, made to commission by John Dinh in Bellingen, NSW.',
    headline: 'Hand-cut joints in Australian hardwood',
    lead: 'John Dinh builds furniture and joinery to commission from his workshop in Bellingen, NSW. Each piece is made one at a time.', // DRAFT
    body: [
      'Every commission starts with a conversation about the piece, the room it is for, and the timber.', // DRAFT
    ],
    cta: 'Enquire about a commission',
  },
  about: {
    description: 'About John Dinh and WooDinh Craftsmen: method and hand-cut joinery for bespoke timber furniture made in Bellingen, NSW.',
    intro: 'WooDinh Craftsmen is the workshop of John Dinh in Bellingen, NSW, making bespoke timber furniture and joinery to commission.', // DRAFT
    middle: 'The work is joined by hand — through-dovetails and draw-bored mortise and tenons among them — and finished in the same workshop.', // DRAFT
    method: [
      { title: 'Conversation', body: 'We talk through the piece, the room it is for, and the timber.' }, // DRAFT
      { title: 'Drawing & deposit', body: 'John sends a drawing for your approval. A deposit starts the work.' }, // DRAFT
      { title: 'Bench work', body: 'The piece is cut, fitted and finished by hand in the Bellingen workshop.' }, // DRAFT
    ],
  },
  pastWorks: {
    description: 'Past works by WooDinh Craftsmen: hand-jointed timber furniture made in Bellingen, NSW, from 2018 to now.',
  },
  journal: {
    description: 'Notes from the WooDinh Craftsmen workshop in Bellingen, NSW — joinery, timber and work in progress.',
    intro: 'Notes from the bench — joinery, timber, and pieces as they are being made.', // DRAFT
    empty: 'The first notes from the workshop are being written. Check back shortly.', // shown only when no post is published
  },
  contact: {
    description: 'Enquire about a commission with WooDinh Craftsmen. Tell John about the piece, the timber and when you would like it.',
    sent: 'Thank you — your enquiry has been sent. John replies within a few days.',
  },
};
