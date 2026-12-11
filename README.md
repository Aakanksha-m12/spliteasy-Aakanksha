# SplitEasy

A shared-expense app that does the awkward maths for you. Add what was spent, who paid, and who shared it. SplitEasy keeps the total, each person's share, and who owes what up to date.

Built for the CodGen MERN track. Week 1 was the frontend; Week 2 adds an Express API and MongoDB, so data survives a refresh and lives on the server.

**Live:** https://spliteasy-aakanksha.vercel.app/
**Repo:** https://github.com/Aakanksha-m12/spliteasy-Aakanksha

## Stack

- React 19 + Vite (JavaScript, no UI library)
- Express 5 + Mongoose 9
- MongoDB Atlas
- Plain CSS with design tokens

## Features

- Group of 2 to 6 people, with duplicate-name guards.
- Add expenses with description, amount, payer, and participants.
- Per-expense participants: tap a name to leave someone out of a split.
- Delete an expense with a 6-second Undo.
- Live total, per-person share, and `paid - share` balances.
- Settle-up suggestions using the fewest payments.
- Deleting a person also deletes the expenses they paid.
- Receipt-inspired UI: torn paper edge, dotted leaders, totals docket, barcode, butter settle slips, light and dark mode, four palettes.

## The brief's example

| Person | Paid | Share | Balance |
| ------ | ---- | ----- | ------- |
| Aman   | ₹900 | ₹400  | +₹500 (gets back) |
| Riya   | ₹300 | ₹400  | −₹100 (owes) |
| Karan  | ₹0   | ₹400  | −₹400 (owes) |

Run `npm run seed` in `server/` to load exactly this data.

## Project structure

    client/                 React app
      src/App.jsx           state, API calls, layout
      src/components/       GroupBar, ExpenseForm, Receipt, ExpenseList,
                            SummaryCard, Balances, SettleUp, Toast, Footer
      src/lib/api.js        fetch wrapper for the seven routes
      src/lib/adapters.js   API shape <-> UI shape (rupees/paise, names/ids)
      src/lib/balance.js    balances, uniform split check, settlements
      src/lib/money.js      paise parsing, formatting, even split
      src/lib/storage.js    preferences only (theme, palette, group name)
      src/styles.css        design tokens, palettes, layout

    server/                 Express API
      index.js              loads env, connects, listens
      app.js                cors, json, routes, error handler
      db.js                 mongoose connection
      models/Person.js
      models/Expense.js
      routes/people.js
      routes/expenses.js
      seed.js               resets and loads the example data
      .env.example          template (no secrets)

## Run it locally

Requirements: Node 20+, a free MongoDB Atlas cluster.

1. Create the cluster and a database user, then allow network access.
2. Copy `server/.env.example` to `server/.env` and fill in `MONGO_URI`.
3. Install and start the API:

        cd server
        npm install
        npm run seed     # optional: loads Aman / Riya / Karan
        npm run dev      # http://localhost:5000

4. In a second terminal, start the client:

        cd client
        npm install
        npm run dev      # http://localhost:5173

The Vite dev server proxies `/api` to port 5000, so no CORS setup is needed locally.

## API

| Method | Path | Body | Success |
| ------ | ---- | ---- | ------- |
| GET | `/api/people` | – | 200 |
| POST | `/api/people` | `{ "name": "Aman" }` | 201 |
| DELETE | `/api/people/:id` | – | 200 |
| GET | `/api/expenses` | – | 200, newest first |
| POST | `/api/expenses` | `{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }` | 201 |
| PUT | `/api/expenses/:id` | any of the fields | 200 |
| DELETE | `/api/expenses/:id` | – | 200 |

Bad input returns **400** with `{ "error": "A clear message" }`. An id that does not exist returns **404**.

Validation covers: missing or duplicate names, missing description, an amount that is not a number or not above 0, unknown payer, unknown participants, invalid dates, and malformed JSON.

`sharedBy` is optional. If omitted, the expense is shared by everyone, matching the brief's example body.

## How money is stored

The API stores `amount` in rupees as a number, matching the brief. The client converts to integer paise (`amount * 100`) before doing any maths, so totals and splits never suffer float rounding. Shares are computed to the paisa, with the remainder distributed one paisa at a time.

## Deploy

API on Render:

- Root Directory: `server`
- Build: `npm install`
- Start: `node index.js`
- Env: `MONGO_URI`, `CLIENT_ORIGIN=https://spliteasy-aakanksha.vercel.app`

Client on Vercel:

- Root Directory: `client`
- Env: `VITE_API_URL=https://your-api.onrender.com`

Never commit `.env`. It is ignored; only `.env.example` is tracked.

## Notes

- `src/lib/storage.js` keeps only preferences (theme, palette, group name). People and expenses come from the API.
- Totals and balances are always derived from the expense list, never stored.
- Tested in current Chromium browsers.
