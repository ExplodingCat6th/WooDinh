'use client';

import { useRef, useTransition } from 'react';
import { Badge, Select, Spinner } from './ui';

type State = 'new' | 'replied' | 'archived';
const TONE = { new: 'new', replied: 'replied', archived: 'archived' } as const;

export function EnquiryStateSelect({ action, defaultValue }: { action: (formData: FormData) => Promise<void>; defaultValue: State }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form ref={formRef} action={formData => startTransition(() => action(formData))} aria-busy={pending}>
      <div className="flex items-center gap-2">
        <span className={`transition-opacity ${pending ? 'opacity-40' : ''}`}>
          <Badge tone={TONE[defaultValue]}>{defaultValue}</Badge>
        </span>
        {/* Not `disabled` while saving — a disabled select drops out of the submitted form. */}
        <Select
          name="state"
          defaultValue={defaultValue}
          className={`!min-h-0 !py-1 !text-[12px] !w-auto ${pending ? 'pointer-events-none opacity-60' : ''}`}
          onChange={() => formRef.current?.requestSubmit()}
        >
          <option value="new">New</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </Select>
        {/* Always rendered so the row doesn't shift when it appears. */}
        <Spinner className={`text-sawdust transition-opacity ${pending ? 'opacity-100' : 'opacity-0'}`} />
      </div>
    </form>
  );
}
