import { requestSignIn } from './actions';
import { Button, Input, Field } from '@/components/ui';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="font-display text-[23px] font-semibold text-oiled mb-1">
          WooDinh<span className="text-jarrah">.</span>
        </p>
        <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust mb-10">Workshop CMS</p>

        <h1 className="font-display text-[28px] font-semibold text-oiled mb-8">Sign in</h1>

        <form action={requestSignIn} className="flex flex-col gap-6">
          <Field label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" autoComplete="email" required autoFocus />
          </Field>
          <Button type="submit" className="w-full">Email me a sign-in link</Button>
        </form>

        <p className="text-[13px] text-sawdust mt-6 leading-relaxed">
          No password. The link works once and expires in an hour, and keeps you signed in for 30 days.
        </p>
      </div>
    </main>
  );
}
