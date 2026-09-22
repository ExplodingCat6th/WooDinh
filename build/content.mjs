// Everything John edits lives here. Run `node build/build.mjs` afterwards to regenerate ./site.
// Copy marked DRAFT is placeholder wording built only from facts in the brief — replace with John's own.

export const site = {
  name: 'WooDinh Craftsmen',
  wordmark: 'WooDinh',
  location: 'Bellingen NSW',
  // Commissions are custom and sizes vary, so the site quotes no fixed lead time — it explains
  // why hand-cut work takes longer instead. Both strings say the same thing at two lengths.
  timelineNote: 'Hand-cut joints take longer. Every piece is quoted with its own timeline.',
  timelineNoteShort: 'Set per piece — hand-cut joinery takes longer than machined.',
  acceptingCommissions: true, // true → "Currently accepting commissions"; false → "Not currently accepting commissions". Never hidden.
  instagram: '',        // full URL; the footer/contact link only renders when set
  enquiryEndpoint: '',  // URL that accepts a JSON POST {name,email,message}; the form cannot send until this is set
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

// `photo`: path relative to site/ (e.g. 'assets/img/workshop-stool.jpg'). Without it a labelled placeholder renders.
// `portrait`: set when the photo is taller than it is wide, so the detail page shows it upright instead of cropping to 16:9.
// `description`: John's own words for the project page. Without it a one-line summary is generated from the specs.
export const projects = [
  {
    slug: 'workshop-stool', title: 'Workshop stool', era: 'recent',
    timber: 'Victorian ash', dimensions: '600 high × 360 dia', joinery: 'Mortise and tenon',
    photo: 'assets/img/workshop-stool.jpg', portrait: true, featured: true,
    description: 'A workshop stool in Victorian ash, 600 mm high with a 360 mm round seat. The rails are let into the legs with mortise and tenon joints and dowelled to one another, with further dowels up into the seat top. Glued with expanding glue and finished with two coats of hardwax oil.',
  },
  {
    slug: 'book-stand', title: 'Custom book stand', era: 'recent',
    timber: 'Beech, jarrah and teak', joinery: 'Half lap',
    photo: 'assets/img/book-stand.jpg', portrait: true, featured: true,
    description: 'A book stand made from beech in a half-lap arrangement, standing on left-over teak runners. The jarrah rails are joined with hand-cut mortise and tenons. Filled with putty and finished with hardwax oil.',
  },

  // DRAFT — placeholder projects from the brief, kept only to show the grid at full height.
  // Delete these as John's own photos and details come in.
  { slug: 'dining-table', title: 'Dining table', era: 'recent', year: 2023, timber: 'Tasmanian blackwood', dimensions: '2400 × 1000', joinery: 'Through-dovetail' },
  { slug: 'wall-cabinet', title: 'Wall cabinet', era: 'recent', year: 2024, timber: 'Queensland maple', dimensions: '900 × 420', joinery: 'Draw-bored mortise' },
  { slug: 'hall-bench', title: 'Hall bench', era: 'recent', year: 2022, timber: 'Jarrah' },
  { slug: 'writing-desk', title: 'Writing desk', era: 'recent', year: 2023, timber: 'Silky oak', dimensions: '1400 × 700' },
  { slug: 'bookcase', title: 'Bookcase', era: 'earlier', year: 2020, timber: 'Tasmanian oak' },
  { slug: 'side-table', title: 'Side table', era: 'earlier', year: 2019, timber: 'Jarrah', dimensions: '520 × 520' },
];

// Journal posts, newest first. `date`: ISO yyyy-mm-dd. `body`: one string per paragraph.
// Set `published: false` to keep a post out of the built site while it is being written.
export const posts = [
  {
    slug: 'why-the-joints-are-cut-by-hand',
    title: 'Why the joints are cut by hand',
    date: '2026-09-18',
    standfirst: 'Mortise and tenon, half lap, dowel — what each one is doing in the work, and why it is worth the extra bench time.', // DRAFT
    photo: 'assets/img/book-stand.jpg',
    portrait: true,
    published: true,
    body: [ // DRAFT — placeholder wording built from the two projects below. Replace with John's own.
      'A machine-cut joint is faster to make and it will hold. A hand-cut one is slower, and the reason to do it anyway is that it can be fitted to the timber in front of you rather than to a jig.',
      'The workshop stool is a fair example. The rails are let into the legs with mortise and tenon joints, dowelled to one another and again up into the seat top. That is a lot of separate joints for a small piece, and each one is cut to the leg it belongs to.',
      'The book stand is the same idea at a different scale — beech in a half-lap arrangement, jarrah rails on hand-cut mortise and tenons, and teak runners underneath that were left over from another job.',
    ],
  },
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
