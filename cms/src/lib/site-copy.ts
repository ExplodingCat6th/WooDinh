// What John can edit on the Home and About pages, laid out in the order it appears on each
// public page so the editor reads top to bottom like the page does.
//
// A text field's `key` is a path into `copy` in build/content.mjs (build/build.mjs overlays the
// saved value onto that path); `kind` is how it is typed: a single line, a short passage, or a
// list whose items are separated by blank lines. A photo's slot is stored in site_photos and
// matched by name in build/build.mjs. Meta descriptions, nav labels, the Contact wording and
// photo captions are not editable and stay in content.mjs.
import type { SitePhotoSlot } from './site-photos';

export type CopyKind = 'line' | 'text' | 'list';
export type CopyField = { key: string; label: string; hint?: string; kind: CopyKind; max: number };
export type Block =
  | { kind: 'field'; field: CopyField }
  | { kind: 'photos'; slots: SitePhotoSlot[] }
  | { kind: 'heading'; text: string };
export type PageId = 'home' | 'about';
export type PageLayout = { title: string; path: string; note: string; blocks: Block[] };

const LIST_HINT = 'Leave a blank line between each one.';
const field = (key: string, label: string, kind: CopyKind, max: number, hint?: string): Block => ({ kind: 'field', field: { key, label, kind, max, hint } });
const photos = (...slots: SitePhotoSlot[]): Block => ({ kind: 'photos', slots });
const heading = (text: string): Block => ({ kind: 'heading', text });

export const PAGES: Record<PageId, PageLayout> = {
  home: {
    title: 'Home',
    path: '',
    note: 'The projects under “Selected work” on this page are the ones marked Featured in Past Works.',
    blocks: [
      photos('hero'),
      field('home.headline', 'Headline', 'line', 120, 'Shown in large type at the top. One or two lines reads best — roughly 90 characters or fewer.'),
      field('home.lead', 'Lead sentence', 'text', 400, 'The larger line under the headline.'),
      field('home.body', 'Body', 'list', 1500, `Sits beside the lead, above the button. ${LIST_HINT}`),
      field('home.cta', 'Button label', 'line', 60, 'The button under the body that goes to the Contact page.'),
    ],
  },
  about: {
    title: 'About',
    path: 'about.html',
    note: 'Top to bottom, in the order it appears on the page.',
    blocks: [
      field('about.intro', 'Introduction', 'text', 500, 'The large opening paragraph under the page title.'),
      field('about.company', 'About the company', 'list', 3000, `Paragraphs before the list of principles. ${LIST_HINT}`),
      field('about.principles', 'Principles', 'list', 1500, `Shown as a bulleted list, one bullet per item. ${LIST_HINT}`),
      field('about.guarantee', 'Guarantee', 'text', 600),
      photos('workshop'),
      heading('Founder history'),
      field('about.founder.heading', 'Section title', 'line', 80),
      field('about.founder.before', 'Story, before the photos', 'list', 8000, LIST_HINT),
      photos('toolbox', 'dovetails'),
      field('about.founder.after', 'Story, after the photos', 'list', 1500, LIST_HINT),
      photos('portrait'),
      heading('Commission process'),
      field('about.process.heading', 'Section title', 'line', 80),
      field('about.process.intro', 'Introduction', 'text', 400),
      field('about.process.steps', 'Steps', 'list', 3000, `Numbered automatically — write one step per item, without numbers. ${LIST_HINT}`),
    ],
  },
};

export const fieldsOf = (page: PageId): CopyField[] =>
  PAGES[page].blocks.flatMap(b => (b.kind === 'field' ? [b.field] : []));

export const ALL_COPY_FIELDS: CopyField[] = (Object.keys(PAGES) as PageId[]).flatMap(fieldsOf);
