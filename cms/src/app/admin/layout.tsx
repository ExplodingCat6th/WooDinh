import { redirect } from 'next/navigation';
import Link from 'next/link';
import { count, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { enquiries } from '@/db/schema';
import { getSessionEmail } from '@/lib/auth';

const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || 'https://woodinh-website.vercel.app';

const NAV = [
  { href: '/admin/projects', label: 'Projects' },
  { href: '/admin/journal', label: 'Journal' },
  { href: '/admin/enquiries', label: 'Enquiries' },
  { href: '/admin/settings', label: 'Settings' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await getSessionEmail();
  if (!email) redirect('/login');

  // Shown beside the Enquiries nav item — the email notification can fail or be turned off.
  const [{ newEnquiries }] = await getDb()
    .select({ newEnquiries: count() })
    .from(enquiries)
    .where(eq(enquiries.state, 'new'));

  return (
    <div className="min-h-screen flex">
      <aside className="w-[220px] shrink-0 border-r border-ply-edge bg-oak/40 flex flex-col">
        <div className="px-6 py-8">
          <p className="font-display text-[19px] font-semibold text-oiled">
            WooDinh<span className="text-jarrah">.</span>
          </p>
          <p className="text-[10px] font-medium tracking-[0.1em] uppercase text-sawdust mt-1">Workshop CMS</p>
        </div>
        <nav className="flex-1 px-3">
          <ul className="flex flex-col gap-0.5">
            {NAV.map(item => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between px-3 py-2.5 rounded-md text-[13px] font-medium text-sawdust hover:text-jarrah hover:bg-white"
                >
                  {item.label}
                  {item.href === '/admin/enquiries' && newEnquiries > 0 && (
                    <span className="min-w-[20px] px-1.5 py-0.5 rounded-full bg-jarrah text-sapwood text-[11px] text-center" aria-label={`${newEnquiries} new`}>
                      {newEnquiries}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="px-3 py-4 border-t border-ply-edge flex flex-col gap-0.5">
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener"
            className="block px-3 py-2.5 rounded-md text-[13px] font-medium text-sawdust hover:text-jarrah hover:bg-white"
          >
            View live site ↗
          </a>
          <p className="px-3 py-2 text-[12px] text-sawdust truncate" title={email}>Signed in as {email}</p>
        </div>
      </aside>
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
