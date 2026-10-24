import { desc } from 'drizzle-orm';
import { getDb } from '@/db';
import { enquiries } from '@/db/schema';
import { setEnquiryState } from './actions';
import { EnquiryStateSelect } from '@/components/enquiry-state-select';
import { requireSession } from '@/lib/auth';

function relativeReceived(date: Date) {
  const days = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 14) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
}

export default async function EnquiriesPage() {
  await requireSession();
  const db = getDb();
  const rows = await db.select().from(enquiries).orderBy(desc(enquiries.receivedAt));

  return (
    <div className="p-10 max-w-[1000px]">
      <h1 className="font-display text-[28px] font-semibold text-oiled mb-1">Enquiries</h1>
      <p className="text-[13px] text-sawdust mb-8">
        Every enquiry from the contact form is kept here, and is also emailed to the address in Settings. Click an address to reply from your own email.
      </p>

      {!rows.length && <p className="text-sawdust text-[14px]">No enquiries yet.</p>}

      {!!rows.length && (
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust">
              <th className="py-3 font-medium">From</th>
              <th className="py-3 font-medium">Piece</th>
              <th className="py-3 font-medium">Received</th>
              <th className="py-3 font-medium w-[190px]">State</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} className="border-t border-ply-edge align-top">
                <td className="py-3 pr-4">
                  <p className="font-medium text-oiled">{row.name}</p>
                  <a href={`mailto:${row.email}`} className="text-jarrah text-[13px] underline underline-offset-2">{row.email}</a>
                </td>
                <td className="py-3 pr-4 max-w-[380px] text-oiled">{row.message}</td>
                <td className="py-3 pr-4 text-sawdust whitespace-nowrap">{relativeReceived(row.receivedAt)}</td>
                <td className="py-3">
                  <EnquiryStateSelect
                    defaultValue={row.state as 'new' | 'replied' | 'archived'}
                    action={async (fd: FormData) => { 'use server'; await setEnquiryState(row.id, fd.get('state') as 'new' | 'replied' | 'archived'); }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
