'use client';

import { useRef, useTransition } from 'react';
import { Spinner } from './ui';

// Event handlers can't be attached to elements rendered by a Server Component, so this small
// bit of interactivity (submit the form the moment the checkbox changes) needs its own client
// component, even though the action it calls is a server action passed in as a prop.
export function OrientationToggle({ action, defaultChecked }: { action: (formData: FormData) => Promise<void>; defaultChecked: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form ref={formRef} action={formData => startTransition(() => action(formData))} className="mt-2" aria-busy={pending}>
      <label className={`flex items-center gap-2 text-[12px] text-sawdust ${pending ? 'pointer-events-none' : ''}`}>
        {pending ? (
          <Spinner className="!w-[13px] !h-[13px]" />
        ) : null}
        <input
          type="checkbox"
          name="portrait"
          defaultChecked={defaultChecked}
          className={`accent-jarrah ${pending ? 'sr-only' : ''}`}
          onChange={() => formRef.current?.requestSubmit()}
        />
        {pending ? 'Saving…' : 'This photo is upright (portrait) — show it uncropped rather than forcing 16:9'}
      </label>
    </form>
  );
}
