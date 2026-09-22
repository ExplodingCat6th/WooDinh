// Small hand-rolled primitives styled to match the public site's Heartwood system
// (site/assets/css/site.css: .btn, .input, .badge, .card) rather than a component library —
// the CMS is one small internal tool, not worth a separate design-system dependency.
import Link from 'next/link';
import { ButtonHTMLAttributes, InputHTMLAttributes, LabelHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';

const buttonStyles = {
  primary: 'bg-jarrah text-sapwood hover:bg-jarrah-deep',
  ghost: 'bg-transparent text-oiled border border-ply-edge hover:border-jarrah hover:text-jarrah',
  danger: 'bg-transparent text-scorch border border-scorch/40 hover:bg-scorch/10',
} as const;
export type ButtonVariant = keyof typeof buttonStyles;
export const buttonBase = 'inline-flex items-center justify-center min-h-[44px] px-6 rounded-md text-[12px] font-medium tracking-[0.1em] uppercase transition-colors disabled:opacity-60 disabled:cursor-progress';

export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button className={`${buttonBase} ${buttonStyles[variant]} ${className}`} {...props} />;
}

// A Link styled as a button — for navigation, never inside a real <button> (invalid HTML).
export function LinkButton({ variant = 'primary', className = '', href, children }: { variant?: ButtonVariant; className?: string; href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={`${buttonBase} ${buttonStyles[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Label(props: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label {...props} className={`block text-[11px] font-medium tracking-[0.1em] uppercase text-sawdust ${props.className ?? ''}`} />;
}

const fieldBase = 'w-full min-h-[44px] px-3.5 py-2.5 bg-white text-oiled border border-ply-edge rounded-md text-[15px] font-sans focus:outline-none focus:border-jarrah focus:ring-1 focus:ring-jarrah';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldBase} ${props.className ?? ''}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldBase} resize-y ${props.className ?? ''}`} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${fieldBase} ${props.className ?? ''}`} />;
}

export function Field({ label, htmlFor, hint, error, children }: { label: string; htmlFor: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && !error && <p className="text-[13px] text-sawdust">{hint}</p>}
      {error && <p className="text-[13px] text-scorch">{error}</p>}
    </div>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: 'open' | 'closed' | 'neutral' | 'new' | 'replied' | 'archived'; children: React.ReactNode }) {
  const tones = {
    open: 'text-verdigris border-verdigris',
    closed: 'text-sawdust border-ply-edge',
    neutral: 'text-sawdust border-ply-edge',
    new: 'text-jarrah border-jarrah',
    replied: 'text-verdigris border-verdigris',
    archived: 'text-sawdust border-ply-edge',
  } as const;
  return (
    <span className={`inline-block px-3 py-1 rounded-full border text-[11px] font-medium tracking-[0.08em] uppercase ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Card({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`bg-white border border-ply-edge rounded-md ${className}`} {...props} />;
}
