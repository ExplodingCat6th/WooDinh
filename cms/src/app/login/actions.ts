'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { requestMagicLink } from '@/lib/auth';

async function currentOrigin() {
  const h = await headers();
  const proto = h.get('x-forwarded-proto') ?? 'https';
  const host = h.get('host');
  return `${proto}://${host}`;
}

export async function requestSignIn(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  if (email) {
    await requestMagicLink(email, await currentOrigin());
  }
  // Same redirect whether or not the address matched — the screen never reveals that.
  redirect('/login/sent');
}
