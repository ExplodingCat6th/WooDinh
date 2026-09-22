'use client';

import { useRef } from 'react';

// Event handlers can't be attached to elements rendered by a Server Component, so this small
// bit of interactivity (submit the form the moment the checkbox changes) needs its own client
// component, even though the action it calls is a server action passed in as a prop.
export function OrientationToggle({ action, defaultChecked }: { action: (formData: FormData) => Promise<void>; defaultChecked: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action={action} className="mt-2">
      <label className="flex items-center gap-2 text-[12px] text-sawdust">
        <input
          type="checkbox"
          name="portrait"
          defaultChecked={defaultChecked}
          className="accent-jarrah"
          onChange={() => formRef.current?.requestSubmit()}
        />
        This photo is upright (portrait) — show it uncropped rather than forcing 16:9
      </label>
    </form>
  );
}
