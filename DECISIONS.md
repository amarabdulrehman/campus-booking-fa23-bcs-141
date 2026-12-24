# Rendering decisions

Amar Abdur Rehman · FA23-BCS-141 · Variant 1 (Event / Reservation / 409 "No seats left")

The question asked for every page: **how old may this data be, and is it the same for everyone?**

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`dynamic = "force-static"`) | Fixed text and links, identical for every visitor and with no data to fetch. It is built once and served from the CDN, and it still loads when the API is down. |
| `/resources` | **SSR** (`dynamic = "force-dynamic"`, `cache: "no-store"`) | Seat counts change with every booking, and people decide from this list, so an old count would mislead them. `?q=` and `?page=` also make too many versions to pre-build. The heading and search box are sent first, and the results stream in through `Suspense`. |
| `/resources/[id]` | **ISR** (`revalidate = 60`, with `generateStaticParams`) | Title, venue and description rarely change, and event links get shared, so many people open the same page. It is served from cache and rebuilt at most once a minute. A booking or cancellation also calls `revalidatePath`, so the seat count normally updates at once and 60 s is only the upper limit. |
| `/dashboard` | **SSR shell + Client Components** (TanStack Query) | The page is private and reads the session on every request. The form and list need state, an optimistic update and rollback, so they run in the browser. |
| `/staff` | **SSR** (`dynamic = "force-dynamic"`), then a Client Component for the buttons | Staff act on this data, so it must be current, and it is private, so it must never be cached. Rendering on the server also lets the page check the role again before any data is fetched. |
| `/login` | **SSG + Client Component** form | The page is the same for everyone. Only the form needs JavaScript. |
| `/forbidden` and the 404 pages | **SSG** | Fixed text. |

`npm run build` confirms it: `○` for static pages, `●` with `Revalidate 1m` for `/resources/[id]`, and `ƒ` for dynamic pages.

## Choices that follow from this

**Server Components by default.** Only files that need state, effects or browser APIs start with `"use client"`: the nav, the login form, the booking form and list, the staff desk, the landing page's mouse tilt, the providers and the error pages.

**The nav reads the session in the browser.** Calling `auth()` in the root layout would make every page dynamic and silently switch off SSG and ISR.

**The detail page can be behind, the booking cannot.** An ISR page may show a seat that has just gone. That is safe because the API decides: it takes the seats and inserts the booking in one SQL statement, and answers 409 if there are not enough.

**Why not ISR for `/resources`?** It would be cheaper, but the list is where people compare seat counts, and a wrong number there costs a failed booking.

**Why not SSR for `/resources/[id]`?** Every view of a shared link would call the API for text that has not changed.

**The browser never calls the API directly.** It calls this app's Route Handlers, which add the access token on the server. The API address and the token therefore never reach the browser, and no CORS setup is needed.

**Next.js 15, not 16.** The exam asks for middleware, which version 16 renames to proxy. The lab manual also pins version 15.
