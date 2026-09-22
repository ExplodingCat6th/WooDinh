import Link from 'next/link';

export default function SentPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="font-display text-[23px] font-semibold text-oiled mb-1">
          WooDinh<span className="text-jarrah">.</span>
        </p>
        <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-10">Workshop CMS</p>

        <h1 className="font-display text-[28px] font-semibold text-oiled mb-4">Check your email</h1>
        <p className="text-[15px] text-oiled leading-relaxed mb-2">
          A sign-in link is on its way to your inbox. Open it on this device to come straight in.
        </p>
        <p className="text-[13px] text-sawdust leading-relaxed">
          Nothing after a minute? Check spam, or{' '}
          <Link href="/login" className="text-jarrah underline underline-offset-2">send another</Link>.
        </p>
      </div>
    </main>
  );
}
