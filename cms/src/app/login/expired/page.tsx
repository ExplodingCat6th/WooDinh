import { LinkButton } from '@/components/ui';

export default function ExpiredPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="font-display text-[23px] font-semibold text-oiled mb-1">
          WooDinh<span className="text-jarrah">.</span>
        </p>
        <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-10">Workshop CMS</p>

        <h1 className="font-display text-[28px] font-semibold text-oiled mb-4">That link has expired</h1>
        <p className="text-[15px] text-oiled leading-relaxed mb-8">
          Links last an hour and work once. Send a fresh one and you&apos;re back in.
        </p>
        <LinkButton href="/login" className="w-full">Send another</LinkButton>
      </div>
    </main>
  );
}
