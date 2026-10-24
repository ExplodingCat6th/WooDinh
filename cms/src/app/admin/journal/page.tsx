import Link from 'next/link';
import { createPost, listPostsForAdmin } from './actions';
import { Badge } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { requireSession } from '@/lib/auth';

export default async function JournalPage() {
  await requireSession();
  const rows = await listPostsForAdmin();
  const published = rows.filter(p => p.published).length;

  return (
    <div className="p-10 max-w-[900px]">
      <div className="flex items-start justify-between mb-1">
        <h1 className="font-display text-[28px] font-semibold text-oiled">Journal</h1>
        <form action={createPost}>
          <SubmitButton pendingLabel="Creating…">+ New post</SubmitButton>
        </form>
      </div>
      <p className="text-[13px] text-sawdust mb-8">
        {published} published · {rows.length - published} draft{rows.length - published === 1 ? '' : 's'}
      </p>

      {!rows.length && <p className="text-sawdust text-[14px]">No posts yet — start with New post above.</p>}

      {!!rows.length && (
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust">
              <th className="py-3 font-medium">Title</th>
              <th className="py-3 font-medium">Date</th>
              <th className="py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(p => (
              <tr key={p.id} className="border-t border-ply-edge">
                <td className="py-3">
                  <Link href={`/admin/journal/${p.id}`} className="font-medium text-oiled hover:text-jarrah">
                    {p.title}
                  </Link>
                </td>
                <td className="py-3 text-sawdust">{p.date}</td>
                <td className="py-3">
                  <Badge tone={p.published ? 'open' : 'neutral'}>{p.published ? 'published' : 'draft'}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
