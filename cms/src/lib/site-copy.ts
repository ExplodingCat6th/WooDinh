// The Home and About wording John can edit. `key` is a path into `copy` in build/content.mjs
// (build/build.mjs overlays the saved value onto that path), `kind` is how it is typed here:
// a single line, a short passage, or a list whose items are separated by blank lines.
// Meta descriptions, nav labels and the photo captions stay in content.mjs.
export type CopyKind = 'line' | 'text' | 'list';
export type CopyField = { key: string; label: string; hint?: string; kind: CopyKind; max: number };

const LIST_HINT = 'Leave a blank line between each one.';

export const WORDING: { page: 'Home' | 'About'; sections: { heading?: string; fields: CopyField[] }[] }[] = [
  {
    page: 'Home',
    sections: [
      {
        fields: [
          { key: 'home.headline', label: 'Headline', kind: 'line', max: 120, hint: 'Shown in large type at the top. One or two lines reads best — roughly 90 characters or fewer.' },
          { key: 'home.lead', label: 'Lead sentence', kind: 'text', max: 400, hint: 'The larger line under the headline.' },
          { key: 'home.body', label: 'Body', kind: 'list', max: 1500, hint: `Sits beside the lead, above the button. ${LIST_HINT}` },
          { key: 'home.cta', label: 'Button label', kind: 'line', max: 60, hint: 'The button under the body that goes to the Contact page.' },
        ],
      },
    ],
  },
  {
    page: 'About',
    sections: [
      {
        fields: [
          { key: 'about.intro', label: 'Introduction', kind: 'text', max: 500, hint: 'The large opening paragraph under the page title.' },
          { key: 'about.company', label: 'About the company', kind: 'list', max: 3000, hint: `Paragraphs before the list of principles. ${LIST_HINT}` },
          { key: 'about.principles', label: 'Principles', kind: 'list', max: 1500, hint: `Shown as a bulleted list, one bullet per item. ${LIST_HINT}` },
          { key: 'about.guarantee', label: 'Guarantee', kind: 'text', max: 600 },
        ],
      },
      {
        heading: 'Founder history',
        fields: [
          { key: 'about.founder.heading', label: 'Heading', kind: 'line', max: 80 },
          { key: 'about.founder.before', label: 'Story, before the photos', kind: 'list', max: 8000, hint: LIST_HINT },
          { key: 'about.founder.after', label: 'Story, after the photos', kind: 'list', max: 1500, hint: LIST_HINT },
        ],
      },
      {
        heading: 'Commission process',
        fields: [
          { key: 'about.process.heading', label: 'Heading', kind: 'line', max: 80 },
          { key: 'about.process.intro', label: 'Introduction', kind: 'text', max: 400 },
          { key: 'about.process.steps', label: 'Steps', kind: 'list', max: 3000, hint: `Numbered automatically — write one step per item, without numbers. ${LIST_HINT}` },
        ],
      },
    ],
  },
];

export const ALL_COPY_FIELDS: CopyField[] = WORDING.flatMap(p => p.sections.flatMap(s => s.fields));
