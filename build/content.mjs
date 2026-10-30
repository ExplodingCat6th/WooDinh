// Static site copy — nav labels, era headings, meta descriptions, the Contact wording, and the
// built-in Home/About prose. The Home/About prose that John edits in the CMS (Page wording)
// is saved in the site_copy table and overlaid on this by build.mjs; what is written here is
// the starting text and the fallback if a field has no saved version.
//
// Everything else — projects, journal posts, location, timeline note, accepting-commissions,
// Instagram — now lives in the Workshop CMS database and is pulled in at build time by
// build/fetch-content.mjs. Run `npm run build` (repo root) to regenerate ./site from it.
// Copy marked DRAFT is placeholder wording built only from facts in the brief — replace with John's own.

export const site = {
  name: 'WooDinh Craftsmen',
  wordmark: 'WooDinh Craftsmen',
  url: 'https://www.woodinh-craftsmen.com.au', // canonical origin: canonical links, sitemap, share tags (apex redirects here)
};

export const nav = [
  { id: 'home', href: 'index.html', label: 'Home' },
  { id: 'about', href: 'about.html', label: 'About' },
  { id: 'past-works', href: 'past-works.html', label: 'Past Works' },
  { id: 'journal', href: 'journal.html', label: 'Journal' },
  { id: 'contact', href: 'contact.html', label: 'Contact' },
];

// Fallback only: the live era headings are edited in the CMS (eras table).
export const eras = [
  { id: 'recent', heading: '2022 — Now' },
  { id: 'earlier', heading: '2018 — 2021' },
];

export const copy = {
  home: {
    description: 'WooDinh Craftsmen — bespoke hand-jointed timber furniture and joinery, made to commission by John Dinh in Donvale, VIC.',
    headline: 'Hand made furniture and homewares with unparalleled quality',
    lead: 'We prioritise hand made joints and subscribe to the Japanese philosophy of quality and perfection first.',
    body: [
      'Every commission starts with the end goal of perfection in mind.',
    ],
    cta: 'Enquire about a commission',
  },
  about: {
    description: 'About John Dinh and WooDinh Craftsmen: method and hand-cut joinery for bespoke timber furniture made in Donvale, VIC.',
    intro: 'WooDinh Craftsmen is a specialist manufacturer of bespoke furniture and homewares including stools, benches, book stands, cutlery holders and more.',
    company: [
      'This company was founded with the Japanese philosophy of “Quality First”. We prioritise quality over delivery turnaround times and strongly believe that rushing projects from start to finish is a quick and easy method to wasting both time and money.',
      'We believe that the mark of a true craftsman is as follows:',
    ],
    principles: [
      'The quality of work is directly related to the care and intention of the maker',
      'The use of technology and power tools is not mutually exclusive with the usage of hand made joints',
      'There is inherent value in handmade joints and manual techniques, much larger than is directly visible.',
    ],
    guarantee: 'We stand by the quality of our projects, if you’re not satisfied with the finished item, we will try to rectify it or remake the parts required to fix it.',
    founder: {
      heading: 'Founder History',
      before: [
        'As a former forensic structural engineer, I have directly felt the effects of the short turnaround times and demanding KPIs. Each and every day was forever chasing the demands of the three parties. Clients wanted projects back faster with the highest quality with flexibility to make changes whenever they felt it needed. Bosses wanted more projects done in less time and done in one go. I wanted to take my time to ensure that my work was correct.',
        'This was an impossible battle and led to my departure from the industry and drove me to commence my long-standing desire: to take up woodworking in some form. Thanks to free TAFE in Victoria, I had that chance with the Cert II in Cabinet Making and Timber Technology. The first day that I picked up the tools, I fell in love with the field that I had been long waiting to enter.',
        'I have had many experiences during TAFE but my biggest takeaway was this, rushing or even just trying to force speed into my work was a great way to destroy the quality of the work. My very first toolbox is a testament to this. In this project, there are 8 dovetail joints, with a clear delineation in quality of them. Where I have rushed, you can easily see gaps and mistakes. Where I haven’t rushed, the quality of the joints is vastly superior (albeit not bad for a first time).',
      ],
      // Placeholders until John uploads these in the CMS (Settings → Home and About photos); `slot` names the upload.
      photos: [
        { slot: 'toolbox', label: 'Toolbox photo', alt: 'John’s first toolbox' },
        { slot: 'dovetails', label: 'Dovetail joints — comparison', alt: 'Rushed and unrushed dovetail joints on the toolbox, side by side' },
      ],
      after: [
        'Since then I have made it my guiding principle to never rush anything I do. As Winston from John Wick says, “How you do anything is how you do everything”',
      ],
    },
    process: {
      heading: 'Commission Process',
      intro: 'We work on a commission basis where we can negotiate the particulars of any project you have in mind.',
      steps: [
        'Submit a short brief describing what you would like made, any timber preferences, the conditions it will be situated in (such as the room lighting or environment) and size requirements.',
        'You’ll be contacted about this and we will enquire about any further information that we may require.',
        'From there, we will create a rough sketch and/or a digital render of the item to confirm that it matches what you’ve envisioned.',
        'A quote will be drawn up and once the materials deposit is paid, we will set about making your project.',
      ],
    },
  },
  pastWorks: {
    description: 'Past works by WooDinh Craftsmen: hand-jointed timber furniture made in Donvale, VIC, from 2018 to now.',
  },
  journal: {
    description: 'Notes from the WooDinh Craftsmen workshop in Donvale, VIC — joinery, timber and work in progress.',
    intro: 'Notes from the bench — joinery, timber, and pieces as they are being made.', // DRAFT
    empty: 'The first notes from the workshop are being written. Check back shortly.', // shown only when no post is published
  },
  contact: {
    description: 'Enquire about a commission with WooDinh Craftsmen. Tell John about the piece, the timber and when you would like it.',
    sent: 'Thank you — your enquiry has been sent. John replies within a few days.',
  },
};
