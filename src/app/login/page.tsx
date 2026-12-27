import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md rounded-2xl bg-white p-6 sm:p-9">
      <h1 className="text-3xl font-extrabold">Log in</h1>
      {/* LoginForm reads the query string, so it needs a boundary for the page to stay static. */}
      <Suspense fallback={<div className="skeleton mt-6 h-72" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
