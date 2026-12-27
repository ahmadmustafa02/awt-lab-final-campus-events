import type { ReactNode } from 'react';

/** Centred full-page message, for not-found and error pages. */
export function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl py-16 text-center sm:py-24">
      <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
      <div className="mt-5 space-y-7 text-lg text-muted">{children}</div>
    </div>
  );
}
