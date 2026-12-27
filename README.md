# Campus Events

CSC337 Advanced Web Technologies, Lab Final. Ahmad Mustafa, FA23-BCS-131.

| Live | Link |
| --- | --- |
| Site | https://campus-events-fa23-bcs-131.vercel.app |
| Health check | https://campus-events-fa23-bcs-131.vercel.app/api/health |
| Booking API | https://campus-events-api-fa23-bcs-131.vercel.app/api/v1/resources |

**Variant 1** (last digit 1, 1 mod 4 = 1): resource = Event, booking = Reservation, 409 when no seats are left.

| Folder | What it is |
| --- | --- |
| `/` | Next.js 15 frontend (App Router, TypeScript, Tailwind CSS) |
| `service/` | Express 5 booking API with the endpoints from the exam paper |

## Run locally

```bash
npm install
npm --prefix service install
cp .env.example .env.local      # then set AUTH_SECRET (npx auth secret)
npm run dev:api                 # http://localhost:4000
npm run dev                     # http://localhost:3000
```

Test users: `student1` / `pass1234` and `staff1` / `pass1234`.

## Tests

```bash
npm test   # Jest, then Playwright against a production build (needs Google Chrome)
```

## Where each question is answered

| Question | Files |
| --- | --- |
| Q1 Rendering | `DECISIONS.md`, `src/app/` |
| Q2a TanStack Query | `src/features/bookings/hooks.ts`, `BookingForm.tsx`, `BookingsPanel.tsx` |
| Q2b NextAuth | `src/auth.ts`, `src/middleware.ts`, `src/app/staff/page.tsx` |
| Q3 Tests | `src/features/**/*.test.tsx`, `e2e/reservation.spec.ts`, `evidence/tests.png` |
| Q4 Health and logs | `src/app/api/health/route.ts`, `src/lib/logger.ts`, `src/lib/route.ts`, `evidence/logs.txt` |

## Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `API_URL` | frontend | Base URL of the API, without `/api/v1` |
| `AUTH_SECRET` | frontend | Encrypts the session cookie |
| `JWT_SECRET` | service | Signs access tokens |

## Known limits

- The API keeps data in memory. Reservations are lost when it restarts, and if Vercel runs several copies at once under parallel traffic, each copy has its own data. A shared database would fix both.
- `GET /api/v1/bookings` (staff only) is not in the exam's endpoint table. The staff page needs it to list reservations.
