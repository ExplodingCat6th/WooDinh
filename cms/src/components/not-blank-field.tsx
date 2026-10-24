'use client';

import { useEffect, useRef } from 'react';
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { Input, Textarea } from './ui';

// `required` accepts a field holding only spaces, but the server trims and refuses it — which
// would throw away the whole edit. These mark a blank field invalid in the browser, so the
// form is stopped with a message beside the field instead.
function useNotBlank<T extends HTMLInputElement | HTMLTextAreaElement>() {
  const ref = useRef<T>(null);
  const check = () => ref.current?.setCustomValidity(ref.current.value.trim() ? '' : 'Fill this in — it can’t be only spaces.');
  useEffect(check, []);
  return { ref, onInput: check };
}

export function NotBlankInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <Input {...props} {...useNotBlank<HTMLInputElement>()} />;
}

export function NotBlankTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Textarea {...props} {...useNotBlank<HTMLTextAreaElement>()} />;
}
