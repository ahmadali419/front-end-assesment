# Service Request Operations Dashboard

Submission for FE-ASMT-001. Operations staff can monitor service requests, follow providers on a live map, and cancel pending requests. Everything runs locally on synthetic data.

## Setup

You need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. No environment file is needed; `.env.example` lists the optional settings.

There is no separate backend or database to set up. The mock API runs inside Next.js, and its seed data loads automatically.

### Test accounts

| Role | Email | Password | Can cancel requests |
| --- | --- | --- | --- |
| Operations Admin | `admin@example.com` | `Operations#2027` | Yes |
| Read-only Viewer | `viewer@example.com` | `Viewer#2027` | No |

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, then `npm start` | Production build |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm test` | Vitest: API, simulator, real-time logic and components |
| `npx playwright install chromium` | One-time browser download for the next command |
| `npm run test:e2e` | Playwright: builds the app and tests it on port 3100 |

### Things to try

- **Role enforcement:** sign in as the viewer. There is no cancel button in the table or on a request, and calling the API directly returns 403.
- **Expired session:** start with `SESSION_TTL_SECONDS=30` in `.env.local`, sign in and wait.
- **Reconnecting:** press "Pause updates" then "Resume updates", or stop the server and start it again. Sessions are in memory, so a restart also signs you out.
- **Stale location:** Ostkreuz Runners loses signal for about 30 seconds of every minute. The "Stale location" badge appears after 20 seconds without an update, so it shows for about 10 seconds each time. Havel Express is offline and always stale.
- **Bad events:** the simulator sends repeated and old events on purpose. The line under the map counts those ignored.

## Architecture

Components follow atomic design. Each layer uses only the layers above it in this list, plus the providers and hooks.

| Layer | Folder | Examples |
| --- | --- | --- |
| Primitives (shadcn/ui) | `src/components/ui` | Button, Select, AlertDialog |
| Atoms | `src/components/atoms` | StatusBadge, RelativeTime |
| Molecules | `src/components/molecules` | SearchField, TablePagination, ErrorState |
| Organisms | `src/components/organisms` | RequestsTable, LiveOperations, RequestDetails |
| Templates | `src/components/templates` | AppShell, DashboardTemplate |
| Pages | `src/app` | Dashboard, request details, sign-in |

Other folders:

- `src/lib`: domain types, permissions, API client and real-time logic, with no React.
- `src/hooks`: TanStack Query hooks, URL state and the connection store.
- `src/server`: the mock backend, with its store, simulator, sessions and request guards.

**State.** TanStack Query holds server data. The URL holds search, filter, sort and page, so a view survives a reload and can be shared. Zustand holds only the connection state and ignored-event counts.

**Shared styles.** Classes that several components repeat, such as panels, headings and the focus ring, are named utilities in `src/app/globals.css`. Button colours and sizes are variants in `src/components/ui/button.tsx`.

**Forms.** The sign-in form uses React Hook Form. One Zod schema, `src/lib/credentials.ts`, validates both the form and the sign-in API.

**Code splitting.** The request table, live section, map and cancel dialog are separate chunks. Leaflet loads only in the browser, and the dialog's code loads when it is first opened.

**Error boundaries.** `SectionBoundary` contains a failure to one section of the page. `error.tsx` covers a page and `global-error.tsx` covers the root layout. Failed API calls show an error with a retry button in place.

### API

All endpoints are under `/api`. Errors have the form `{ "error": { "code", "message", "details?" } }`.

| Method and path | Purpose | Error statuses |
| --- | --- | --- |
| `POST /auth/login` | Start a session | 400, 401, 403 |
| `GET /auth/me` | Current user, role and expiry | 401 |
| `POST /auth/logout` | End the session | 403 |
| `GET /requests` | `search`, `status`, `sort`, `order`, `page`, `pageSize` | 400, 401 |
| `GET /requests/summary` | Count per status | 401 |
| `GET /requests/:id` | One request | 401, 404 |
| `POST /requests/:id/cancel` | Cancel a pending request | 401, 403, 404, 409 |
| `GET /providers` | Status and latest coordinates | 401 |
| `GET /events` | Live updates (Server-Sent Events) | 401 |

`POST` requests need an `Origin` header that matches the host. Browsers add it; with curl, pass `-H "Origin: http://localhost:3000"`.

`GET /requests` accepts these parameters. All are optional, and a value that is not allowed returns 400.

| Parameter | Allowed values | Default |
| --- | --- | --- |
| `search` | Up to 100 characters, matched against request ID, customer and provider | None |
| `status` | `all`, `pending`, `accepted`, `completed`, `cancelled` | `all` |
| `sort` | `id`, `customer`, `provider`, `status`, `createdAt`, `updatedAt` | `createdAt` |
| `order` | `asc`, `desc` | `desc` |
| `page` | A whole number from 1 | `1` |
| `pageSize` | `10`, `20`, `50` | `10` |

The response has the rows in `items`, and `page`, `pageSize`, `total` and `pageCount` in `meta`.

## Synchronization

The API and the simulator change the same in-memory store, and every change emits an event. They cannot disagree.

1. **Ordering.** Each change gets the next number in one global sequence. Records carry the number of their last change as `version`.
2. **Duplicate and old events.** `EventLedger` rejects event IDs it has seen, and events that are not newer than the last one for that entity. Payloads carry all changeable fields, so skipping an old event loses nothing.
3. **Slow responses.** An API response can be older than an event that arrived while it was in flight. Every record read is compared with the ledger, and the newer value wins.
4. **Lists.** Visible rows update at once. Lists and counts are then fetched again, at most once a second, because a change can move a row to another page.
5. **Reconnecting.** The client retries after 1 to 15 seconds, and treats 25 seconds of silence as a lost connection. On every connection it reads all data again before showing "Live". A gap in the sequence also triggers a full read, and so does a server restart, which is detected by a changed `epoch`.
6. **Stale locations.** A location is stale after 20 seconds without an update, measured against the server's clock.

I chose Server-Sent Events over WebSocket because updates only flow from server to client, and SSE works in a standard route handler with the same session cookie.

The simulator is deterministic: the same seed and tick count give the same events. It runs only while a client is connected.

## Security

What this project does:

- The API checks the session and role on every call. The UI hides actions only for convenience.
- The session cookie is `HttpOnly` and `SameSite=Lax`, and `Secure` over HTTPS. It holds a random ID, and the session itself stays on the server, so signing out revokes it.
- The live stream rechecks the session on every message and closes when it ends.
- `POST` requests from another origin are rejected.
- The `next` parameter on the sign-in page accepts only paths on this site.
- Test passwords exist only in server code and this README.

What production would need:

- **Session cookies.** Keep sessions in a shared store such as Redis. Use the `__Host-` cookie prefix, always set `Secure`, and issue a new ID at sign-in and at any role change. Add an idle timeout as well as the absolute one. Prefer the company identity provider over local passwords.
- **CSRF.** Keep `SameSite` and the origin check, and add a per-session token sent in a header. Never change data in a `GET`.
- **Authorization.** Enforce it in the service that owns the data, scoped to the user's organization or region as well as role. Make the cancellation a conditional database update, such as `WHERE status = 'pending'`, so concurrent changes cannot both succeed. Record who cancelled what.
- **Also.** Rate limit sign-in, hash passwords with Argon2id, and add a nonce-based script policy (CSP).

## Assumptions

- Endpoints sit under `/api`, which the brief allows as equivalent.
- Cancelling is the only change a user can make. The simulator accepts and completes requests.
- The simulator adds a new request when fewer than eight are pending, so a long session keeps something to act on.
- Asking for a page past the end returns the last page, because live changes can shrink a filtered list.

## Known limitations

- State is in memory. It resets on restart and works with a single server process only.
- Map tiles come from the public OpenStreetMap server and need internet access. Without them, markers appear on a plain grid. Set `NEXT_PUBLIC_MAP_TILE_URL` to use another source.
- There is no sign-in rate limit, dark mode or translation.
- Accessibility was designed for but has not been checked with a screen reader or an automated audit.
- Of the optional items, only the CI workflow is included.
