import { asc, sql as rawSql } from 'drizzle-orm';
import { getDb } from '@/db';
import { eras, projects } from '@/db/schema';
import { addEra, renameEra, moveEra, deleteEra } from './actions';
import { Input, LinkButton } from '@/components/ui';
import { SubmitButton, IconSubmitButton } from '@/components/submit-button';
import { requireSession } from '@/lib/auth';

const iconButton = 'inline-flex items-center justify-center w-7 h-7 rounded border border-ply-edge text-sawdust transition-colors hover:text-jarrah hover:border-jarrah active:bg-oak disabled:cursor-progress';

export default async function ErasPage() {
  await requireSession();
  const db = getDb();
  const [rows, counts] = await Promise.all([
    db.select().from(eras).orderBy(asc(eras.position)),
    db.select({ era: projects.era, count: rawSql<number>`count(*)::int` }).from(projects).groupBy(projects.era),
  ]);
  const countByEra = new Map(counts.map(c => [c.era, c.count]));

  return (
    <div className="p-10 max-w-[760px]">
      <LinkButton href="/admin/past-works" variant="ghost" className="mb-4 !px-3 !text-[11px]">← Past Works</LinkButton>
      <h1 className="font-display text-[28px] font-semibold text-oiled mb-1">Eras</h1>
      <p className="text-[13px] text-sawdust mb-8">
        The headings that group projects on the Past Works page, in the order they appear. Pick a project&apos;s era on its own page. An era can only be deleted once no projects are in it.
      </p>

      <ul className="flex flex-col">
        {rows.map(era => {
          const used = countByEra.get(era.id) ?? 0;
          return (
            <li key={era.id} className="flex items-center gap-3 py-3 border-t border-ply-edge">
              <form action={renameEra.bind(null, era.id)} className="flex flex-1 items-center gap-3">
                <Input name="heading" defaultValue={era.heading} required aria-label="Era heading" />
                <SubmitButton variant="ghost" pendingLabel="Saving…" doneLabel="Saved">Save</SubmitButton>
              </form>
              <span className="w-[90px] text-[12px] text-sawdust">{used} project{used === 1 ? '' : 's'}</span>
              <div className="flex gap-1">
                <form action={moveEra.bind(null, era.id, 'up')}>
                  <IconSubmitButton aria-label="Move up" className={iconButton}>↑</IconSubmitButton>
                </form>
                <form action={moveEra.bind(null, era.id, 'down')}>
                  <IconSubmitButton aria-label="Move down" className={iconButton}>↓</IconSubmitButton>
                </form>
              </div>
              {used === 0 && (
                <form action={deleteEra.bind(null, era.id)}>
                  <SubmitButton variant="danger" pendingLabel="Deleting…" confirm={`Delete "${era.heading}"?`}>Delete</SubmitButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      <form action={addEra} className="flex items-center gap-3 pt-6 border-t border-ply-edge">
        <Input name="heading" placeholder="e.g. 2026 — Now" required aria-label="New era heading" />
        <SubmitButton pendingLabel="Adding…">+ Add era</SubmitButton>
      </form>
    </div>
  );
}
