'use client';

import { useRef, useTransition } from 'react';
import Image from 'next/image';

// A file input that uploads the moment a photo is chosen — no separate "upload" click,
// matching the wireframe's drop-photo affordance. `action` is the bound server action.
export function PhotoUploadField({
  action,
  currentUrl,
  ratio,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  currentUrl?: string | null;
  ratio: '16/9' | '4/3';
  label: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      action={formData => startTransition(() => action(formData))}
      className="block"
    >
      <label
        className="relative block w-full overflow-hidden rounded-md border border-ply-edge bg-oak cursor-pointer group"
        style={{ aspectRatio: ratio.replace('/', ' / ') }}
      >
        {currentUrl ? (
          <Image src={currentUrl} alt={label} fill className="object-cover" sizes="400px" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust text-center px-3">
            {label}
          </span>
        )}
        <span className="absolute inset-0 bg-oiled/0 group-hover:bg-oiled/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="text-[11px] font-medium tracking-[0.1em] uppercase text-sapwood px-3 py-1.5 bg-oiled/70 rounded">
            {pending ? 'Uploading…' : currentUrl ? 'Replace' : 'Drop photo'}
          </span>
        </span>
        <input
          type="file"
          name="photo"
          accept="image/*"
          className="sr-only"
          disabled={pending}
          onChange={() => formRef.current?.requestSubmit()}
        />
      </label>
    </form>
  );
}
