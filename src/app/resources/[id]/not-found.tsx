import Link from 'next/link';
import { Message } from '@/components/Message';

export default function EventNotFound() {
  return (
    <Message title="There is no event here">
      <p>It may have been cancelled, or the link may be incomplete.</p>
      <Link href="/resources" className="button">Browse events</Link>
    </Message>
  );
}
