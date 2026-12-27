import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { Message } from '@/components/Message';
import { BookingsPanel } from '@/features/bookings/BookingsPanel';

export const metadata: Metadata = { title: 'My reservations' };

// A thin server shell checks the session. The reservations themselves are loaded and
// changed in the browser by BookingsPanel, a Client Component using TanStack Query.
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const session = await auth();
  if (!session) redirect('/login?callbackUrl=/dashboard');

  if (session.user.role !== 'student') {
    return (
      <Message title="Reservations are for students">
        <p>Staff accounts confirm reservations instead of making them.</p>
        <Link href="/staff" className="button">Manage reservations</Link>
      </Message>
    );
  }

  const { event } = await searchParams;
  return (
    <>
      <h1 className="mb-10 text-4xl font-extrabold sm:text-5xl">My reservations</h1>
      <BookingsPanel defaultEventId={event} />
    </>
  );
}
