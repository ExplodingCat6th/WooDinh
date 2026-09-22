'use client';

import { useRef } from 'react';
import { Badge, Select } from './ui';

type State = 'new' | 'replied' | 'archived';
const TONE = { new: 'new', replied: 'replied', archived: 'archived' } as const;

export function EnquiryStateSelect({ action, defaultValue }: { action: (formData: FormData) => Promise<void>; defaultValue: State }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action={action}>
      <div className="flex items-center gap-2">
        <Badge tone={TONE[defaultValue]}>{defaultValue}</Badge>
        <Select
          name="state"
          defaultValue={defaultValue}
          className="!min-h-0 !py-1 !text-[12px] !w-auto"
          onChange={() => formRef.current?.requestSubmit()}
        >
          <option value="new">New</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </Select>
      </div>
    </form>
  );
}
