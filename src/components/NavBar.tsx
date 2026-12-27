'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

export function NavBar() {
  const pathname = usePathname();
  // Read in the browser: reading the cookie on the server would make every page dynamic.
  const { data: session, status } = useSession();

  const links = [
    { href: '/resources', label: 'Events' },
    session?.user.role === 'staff'
      ? { href: '/staff', label: 'Manage reservations' }
      : { href: '/dashboard', label: 'My reservations' },
  ];

  return (
    <header className="bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-5 py-3">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={30} height={30} />
          Campus Events
        </Link>
        <div className="order-last flex w-full gap-6 sm:order-none sm:w-auto">
          {links.map(({ href, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href} href={href} aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center font-semibold underline-offset-8 hover:underline ${active ? 'underline decoration-tech decoration-3' : ''}`}
              >
                {label}
              </Link>
            );
          })}
        </div>
        <div className="flex min-h-11 min-w-20 items-center justify-end gap-4">
          {status === 'authenticated' && (
            <>
              <span className="hidden text-muted md:inline">{session.user.name}</span>
              <button
                type="button" className="button button-quiet"
                onClick={() => signOut({ redirectTo: '/' })}
              >
                Log out
              </button>
            </>
          )}
          {status === 'unauthenticated' && <Link href="/login" className="button">Log in</Link>}
        </div>
      </nav>
    </header>
  );
}
