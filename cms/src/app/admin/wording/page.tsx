import { getDb } from '@/db';
import { siteCopy } from '@/db/schema';
import { saveWording } from './actions';
import { Field, Input, Textarea } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { WORDING, type CopyField } from '@/lib/site-copy';

function FieldInput({ field, value }: { field: CopyField; value: string }) {
  const common = { id: field.key, name: field.key, defaultValue: value, required: true, maxLength: field.max };
  if (field.kind === 'line') return <Input {...common} />;
  return <Textarea {...common} rows={field.kind === 'list' ? Math.min(14, Math.max(5, value.split('\n').length + 2)) : 3} />;
}

export default async function WordingPage() {
  const rows = await getDb().select().from(siteCopy);
  const saved = new Map(rows.map(r => [r.key, r.value]));

  return (
    <div className="p-10 max-w-[720px]">
      <h1 className="font-display text-[28px] font-semibold text-oiled mb-1">Page wording</h1>
      <p className="text-[13px] text-sawdust mb-8">
        The text on the Home and About pages. Saving updates the live site within a minute or two.
        The photos on those pages are under Settings.
      </p>

      <form action={saveWording} className="flex flex-col gap-10">
        {WORDING.map(({ page, sections }) => (
          <section key={page} className="flex flex-col gap-6 pb-10 border-b border-ply-edge">
            <h2 className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust">{page} page</h2>
            {sections.map((section, i) => (
              <div key={section.heading ?? i} className="flex flex-col gap-6">
                {section.heading && <h3 className="font-display text-[18px] font-semibold text-oiled pt-2">{section.heading}</h3>}
                {section.fields.map(field => (
                  <Field key={field.key} label={field.label} htmlFor={field.key} hint={field.hint}>
                    <FieldInput field={field} value={saved.get(field.key) ?? ''} />
                  </Field>
                ))}
              </div>
            ))}
          </section>
        ))}

        <div>
          <SubmitButton pendingLabel="Saving…" doneLabel="Saved">Save wording</SubmitButton>
        </div>
      </form>
    </div>
  );
}
