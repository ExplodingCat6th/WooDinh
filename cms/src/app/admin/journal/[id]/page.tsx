import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { posts } from '@/db/schema';
import { updatePost, deletePost, setPostPhoto, setPostPhotoOrientation } from '../actions';
import { Field, Input, Textarea, LinkButton } from '@/components/ui';
import { SubmitButton, SaveScope, ScopedForm } from '@/components/submit-button';
import { PhotoUploadField } from '@/components/photo-upload-field';
import { OrientationToggle } from '@/components/orientation-toggle';
import { photoSrc } from '@/lib/photo-src';
import { PUBLIC_SITE_URL } from '@/lib/site-url';
import { requireSession } from '@/lib/auth';

const FORM_ID = 'post-details';

export default async function PostEditorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const db = getDb();
  const [post] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!post) notFound();

  const boundUpdate = updatePost.bind(null, id);
  const boundDelete = deletePost.bind(null, id);
  const boundSetPhoto = setPostPhoto.bind(null, id);

  return (
    <SaveScope>
      {/* Same reason as the project editor: the Save button lives in the sticky header and
          submits the form below via the `form` attribute, rather than wrapping the photo
          panel's own independent forms (HTML forms can't nest). */}
      <header className="sticky top-0 z-10 bg-sapwood/95 backdrop-blur border-b border-ply-edge px-10 py-4 flex items-center justify-between">
        <div>
          <LinkButton href="/admin/journal" variant="ghost" className="mb-2 !px-3 !text-[11px]">← Journal</LinkButton>
          <h1 className="font-display text-[22px] font-semibold text-oiled">{post.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          {post.published && (
            <a
              href={`${PUBLIC_SITE_URL}/journal/${post.slug}.html`}
              target="_blank"
              rel="noopener"
              className="text-[12px] font-medium tracking-[0.1em] uppercase text-sawdust hover:text-jarrah"
            >
              Preview on site ↗
            </a>
          )}
          <SubmitButton form={FORM_ID} pendingLabel="Saving…" doneLabel="Saved">Save changes</SubmitButton>
        </div>
      </header>

      <div className="px-10 py-8 grid grid-cols-[1fr_360px] gap-12 max-w-[1200px]">
        <ScopedForm id={FORM_ID} action={boundUpdate} className="flex flex-col gap-6">
          <Field label="Title" htmlFor="title">
            <Input id="title" name="title" defaultValue={post.title} required />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Date" htmlFor="date">
              <Input id="date" name="date" type="date" defaultValue={post.date} required />
            </Field>
            <div className="flex items-end pb-2.5">
              <label className="flex items-center gap-2 text-[13px] text-oiled">
                <input type="checkbox" name="published" defaultChecked={post.published} className="accent-jarrah" />
                Published
              </label>
            </div>
          </div>

          <Field label="Standfirst" htmlFor="standfirst" hint="One line, shown on the Journal list above the title link.">
            <Input id="standfirst" name="standfirst" defaultValue={post.standfirst ?? ''} />
          </Field>

          <Field label="Body" htmlFor="body" hint="Plain text. Leave a blank line between paragraphs.">
            <Textarea id="body" name="body" rows={16} defaultValue={post.body} />
          </Field>
        </ScopedForm>

        <div className="flex flex-col gap-6">
          <div>
            <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-2">Photo — 16:9</p>
            <PhotoUploadField action={boundSetPhoto} currentUrl={photoSrc(post.photoUrl)} ratio="16/9" label="Drop photo" />
            {post.photoUrl && (
              <OrientationToggle
                defaultChecked={post.photoPortrait}
                action={async (fd: FormData) => { 'use server'; await setPostPhotoOrientation(id, fd.get('portrait') === 'on'); }}
              />
            )}
          </div>
        </div>
      </div>

      <form action={boundDelete} className="px-10 pb-10">
        <SubmitButton variant="danger" pendingLabel="Deleting…" confirm={`Delete "${post.title}"? This can't be undone.`}>Delete post</SubmitButton>
      </form>
    </SaveScope>
  );
}
