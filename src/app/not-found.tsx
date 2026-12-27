import type { Metadata } from 'next';
import Link from 'next/link';
import { Message } from '@/components/Message';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Message title="This page does not exist">
      <p>The address may be mistyped, or the page may have moved.</p>
      <Link href="/" className="button">Go to the home page</Link>
    </Message>
  );
}
