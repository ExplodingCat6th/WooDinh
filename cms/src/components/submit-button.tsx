'use client';

import { createContext, useContext, useEffect, useState, useTransition } from 'react';
import type { ButtonHTMLAttributes, FormHTMLAttributes } from 'react';
import { useFormStatus } from 'react-dom';
import { Button, ButtonVariant, Spinner } from './ui';

// useFormStatus only reaches buttons rendered inside their <form>. The editors' Save button
// sits in the sticky header and points at its form with the `form` attribute, so the form's
// pending state is shared through this scope instead.
const SaveScopeContext = createContext<{ pending: boolean; run: (fn: () => Promise<void>) => void } | null>(null);

export function SaveScope({ children }: { children: React.ReactNode }) {
  const [pending, startTransition] = useTransition();
  return <SaveScopeContext.Provider value={{ pending, run: startTransition }}>{children}</SaveScopeContext.Provider>;
}

export function ScopedForm({ action, ...props }: Omit<FormHTMLAttributes<HTMLFormElement>, 'action'> & { action: (formData: FormData) => Promise<void> }) {
  const scope = useContext(SaveScopeContext);
  return <form {...props} action={scope ? formData => scope.run(() => action(formData)) : action} />;
}

// Submit button that shows a spinner and `pendingLabel` while its form's action runs, then
// `doneLabel` for a moment afterwards — a save changes nothing else on screen, so without it
// there's no telling the click landed. `confirm` asks first (deletes).
export function SubmitButton({
  children,
  pendingLabel,
  doneLabel,
  confirm,
  variant = 'primary',
  className,
  form,
}: {
  children: React.ReactNode;
  pendingLabel: string;
  doneLabel?: string;
  confirm?: string;
  variant?: ButtonVariant;
  className?: string;
  form?: string;
}) {
  const status = useFormStatus();
  const scope = useContext(SaveScopeContext);
  const pending = form ? (scope?.pending ?? false) : status.pending;

  const [wasPending, setWasPending] = useState(pending);
  const [done, setDone] = useState(false);
  if (wasPending !== pending) {
    setWasPending(pending);
    if (doneLabel) setDone(!pending);
  }
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2500);
    return () => clearTimeout(timer);
  }, [done]);

  return (
    <Button
      type="submit"
      form={form}
      variant={variant}
      className={className}
      disabled={pending}
      aria-busy={pending}
      onClick={confirm ? e => { if (!window.confirm(confirm)) e.preventDefault(); } : undefined}
    >
      <span role="status" className="contents">
        {pending ? <><Spinner />{pendingLabel}</> : done ? <>✓ {doneLabel}</> : children}
      </span>
    </Button>
  );
}

// The small square buttons (reorder arrows, remove photo): the glyph becomes a spinner.
export function IconSubmitButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" {...props} disabled={pending} aria-busy={pending}>
      {pending ? <Spinner className="!w-3 !h-3" /> : children}
    </button>
  );
}
