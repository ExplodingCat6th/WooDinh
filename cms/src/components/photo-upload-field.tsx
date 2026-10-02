'use client';

import { useRef, useTransition } from 'react';
import Image from 'next/image';
import { Spinner } from './ui';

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
        aria-busy={pending}
        className={`relative block w-full overflow-hidden rounded-md border border-ply-edge bg-oak group transition-colors hover:border-jarrah focus-within:ring-2 focus-within:ring-jarrah ${pending ? 'cursor-progress' : 'cursor-pointer'}`}
        style={{ aspectRatio: ratio.replace('/', ' / ') }}
      >
        {currentUrl ? (
          // Only Blob URLs are allowed through the image optimiser (next.config.ts); anything
          // else — the original photos served by the public site — is shown as-is.
          <Image src={currentUrl} alt={label} fill className="object-cover" sizes="400px" unoptimized={!currentUrl.includes('.public.blob.vercel-storage.com')} />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust text-center px-3">
            {label}
          </span>
        )}
        {/* Hover-only normally, but held on screen for the whole upload — a photo can take a while. */}
        <span className={`absolute inset-0 transition-colors flex items-center justify-center ${pending ? 'bg-oiled/40 opacity-100' : 'bg-oiled/0 group-hover:bg-oiled/30 opacity-0 group-hover:opacity-100'}`}>
          <span role="status" className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.1em] uppercase text-sapwood px-3 py-1.5 bg-oiled/70 rounded">
            {pending && <Spinner className="!w-3 !h-3" />}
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
