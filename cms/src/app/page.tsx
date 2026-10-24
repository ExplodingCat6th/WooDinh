import { redirect } from 'next/navigation';
import { getSessionEmail } from '@/lib/auth';

export default async function RootPage() {
  const email = await getSessionEmail();
  redirect(email ? '/admin/enquiries' : '/login');
}
