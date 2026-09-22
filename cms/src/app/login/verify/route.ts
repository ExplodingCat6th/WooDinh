import { NextRequest, NextResponse } from 'next/server';
import { verifyMagicLink } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token');
  const origin = request.nextUrl.origin;
  if (!token) return NextResponse.redirect(new URL('/login', origin));

  const result = await verifyMagicLink(token);
  if (result === 'ok') return NextResponse.redirect(new URL('/admin/projects', origin));
  if (result === 'expired') return NextResponse.redirect(new URL('/login/expired', origin));
  return NextResponse.redirect(new URL('/login', origin));
}
