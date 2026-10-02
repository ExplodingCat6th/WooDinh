import { Spinner } from '@/components/ui';

// Every admin page reads the database before it can render; this shows the instant a nav
// link or table row is clicked, so the click never looks like it did nothing.
export default function AdminLoading() {
  return (
    <div role="status" className="p-10 flex items-center gap-3 text-[13px] text-sawdust">
      <Spinner />
      Loading…
    </div>
  );
}
