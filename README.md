# SplitEasy

A shared-expense app that does the awkward maths for you. Add what was spent, who paid, and who shared it. SplitEasy keeps the total, each person's share, and who owes what up to date.

Built for the CodGen MERN track. Week 1 was the frontend; Week 2 added the Express API and MongoDB; Week 3 added real accounts, protected groups and expenses, and a rebuilt React app; Week 4 moves the settle-up calculation to a tested server function and ships the app live.

- **Live app:** https://spliteasy-aakanksha.vercel.app/
- **Live API:** https://spliteasy-api-ljoy.onrender.com
- **Health check:** https://spliteasy-api-ljoy.onrender.com/api/health
- **Repo:** https://github.com/Aakanksha-m12/spliteasy-Aakanksha

> **Heads-up:** The API runs on Render's free tier, which sleeps when idle. The first request after a break can take up to a minute to wake up — reload once if the app looks slow.

## Demo login

| Email | Password |
| ----- | -------- |
| `demo@spliteasy.app` | `spliteasy123` |
| `demo2@spliteasy.app` | `Spliteasy123` |

Each account only sees its own groups. You can also create a new account from the **Create account** page.

## Stack

- **Client:** React 19, React Router 7, Vite 8 (JavaScript, no UI library)
- **Server:** Node.js, Express 5, Mongoose 9
- **Auth:** bcryptjs password hashing, JSON Web Tokens (`jsonwebtoken`, HS256, expiry via `JWT_EXPIRES_IN`)
- **Database:** MongoDB Atlas
- **Styling:** plain CSS with design tokens; three-colour palettes in light and dark

## Features

### Accounts and security

- Register and log in screens with inline validation and a live password checklist.
- Passwords are hashed with bcrypt (cost 12) and never returned by the API.
- JWT is sent as `Authorization: Bearer <token>` and verified by auth middleware on every group and expense route.
- Expired or invalid tokens get `401`; the client clears the saved session and redirects to `/login`.
- Register replies with the same generic message for new and existing emails, and login runs a bcrypt compare even for unknown emails.
- Rate limiting on register and login; Helmet security headers; CORS restricted to `CLIENT_URL` (with `CLIENT_ORIGIN` kept as a fallback).

### Groups and expenses

- Each user sees and manages only their own groups. Every group and expense route is owner-scoped; another user's group returns `404`.
- Groups have 2–6 members with duplicate-name checks. New groups automatically include the logged-in user's first name first in `members`, shown as a fixed **You** chip.
- Add, edit, and delete expenses with description, amount, payer, and participants.
- Quick-add row (title + amount, paid by you, split evenly) plus a full side drawer for custom splits. Press **N** to open the drawer; on small screens a floating **+** opens it as a bottom sheet.
- Delete a group from the **⋯** menu with confirmation; delete expenses with Undo.
- Per-expense expandable split showing each person's share.
- Settle-up plan computed on the server (`GET /api/groups/:id/settlements`) using the fewest payments, each shown as a clear sentence ("Karan pays Aman ₹400") with a friendly "All settled" message, loading skeletons, error state and retry. **Mark paid** is stored locally on the device with Undo.
- Overview page shows what you owe, what you are owed, and unsettled groups, computed client-side from `GET /api/groups` plus each group's expenses.

### Interface

- Light and dark themes with three palettes: **Forest**, **Teal**, and **Cobalt**. Each palette is exactly three colours per theme (page, ink, accent); every other token is a tint, shade, or alpha of those three. Contrast is checked for text (≥ 4.5:1) and borders/focus (≥ 3:1).
- Animated pond ripples on the login and sign-up pages (paused/static with `prefers-reduced-motion`).
- Responsive layout for desktop and mobile, keyboard-accessible dialogs, focus trapping, and ARIA labels.

## Money

All money is stored and calculated in **integer paise** — no floating-point rupees.

- API canonical field: `amountPaise`, a whole number from `1` to `100,000,000` (₹1 to ₹10,00,000).
- Older documents that still have a decimal `amount` in rupees are read as a fallback and upgraded to `amountPaise` when edited. New writes never use `amount`.
- Splits are computed to the paisa; any remainder is distributed one paisa at a time.

## Settle up

`server/lib/settlements.js` exports a pure `calculateSettlements(members, expenses)` function — no database, Express, or `req`/`res` inside — so it can be tested on plain arrays.

1. **Balances:** for each member, `balancePaise = paidPaise − sharePaise`. Positive means they are owed money; negative means they owe money. Each expense is split evenly among `sharedBy` (default: everyone in the group), and any paise remainder is given out one paisa at a time so shares always add up to the expense amount.
2. **Greedy matching:** pair the largest debtor with the largest creditor for the smaller of their two amounts, then repeat until everyone reaches zero. This always produces at most `members − 1` payments.
3. **Precision:** all money is integer paise. Leftovers smaller than 1 paisa (₹0.01) are ignored, so rounding can never create a fake payment.

`GET /api/groups/:id/settlements` responds with `totalPaise`, `memberCount`, `sharePaise`, each member's `paidPaise` / `sharePaise` / `balancePaise`, and the list of `payments`:

```json
{
  "totalPaise": 120000,
  "memberCount": 3,
  "sharePaise": 40000,
  "balances": [
    { "name": "Aman", "paidPaise": 90000, "sharePaise": 40000, "balancePaise": 50000 },
    { "name": "Riya", "paidPaise": 30000, "sharePaise": 40000, "balancePaise": -10000 },
    { "name": "Karan", "paidPaise": 0, "sharePaise": 40000, "balancePaise": -40000 }
  ],
  "payments": [
    { "from": "Karan", "to": "Aman", "amountPaise": 40000 },
    { "from": "Riya", "to": "Aman", "amountPaise": 10000 }
  ]
}
```

In words: **Karan pays Aman ₹400** and **Riya pays Aman ₹100**. The client shows payments from this endpoint once it loads and keeps a client-side calculation only as an instant fallback for the summary strip. It includes loading, error and retry states so a failed settlement request never blocks the rest of the group page.

## Project structure

```text
client/                       React app (Vite)
  index.html                  first-paint theme + palette script
  .env.example                VITE_API_URL template (no secrets)
  src/App.jsx                 routes + protected route wrapper
  src/pages/
    AuthPage.jsx              login and register screens
    GroupsPage.jsx            overview: stats, search, filters, group list
    GroupPage.jsx             group header, summary, expenses, settle up
  src/components/             AppHeader, ExpenseDrawer, QuickAdd, ExpenseForm,
                              ExpenseList, SettleUp, SummaryCard, MemberChips,
                              NewGroupModal, GroupMenu, GroupRow, OverviewStats,
                              PalettePicker, ThemeToggle, PondRipples, ...
  src/lib/
    api.js                    fetch wrapper (Bearer token, 401 handling)
    auth.jsx                  session context (login, register, logout, /me)
    session.js                token + user persistence
    adapters.js               API shape <-> UI shape
    balance.js                client-side balances (instant summary / fallback)
    overview.js               cross-group balances for the overview
    money.js                  paise parsing, formatting, even split
    palettes.js               Forest / Teal / Cobalt definitions
    prefs.jsx, storage.js     theme + palette persistence
    text.js, paid.js          name/title casing, device-local paid marks
  src/styles/
    palettes.css              three source colours per palette + derived tokens
    base.css, auth.css, app.css
  test/                       node:test unit tests

server/                       Express API
  index.js                    loads env, connects to MongoDB, listens
  app.js                      Helmet, CORS, JSON, routes, error handler
  db.js                       Mongoose connection
  middleware/
    auth.js                   requireAuth (Bearer JWT -> req.user)
    rateLimit.js              register/login limiters
  models/
    User.js                   unique email, bcrypt pre-save hook, hash hidden
    Group.js                  name, owner, members (2-6)
    Expense.js                group, description, amountPaise, paidBy, sharedBy, date
  routes/
    auth.js                   POST /register, POST /login, GET /me
    groups.js                 list/create/delete groups, add member, settlements
    groupExpenses.js          list/create/update/delete expenses
  lib/                        money.js, settlements.js, groupHelpers.js,
                              passwordRules.js, text.js
  seed.js                     wipes and reloads demo data (guarded by ALLOW_DB_WIPE)
  test/                       node:test unit tests (incl. settlements.test.js)
  .env.example                env template (no secrets)

docs/screenshots/             README screenshots
.github/workflows/ci.yml      GitHub Actions: server + client tests and build
```

## Run it locally

Requirements: **Node.js 20+** (CI uses Node 22), npm, and a MongoDB database (Atlas or local).

1. Create `server/.env` from `server/.env.example` and fill in `MONGO_URI` and a real `JWT_SECRET`:

   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/spliteasy?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   JWT_SECRET=replace_with_a_long_random_string
   JWT_EXPIRES_IN=2h
   ```

2. Start the API:

   ```powershell
   cd server
   npm install
   npm run dev        # nodemon; or: npm start
   # http://localhost:5000/api/health
   ```

3. In a second terminal, start the client:

   ```powershell
   cd client
   npm install
   npm run dev
   # http://localhost:5173
   ```

Vite proxies `/api` to `http://localhost:5000` in development. For a non-proxied setup, copy `client/.env.example` to `client/.env` and set `VITE_API_URL` (for example `http://localhost:5000`). `server/.env.example` and `client/.env.example` are templates only — never commit the real `.env` files.

### Optional: seed demo data

`server/seed.js` **deletes every user, group, and expense** in the target database before loading the demo user and the Goa Trip example. It refuses to run unless `ALLOW_DB_WIPE=1` is set (and never in production):

```powershell
cd server
$env:ALLOW_DB_WIPE="1"; npm run seed
```

Only run this against a throwaway development database — never against the shared/live database.

## API

Base URL: `http://localhost:5000` locally, `https://spliteasy-api-ljoy.onrender.com` in production.

All routes except `/api/health`, `/api/auth/register`, and `/api/auth/login` require:

```http
Authorization: Bearer <token>
```

| Method | Path | Body | Success |
| ------ | ---- | ---- | ------- |
| GET | `/api/health` | – | `200 { "ok": true, "db": "up" }` |
| POST | `/api/auth/register` | `{ "name", "email", "password" }` | `201 { "message" }` (no token; log in next) |
| POST | `/api/auth/login` | `{ "email", "password" }` | `200 { "token", "user" }` |
| GET | `/api/auth/me` | – | `200 { "user" }` |
| GET | `/api/groups` | – | `200` — my groups with `expenseCount` and `totalPaise` |
| POST | `/api/groups` | `{ "name", "members": ["Aman", "Riya"] }` | `201` group |
| POST | `/api/groups/:id/members` | `{ "name" }` | `200` updated group |
| DELETE | `/api/groups/:id` | – | `200 { "ok": true, "deletedExpenses" }` |
| GET | `/api/groups/:id/settlements` | – | `200` — `totalPaise`, `memberCount`, `sharePaise`, `balances`, `payments` (see [Settle up](#settle-up)) |
| GET | `/api/groups/:id/expenses` | – | `200` expenses, newest first |
| POST | `/api/groups/:id/expenses` | `{ "description", "amountPaise", "paidBy", "sharedBy"?, "date"? }` | `201` expense |
| PUT | `/api/groups/:id/expenses/:expenseId` | any of the fields | `200` expense |
| DELETE | `/api/groups/:id/expenses/:expenseId` | – | `200` deleted expense |

Rules and responses:

- Missing, expired, or invalid token → **401** `{ "error": "..." }`.
- Bad input → **400** `{ "error": "A clear message" }` (validation covers names, duplicate members, 2–6 member limits, description, amount, payer/sharedBy membership, dates, malformed JSON).
- Missing group or expense, or one owned by another user → **404** `{ "error": "Group not found." }` / `{ "error": "Expense not found." }`.
- `GET /api/groups/:id/settlements` is owner-scoped like every other group route: missing group or another user's group → **404**; no token → **401**. Payments use integer paise and ignore leftovers under 1 paisa.
- `password` must be at least 8 characters with lowercase, uppercase, and a number, and at most 72 bytes.
- `sharedBy` is optional; omitted or empty means everyone in the group.
- Requests may send `amountPaise` (canonical) or legacy `amount` in rupees; responses always include integer `amountPaise`.

## Tests and CI

```powershell
cd server; npm test        # server unit tests, including settlements.test.js
cd client; npm test        # client unit tests
cd client; npm run build   # production build
```

`server/test/settlements.test.js` covers the four required cases (Karan/Riya/Aman, four-person three-payment case, everyone paid the same, no expenses), plus rounding, sub-paisa leftovers, legacy amounts and per-expense `sharedBy`. It also asserts the key invariant: applying every payment brings every member's balance to exactly zero.

CI is defined in `.github/workflows/ci.yml` and runs on every push to `main` and every pull request:

- **server job:** Node 22, `npm ci`, `npm test`
- **client job:** Node 22, `npm ci`, `npm test`, `npm run build`

Check the latest run at https://github.com/Aakanksha-m12/spliteasy-Aakanksha/actions (or the **Actions** tab on GitHub).

## Deploy

**API on Render**

- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL=https://spliteasy-aakanksha.vercel.app` (exact origin, no trailing slash), `PORT` (set by Render)
- MongoDB Atlas Network Access allows `0.0.0.0/0` so Render can connect.
- Render's free plan sleeps when idle; the first request after a break can take up to a minute.

**Client on Vercel**

- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment: `VITE_API_URL=https://spliteasy-api-ljoy.onrender.com`
- `VITE_API_URL` is read at build time — redeploy after changing it.

Never commit `.env` — it is git-ignored. Only `.env.example` is tracked.

## Screenshots

| Overview | Group and settle up |
| --- | --- |
| ![Overview](docs/screenshots/overview.png) | ![Group and settle up](docs/screenshots/group-settle-up.png) |

| Phone layout | Dark theme |
| --- | --- |
| ![Phone layout](docs/screenshots/mobile.png) | ![Dark theme](docs/screenshots/dark.png) |

## Notes

- Balances and totals are always derived from the expense list, never stored.
- Mark-paid marks are stored on this device in `localStorage` (`spliteasy.paid.v1.<groupId>`); they are not server-side payments.
- Theme and palette preferences are stored locally in `spliteasy.prefs.v1`.
- The client's `balance.js` calculation stays as an instant fallback while the server settlement request is loading or if it fails.
- Tested in current Chromium browsers.
