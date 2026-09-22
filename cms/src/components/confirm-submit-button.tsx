'use client';

import { Button, ButtonVariant } from './ui';

export function ConfirmSubmitButton({ confirm, children, variant = 'danger' }: { confirm: string; children: React.ReactNode; variant?: ButtonVariant }) {
  return (
    <Button
      type="submit"
      variant={variant}
      onClick={e => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
