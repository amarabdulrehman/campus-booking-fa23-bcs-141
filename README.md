# Campus Booking

**Amar Abdur Rehman · FA23-BCS-141 · CSC337 Advanced Web Technologies · Lab Final**

Students find campus events and reserve seats. Staff confirm, complete or cancel the reservations.

| | |
|---|---|
| Live site | https://campus-booking-fa23-bcs-141.vercel.app |
| Health check | https://campus-booking-fa23-bcs-141.vercel.app/api/health |
| Test users | `student1` / `pass1234` and `staff1` / `pass1234` |
| Variant | last digit 1, 1 mod 4 = **1**: Event, Reservation, 409 "No seats left" |

## Where each mark is

| Question | Requirement | Where |
|---|---|---|
| Q1 | Landing, list with search and pagination, detail, dashboard | [`src/app`](src/app) |
| | Custom 404 for an unknown id | [`resources/[id]/not-found.tsx`](src/app/resources/%5Bid%5D/not-found.tsx), try [this link](https://campus-booking-fa23-bcs-141.vercel.app/resources/unknown-id) |
| | Shared layout, nav bar, footer | [`layout.tsx`](src/app/layout.tsx), [`components`](src/components) |
| | SSG, ISR, SSR, Client Component, with reasons | [`DECISIONS.md`](DECISIONS.md) |
| Q2a | `useQuery` with loading and error states | [`BookingList.tsx`](src/features/bookings/BookingList.tsx) |
| | Optimistic create with rollback | `useCreateBooking` in [`hooks.ts`](src/features/bookings/hooks.ts) |
| | The API's 409 message next to the form | [`BookingForm.tsx`](src/features/bookings/BookingForm.tsx) |
| Q2b | Credentials provider calls the login endpoint, role in the session | [`auth.ts`](src/auth.ts) |
| | Middleware protects `/dashboard` and `/staff` | [`middleware.ts`](src/middleware.ts) |
| | Role checked again on the server | [`staff/page.tsx`](src/app/staff/page.tsx), [`api/staff/bookings`](src/app/api/staff/bookings/route.ts), [`session.ts`](src/lib/session.ts) |
| Q3 | Component tests | [`BookingForm.test.tsx`](src/features/bookings/BookingForm.test.tsx), [`ResourceCard.test.tsx`](src/features/resources/ResourceCard.test.tsx) |
| | Playwright end-to-end test | [`e2e/booking.spec.ts`](e2e/booking.spec.ts) |
| | Also: accessibility and small-screen check of every page | [`e2e/accessibility.spec.ts`](e2e/accessibility.spec.ts) |
| | Test output | [`evidence/tests.png`](evidence/tests.png) |
| Q4 | Health check, 200 and 503 | [`api/health/route.ts`](src/app/api/health/route.ts) |
| | pino logs with a correlation ID | [`logger.ts`](src/lib/logger.ts), [`correlation.ts`](src/lib/correlation.ts), [`evidence/logs.txt`](evidence/logs.txt) |
| | Deployment, API address in an environment variable | Vercel, `API_BASE_URL` |
| | Screenshots of the live site | [`evidence/screenshots`](evidence/screenshots) |

**To see the 409:** sign in as `student1`, choose *Resume Review Morning (full)* and press Reserve. The booking appears in the list, disappears again, and the API's message is shown under the form.

## How it fits together

```
Browser ── Next.js on Vercel ─────────────── Booking API on Vercel ── Postgres (Neon)
           middleware: correlation id,       Express 5, JWT, roles,
           login and role redirects          "no seats left" rule
           pages and Route Handlers
```

- `src/` is the Next.js app. `backend/` is the booking API: my midterm service, reworked to the URLs, users and responses in the exam table. Its data moved from a JSON file to Postgres, because files do not survive on serverless hosting.
- The browser only talks to Next.js. Route Handlers add the access token, which stays in an encrypted, `httpOnly` cookie and is never part of the session the browser can read.
- Taking seats and inserting the booking is one SQL statement, so two students cannot both get the last seat. [`api.test.js`](backend/test/api.test.js) races 8 requests for 2 seats to prove it.
- The API has one route that is not in the exam table: `GET /api/v1/bookings` (staff only). Staff have to see bookings before they can change a status.

## Design

Every event is a ticket: the stub carries the seats left, and it tears off along the perforation. Each type of event has its own colour and pattern, drawn in code as SVG, so there are no image files to load.

- Tailwind CSS with a small set of theme colours in [`globals.css`](src/app/globals.css), `lucide-react` icons and `@formkit/auto-animate` for list changes.
- Two ideas come from [21st.dev](https://21st.dev) and were rewritten for this app: the ticket that leans towards the mouse ([admit-one-ticket](https://21st.dev/@larsen66/components/admit-one-ticket)) and seats drawn as dots ([dashboard-widget-2](https://21st.dev/@paceui/components/dashboard-widget-2)).
- Every page is scanned against the WCAG A and AA rules with axe, at 1280 px and at 320 px wide. Motion stops for people who ask their device for less of it.

## Run it

Needs Node.js 20 or newer. No database is needed: without `DATABASE_URL` the API starts its own in-memory Postgres with sample data.

```bash
npm install && npm install --prefix backend
cp .env.example .env.local   # then set AUTH_SECRET (npx auth secret)
npm run dev:api              # API on http://localhost:3000
npm run dev                  # site on http://localhost:3001, in a second terminal
```

| Command | What it does |
|---|---|
| `npm test` | Jest and React Testing Library |
| `npm run test:e2e` | Playwright. Starts its own API and site. First time: `npx playwright install chromium` |
| `npm run test:api` | API contract tests |
| `node scripts/capture-tests.mjs` | Runs all three and draws their real output into `evidence/tests.png` |
| `node scripts/screenshots.mjs <address>` | Books as `student1` on that site and saves `evidence/screenshots` |
| `scripts/capture-logs.sh` | Sends the correlation ID request and saves `evidence/logs.txt` |

## Environment variables

Set in the Vercel project settings and never committed. All are server-only.

| Project | Variable | Purpose |
|---|---|---|
| Site | `API_BASE_URL` | Root address of the booking API |
| Site | `AUTH_SECRET` | Encrypts the session cookie |
| API | `DATABASE_URL` | Neon connection string |
| API | `JWT_SECRET` | Signs access tokens |
