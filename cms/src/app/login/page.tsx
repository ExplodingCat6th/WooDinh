import { buttonBase } from '@/components/ui';

const ERRORS: Record<string, string> = {
  notallowed: 'That Google account isn’t authorised for this CMS.',
  google: 'Google sign-in didn’t complete. Try again.',
  config: 'Google sign-in isn’t set up yet.',
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const message = error ? ERRORS[error] : undefined;

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="font-display text-[23px] font-semibold text-oiled mb-1">
          WooDinh Craftsmen<span className="text-jarrah">.</span>
        </p>
        <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-10">Workshop CMS</p>

        <h1 className="font-display text-[28px] font-semibold text-oiled mb-8">Sign in</h1>

        {/* A plain <a>, not next/link: this route redirects off-site and must not be prefetched. */}
        <a href="/login/google" className={`${buttonBase} bg-jarrah text-sapwood hover:bg-jarrah-deep w-full`}>Sign in with Google</a>
        {message && <p role="alert" className="text-[13px] text-scorch mt-4">{message}</p>}

        <p className="text-[13px] text-sawdust mt-6 leading-relaxed">
          Use the workshop&apos;s Google account. Signing in keeps you signed in on this device for 30 days.
        </p>
      </div>
    </main>
  );
}
