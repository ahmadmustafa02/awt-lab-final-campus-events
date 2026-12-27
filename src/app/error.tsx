'use client';

import { startTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Message } from '@/components/Message';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <Message title="Events could not be loaded">
      <p>The booking service is not responding. It may be restarting, so try again in a moment.</p>
      <button type="button" className="button" onClick={() => startTransition(() => { router.refresh(); reset(); })}>
        Try again
      </button>
    </Message>
  );
}
