import { getSettings } from '@/lib/auth';
import { updateSettings, signOutEverywhereAction, setSitePhoto, removeSitePhoto } from './actions';
import { Field, Input } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { PhotoUploadField } from '@/components/photo-upload-field';
import { getDb } from '@/db';
import { sitePhotos } from '@/db/schema';
import { SITE_PHOTO_SLOTS } from '@/lib/site-photos';

export default async function SettingsPage() {
  const s = await getSettings();
  if (!s) return <div className="p-10">Settings row is missing — run the seed script.</div>;
  const photoRows = await getDb().select().from(sitePhotos);
  const photoBySlot = new Map(photoRows.map(r => [r.slot, r.url]));

  return (
    <div className="p-10 max-w-[640px]">
      <h1 className="font-display text-[28px] font-semibold text-oiled mb-1">Settings</h1>
      <p className="text-[13px] text-sawdust mb-8">Everything on the site that isn&apos;t a project.</p>

      <form action={updateSettings} className="flex flex-col gap-6">
        <section className="flex flex-col gap-6 pb-8 border-b border-ply-edge">
          <h2 className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust">Workshop</h2>
          <Field label="Location" htmlFor="location" hint="Appears on About and Contact.">
            <Input id="location" name="location" defaultValue={s.location} />
          </Field>
          <Field label="Timeline note" htmlFor="timelineNote" hint="Shown on About, as the reason there's no fixed lead time.">
            <Input id="timelineNote" name="timelineNote" defaultValue={s.timelineNote} />
          </Field>
          <Field label="Timeline note (short)" htmlFor="timelineNoteShort" hint="Shown on the Contact page panel.">
            <Input id="timelineNoteShort" name="timelineNoteShort" defaultValue={s.timelineNoteShort} />
          </Field>
          <label className="flex items-center gap-2 text-[13px] text-oiled">
            <input type="checkbox" name="acceptingCommissions" defaultChecked={s.acceptingCommissions} className="accent-jarrah" />
            Accepting commissions
          </label>
          <p className="text-[12px] text-sawdust -mt-4">
            Shows &ldquo;Currently accepting commissions&rdquo; on Contact when on, &ldquo;Not currently accepting commissions&rdquo; when off — the badge itself is never hidden, so it&apos;s never ambiguous.
          </p>
          <Field label="Instagram" htmlFor="instagram" hint="Full URL. Leave blank to hide the link.">
            <Input id="instagram" name="instagram" defaultValue={s.instagram} placeholder="https://instagram.com/…" />
          </Field>
        </section>

        <section className="flex flex-col gap-6 pb-8 border-b border-ply-edge">
          <h2 className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust">Enquiries</h2>
          <Field label="Enquiries are emailed to" htmlFor="enquiriesEmailedTo" hint="Each new enquiry is emailed here; reply to that email to answer the person. Leave blank to turn the emails off — enquiries are always kept on the Enquiries page.">
            <Input id="enquiriesEmailedTo" name="enquiriesEmailedTo" type="email" defaultValue={s.enquiriesEmailedTo} />
          </Field>
        </section>

        <section className="flex flex-col gap-6 pb-8 border-b border-ply-edge">
          <h2 className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust">Workshop account</h2>
          <Field label="Sign-in email" htmlFor="signInEmail" hint="The Google account that can sign in.">
            <Input id="signInEmail" name="signInEmail" type="email" defaultValue={s.signInEmail} />
          </Field>
          <Field label="Alternative sign-in email" htmlFor="signInEmailAlt" hint="Optional backup — either address can sign in. Leave blank if you don't need one.">
            <Input id="signInEmailAlt" name="signInEmailAlt" type="email" defaultValue={s.signInEmailAlt ?? ''} />
          </Field>
          <p className="text-[12px] text-sawdust">Each address must be a Google account — sign-in is with Google. A session lasts 30 days.</p>
        </section>

        <div>
          <SubmitButton pendingLabel="Saving…" doneLabel="Saved">Save settings</SubmitButton>
        </div>
      </form>

      <form action={signOutEverywhereAction} className="mt-4">
        <SubmitButton variant="ghost" pendingLabel="Signing out…">Sign out everywhere</SubmitButton>
      </form>

      <section className="mt-10 pt-8 border-t border-ply-edge">
        <h2 className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-2">Home and About photos</h2>
        <p className="text-[13px] text-sawdust leading-relaxed mb-6">
          Until a photo is added, its spot on the public site shows a grey placeholder. Choosing a photo uploads it and updates the site.
        </p>
        <div className="grid grid-cols-2 gap-6">
          {SITE_PHOTO_SLOTS.map(({ slot, label, ratio }) => {
            const url = photoBySlot.get(slot);
            return (
              <div key={slot}>
                <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-2">{label}</p>
                <PhotoUploadField action={setSitePhoto.bind(null, slot)} currentUrl={url} ratio={ratio} label="Drop photo" />
                {url && (
                  <form action={removeSitePhoto.bind(null, slot)} className="mt-2">
                    <SubmitButton variant="ghost" pendingLabel="Removing…">Remove</SubmitButton>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10 pt-8 border-t border-ply-edge">
        <h2 className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-2">Home and About wording</h2>
        <p className="text-[13px] text-sawdust leading-relaxed">
          Not editable here. That copy changes about once a year and the hero layout depends on
          its length — send John&apos;s wording through and it gets set directly in the site code.
        </p>
      </section>
    </div>
  );
}
