'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/admin/enquiries', label: 'Enquiries' },
  { href: '/admin/home', label: 'Home' },
  { href: '/admin/about', label: 'About' },
  { href: '/admin/past-works', label: 'Past Works' },
  { href: '/admin/journal', label: 'Journal' },
  { href: '/admin/settings', label: 'Settings' },
];

// Client component only for usePathname — the layout can't know which section is open.
export function AdminNav({ newEnquiries }: { newEnquiries: number }) {
  const pathname = usePathname();
  return (
    <nav className="flex-1 px-3">
      <ul className="flex flex-col gap-0.5">
        {NAV.map(item => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between px-3 py-2.5 rounded-md text-[13px] font-medium transition-colors hover:text-jarrah hover:bg-white active:bg-oak ${active ? 'bg-white text-jarrah' : 'text-sawdust'}`}
              >
                {item.label}
                {item.href === '/admin/enquiries' && newEnquiries > 0 && (
                  <span className="min-w-[20px] px-1.5 py-0.5 rounded-full bg-jarrah text-sapwood text-[11px] text-center" aria-label={`${newEnquiries} new`}>
                    {newEnquiries}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
