import Link from 'next/link';
import { createProject, listProjectsForAdmin, listErasForAdmin, moveProject } from './actions';
import { Badge, LinkButton } from '@/components/ui';
import { SubmitButton, IconSubmitButton } from '@/components/submit-button';
import { requireSession } from '@/lib/auth';

export default async function PastWorksPage() {
  await requireSession();
  const [all, eras] = await Promise.all([listProjectsForAdmin(), listErasForAdmin()]);
  const published = all.filter(p => p.status === 'published').length;
  const drafts = all.length - published;

  return (
    <div className="p-10 max-w-[1100px]">
      <div className="flex items-start justify-between mb-1">
        <h1 className="font-display text-[28px] font-semibold text-oiled">Past Works</h1>
        <div className="flex items-center gap-3">
          <LinkButton href="/admin/past-works/eras" variant="ghost">Edit eras</LinkButton>
          <form action={createProject}>
            <SubmitButton pendingLabel="Creating…">+ New project</SubmitButton>
          </form>
        </div>
      </div>
      <p className="text-[13px] text-sawdust mb-8">
        {published} published · {drafts} draft{drafts === 1 ? '' : 's'}. Published projects appear on the Past Works page; ones marked Featured also appear under Selected work on Home.
      </p>

      {eras.map(era => {
        const rows = all.filter(p => p.era === era.id);
        if (!rows.length) return null;
        return (
          <section key={era.id} className="mb-10">
            <h2 className="font-display text-[18px] font-semibold text-oiled border-b border-ply-edge pb-3 mb-1">{era.heading}</h2>
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust">
                  <th className="py-3 font-medium">Title</th>
                  <th className="py-3 font-medium">Year</th>
                  <th className="py-3 font-medium">Timber</th>
                  <th className="py-3 font-medium">Photos</th>
                  <th className="py-3 font-medium">Status</th>
                  <th className="py-3 font-medium w-[70px]">Order</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(p => (
                  <tr key={p.id} className="border-t border-ply-edge">
                    <td className="py-3">
                      <Link href={`/admin/past-works/${p.id}`} className="font-medium text-oiled hover:text-jarrah">
                        {p.title}
                      </Link>
                    </td>
                    <td className="py-3 text-sawdust">{p.year ?? '—'}</td>
                    <td className="py-3 text-sawdust">{p.timber ?? '—'}</td>
                    <td className="py-3 text-sawdust">{p.photoCount}</td>
                    <td className="py-3">
                      <Badge tone={p.status === 'published' ? 'open' : 'neutral'}>{p.status}</Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <form action={async () => { 'use server'; await moveProject(p.id, 'up'); }}>
                          <IconSubmitButton aria-label="Move up" className="inline-flex items-center justify-center w-7 h-7 rounded border border-ply-edge text-sawdust transition-colors hover:text-jarrah hover:border-jarrah active:bg-oak disabled:cursor-progress">↑</IconSubmitButton>
                        </form>
                        <form action={async () => { 'use server'; await moveProject(p.id, 'down'); }}>
                          <IconSubmitButton aria-label="Move down" className="inline-flex items-center justify-center w-7 h-7 rounded border border-ply-edge text-sawdust transition-colors hover:text-jarrah hover:border-jarrah active:bg-oak disabled:cursor-progress">↓</IconSubmitButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}

      {!all.length && <p className="text-sawdust text-[14px]">No projects yet — start with New project above.</p>}
    </div>
  );
}
