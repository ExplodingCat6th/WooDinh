import { notFound } from 'next/navigation';
import { asc, eq, isNotNull } from 'drizzle-orm';
import { getDb } from '@/db';
import { projects, projectPhotos, eras } from '@/db/schema';
import { updateProject, deleteProject, setLeadPhoto, setLeadPhotoOrientation, addDetailPhoto, removeDetailPhoto } from '../actions';
import { Field, Input, Select, Textarea, LinkButton } from '@/components/ui';
import { SubmitButton, SaveScope, ScopedForm, IconSubmitButton } from '@/components/submit-button';
import { PhotoUploadField } from '@/components/photo-upload-field';
import { OrientationToggle } from '@/components/orientation-toggle';
import { photoSrc } from '@/lib/photo-src';
import { PUBLIC_SITE_URL } from '@/lib/site-url';
import { requireSession } from '@/lib/auth';

const FORM_ID = 'project-details';

export default async function ProjectEditorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const db = getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  if (!project) notFound();

  const [photos, timberRows, eraRows] = await Promise.all([
    db.select().from(projectPhotos).where(eq(projectPhotos.projectId, id)),
    db.select({ timber: projects.timber }).from(projects).where(isNotNull(projects.timber)),
    db.select().from(eras).orderBy(asc(eras.position)),
  ]);
  const knownTimbers = [...new Set(timberRows.map(r => r.timber).filter(Boolean))] as string[];

  const boundUpdate = updateProject.bind(null, id);
  const boundDelete = deleteProject.bind(null, id);
  const boundSetLead = setLeadPhoto.bind(null, id);
  const boundAddDetail = addDetailPhoto.bind(null, id);

  return (
    <SaveScope>
      {/* The Save button lives in the sticky header but submits this form via the `form`
          attribute — a real <form> can't wrap the header AND the photo panel below, because
          the photo panel holds its own independent forms and HTML forms can't nest. */}
      <header className="sticky top-0 z-10 bg-sapwood/95 backdrop-blur border-b border-ply-edge px-10 py-4 flex items-center justify-between">
        <div>
          <LinkButton href="/admin/past-works" variant="ghost" className="mb-2 !px-3 !text-[11px]">← Past Works</LinkButton>
          <h1 className="font-display text-[22px] font-semibold text-oiled">{project.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`${PUBLIC_SITE_URL}/work/${project.slug}.html`}
            target="_blank"
            rel="noopener"
            className="text-[12px] font-medium tracking-[0.1em] uppercase text-sawdust hover:text-jarrah"
          >
            Preview on site ↗
          </a>
          <SubmitButton form={FORM_ID} pendingLabel="Saving…" doneLabel="Saved">Save changes</SubmitButton>
        </div>
      </header>

      <div className="px-10 py-8 grid grid-cols-[1fr_360px] gap-12 max-w-[1200px]">
        <ScopedForm id={FORM_ID} action={boundUpdate} className="flex flex-col gap-6">
          <Field label="Title" htmlFor="title">
            <Input id="title" name="title" defaultValue={project.title} required />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Era" htmlFor="era" hint="Change the list under Past Works → Edit eras">
              <Select id="era" name="era" defaultValue={project.era}>
                {eraRows.map(e => <option key={e.id} value={e.id}>{e.heading}</option>)}
              </Select>
            </Field>
            <Field label="Status" htmlFor="status">
              <Select id="status" name="status" defaultValue={project.status}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Year" htmlFor="year" hint="Leave blank if not set yet">
              <Input id="year" name="year" type="number" defaultValue={project.year ?? ''} min={2000} max={2100} />
            </Field>
            <Field label="Dimensions (mm)" htmlFor="dimensions">
              <Input id="dimensions" name="dimensions" defaultValue={project.dimensions ?? ''} placeholder="e.g. 600 high × 360 dia" />
            </Field>
          </div>

          <Field label="Timber" htmlFor="timber" hint="Pick from timbers used before, or type a new one">
            <Input id="timber" name="timber" list="known-timbers" defaultValue={project.timber ?? ''} />
            <datalist id="known-timbers">
              {knownTimbers.map(t => <option key={t} value={t} />)}
            </datalist>
          </Field>

          <Field label="Joinery technique" htmlFor="joinery">
            <Input id="joinery" name="joinery" defaultValue={project.joinery ?? ''} placeholder="e.g. Mortise and tenon" />
          </Field>

          <Field label="Description" htmlFor="description" hint="Plain text. Two or three sentences is plenty.">
            <Textarea id="description" name="description" rows={6} defaultValue={project.description ?? ''} />
          </Field>

          <label className="flex items-center gap-2 text-[13px] text-oiled">
            <input type="checkbox" name="featured" defaultChecked={project.featured} className="accent-jarrah" />
            Feature on the home page
          </label>
        </ScopedForm>

        <div className="flex flex-col gap-6">
          <div>
            <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-2">Lead photo — 16:9</p>
            <PhotoUploadField action={boundSetLead} currentUrl={photoSrc(project.leadPhotoUrl)} ratio="16/9" label="Drop photo" />
            {project.leadPhotoUrl && (
              <OrientationToggle
                defaultChecked={project.leadPhotoPortrait}
                action={async (fd: FormData) => { 'use server'; await setLeadPhotoOrientation(id, fd.get('portrait') === 'on'); }}
              />
            )}
          </div>

          <div>
            <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-2">Detail photos — 4:3</p>
            <div className="grid grid-cols-2 gap-3">
              {photos.map(photo => (
                <div key={photo.id} className="relative group">
                  <div className="relative w-full overflow-hidden rounded-md border border-ply-edge bg-oak" style={{ aspectRatio: '4 / 3' }}>
                    {/* Detail photos are plain <img> — no next/image needed for a small admin grid. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoSrc(photo.url) ?? ''} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                  <form action={async () => { 'use server'; await removeDetailPhoto(photo.id, id); }} className="absolute top-1.5 right-1.5">
                    <IconSubmitButton className="inline-flex items-center justify-center w-6 h-6 rounded bg-oiled/70 text-sapwood text-[13px] leading-none transition-colors hover:bg-scorch disabled:cursor-progress" aria-label="Remove photo">×</IconSubmitButton>
                  </form>
                </div>
              ))}
              <PhotoUploadField action={boundAddDetail} ratio="4/3" label="+ Add photo" />
            </div>
          </div>
        </div>
      </div>

      <form action={boundDelete} className="px-10 pb-10">
        <SubmitButton variant="danger" pendingLabel="Deleting…" confirm={`Delete "${project.title}"? This can't be undone.`}>Delete project</SubmitButton>
      </form>
    </SaveScope>
  );
}
