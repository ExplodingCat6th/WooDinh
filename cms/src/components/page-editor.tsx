import { getDb } from '@/db';
import { siteCopy, sitePhotos } from '@/db/schema';
import { Field, LinkButton } from '@/components/ui';
import { NotBlankInput, NotBlankTextarea } from '@/components/not-blank-field';
import { SubmitButton, SaveScope, ScopedForm } from '@/components/submit-button';
import { PhotoUploadField } from '@/components/photo-upload-field';
import { saveWording, setSitePhoto, removeSitePhoto } from '@/app/admin/page-editor-actions';
import { PAGES, type CopyField, type PageId } from '@/lib/site-copy';
import { SITE_PHOTO_SLOTS, type SitePhotoSlot } from '@/lib/site-photos';
import { PUBLIC_SITE_URL } from '@/lib/site-url';
import { requireSession } from '@/lib/auth';

// One editor for a public page: its photos and its wording, top to bottom in the order they
// appear on the live page. The text fields belong to the <form> in the body through their `form`
// attribute, so photo uploads (each their own form — forms can't nest) can sit between them,
// and the Save button in the sticky header submits the lot, like the project and journal editors.
export async function PageEditor({ page }: { page: PageId }) {
  await requireSession();
  const layout = PAGES[page];
  const formId = `${page}-wording`;
  const db = getDb();
  const [copyRows, photoRows] = await Promise.all([db.select().from(siteCopy), db.select().from(sitePhotos)]);
  const saved = new Map(copyRows.map(r => [r.key, r.value]));
  const photoUrl = new Map(photoRows.map(r => [r.slot, r.url]));

  const textField = (f: CopyField) => {
    const value = saved.get(f.key) ?? '';
    const common = { id: f.key, name: f.key, form: formId, defaultValue: value, required: true, maxLength: f.max };
    return f.kind === 'line'
      ? <NotBlankInput {...common} />
      : <NotBlankTextarea {...common} rows={f.kind === 'list' ? Math.min(14, Math.max(5, value.split('\n').length + 2)) : 3} />;
  };

  const photoBox = (slot: SitePhotoSlot) => {
    const { label, ratio } = SITE_PHOTO_SLOTS.find(p => p.slot === slot)!;
    const url = photoUrl.get(slot);
    return (
      <div key={slot}>
        <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-2">{label} — {ratio.replace('/', ':')}</p>
        <PhotoUploadField action={setSitePhoto.bind(null, slot)} currentUrl={url} ratio={ratio} label="Drop photo" />
        {url ? (
          <form action={removeSitePhoto.bind(null, slot)} className="mt-2">
            <SubmitButton variant="ghost" pendingLabel="Removing…">Remove</SubmitButton>
          </form>
        ) : (
          <p className="text-[12px] text-sawdust mt-2">No photo yet — visitors see a grey placeholder.</p>
        )}
      </div>
    );
  };

  return (
    <SaveScope>
      <header className="sticky top-0 z-10 bg-sapwood/95 backdrop-blur border-b border-ply-edge px-10 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-[22px] font-semibold text-oiled">{layout.title}</h1>
          <p className="text-[12px] text-sawdust mt-0.5">{layout.note}</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`${PUBLIC_SITE_URL}/${layout.path}`}
            target="_blank"
            rel="noopener"
            className="text-[12px] font-medium tracking-[0.1em] uppercase text-sawdust hover:text-jarrah"
          >
            View on site ↗
          </a>
          <SubmitButton form={formId} pendingLabel="Saving…" doneLabel="Saved">Save wording</SubmitButton>
        </div>
      </header>

      <div className="px-10 py-8 max-w-[760px] flex flex-col gap-8">
        <ScopedForm id={formId} action={saveWording.bind(null, page)} />
        <p className="text-[13px] text-sawdust -mt-2">
          Photos upload as soon as you choose them. Wording is saved with the button above. Either way the live site updates within a minute or two.
        </p>

        {layout.blocks.map((block, i) => {
          if (block.kind === 'heading') {
            return <h2 key={i} className="font-display text-[20px] font-semibold text-oiled border-b border-ply-edge pb-3 pt-4">{block.text}</h2>;
          }
          if (block.kind === 'photos') {
            return <div key={i} className={block.slots.length > 1 ? 'grid grid-cols-2 gap-6' : 'max-w-[480px]'}>{block.slots.map(photoBox)}</div>;
          }
          return (
            <Field key={block.field.key} label={block.field.label} htmlFor={block.field.key} hint={block.field.hint}>
              {textField(block.field)}
            </Field>
          );
        })}

        <div className="pt-2">
          <LinkButton href="/admin/past-works" variant="ghost">Featured projects live in Past Works →</LinkButton>
        </div>
      </div>
    </SaveScope>
  );
}
