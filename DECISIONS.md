# Rendering decisions

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | SSG (`dynamic = 'error'`) | The text is the same for everyone and changes only when the code does, so it is built once and served as a static file. `'error'` makes the build fail if someone adds dynamic code by mistake. |
| `/resources` | SSR (`dynamic = 'force-dynamic'`, `cache: 'no-store'`) | The result depends on `q` and `page`, and people compare seat counts here, so each request reads the API. There are too many search terms to pre-build. |
| `/resources/[id]` | ISR (`revalidate = 60`, `generateStaticParams`) | Event details rarely change, so a cached page is fast and keeps load off the API. Seats do change: the page is rebuilt at most once a minute, and `revalidatePath` refreshes it immediately after a reservation made on this site. An unknown id calls `notFound()` and returns 404. |
| `/dashboard` | Dynamic server shell + Client Component (TanStack Query) | The data is private to one user, so it must not be cached for others. The list needs loading, error and optimistic states, which need browser state. The server part only checks the session. |
| `/staff` | SSR (dynamic, not cached) | It shows private data for one role and must be current. The role is checked again on the server before any data is fetched. |
| `/login` | SSG + Client Component form | The page is the same for everyone. Only the form needs JavaScript, to show errors without a reload. |

## Other decisions

- **Navigation bar is a Client Component.** Reading the session on the server in the root layout would make every page dynamic and lose SSG and ISR.
- **The browser never sees the API token.** It stays in the encrypted, httpOnly session cookie. The browser calls `/api/bookings` on this site, and that Route Handler adds the token.
- **Three role checks for staff data:** the middleware (`src/middleware.ts`), the page or Server Action (`src/app/staff/page.tsx`, `src/features/staff/actions.ts`), and the API itself. A mistake in one does not expose the data.
- **Middleware uses the Node.js runtime** because pino needs it.
