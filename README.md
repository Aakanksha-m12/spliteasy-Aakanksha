# SplitEasy

A shared-expense page that does the awkward maths for you. Add what was spent, who paid, and who shared it — SplitEasy keeps the total, each person's share, and who owes what up to date.

Built for the CodGen Week 1 task (MERN track, frontend only). All data lives in the browser for now; the backend arrives in Week 2.

**Live:** https://spliteasy-aakanksha.vercel.app/  
**Repo:** https://github.com/Aakanksha-m12/spliteasy-Aakanksha

## The brief's example

Aman spends ₹900, Riya spends ₹300, Karan spends ₹0:

| Person | Paid | Share | Balance |
| ------ | ---- | ----- | ------- |
| Aman   | ₹900 | ₹400  | +₹500 (gets back) |
| Riya   | ₹300 | ₹400  | −₹100 (owes) |
| Karan  | ₹0   | ₹400  | −₹400 (owes) |

The app ships with this data as its starting point, so the numbers can be checked immediately.

## Features

- Group of 2–6 people: add and remove people, with friendly guards (no duplicate names, can't remove someone who is part of an expense, can't drop below two).
- Add expenses with a description, amount, and payer.
- Per-expense participants — tap a name to leave someone out (this is the stretch goal and sets up Week 3).
- Delete an expense with a 6-second Undo.
- Live total, per-person share, and `paid − share` balances.
- Settle-up suggestions using the fewest payments.
- Receipt-inspired design: a torn paper tab, dotted leaders, a total stub, butter settle slips, and a warm dark mode.
- Four colour palettes (Trip / Hostel / Flat / Party), each with a light and dark version.
- Everything persists in `localStorage`, so a reload keeps your group.
- Responsive down to small phones, with keyboard focus states and reduced-motion support.

## Run it

```bash
npm install
npm run dev
```

Open the printed localhost URL.

```bash
npm run build     # production build in dist/
npm run preview   # serve the production build locally
```

## How the money maths works

Amounts are stored as integer paise, never floats. Totals and balances are always derived from the expense list:

```
paid[person]  += expense.amount                  (if they paid)
share[person] += expense.amount / participants   (to the paisa, remainder spread one paisa at a time)
balance        = paid − share
```

A positive balance means the person gets money back; a negative balance means they owe money. Because the remainder is distributed, the shares always add up to the exact expense amount.

## Structure

```
src/
  App.jsx                 state, persistence, actions, layout
  components/
    GroupBar.jsx          people chips + add/remove
    ExpenseForm.jsx       description, amount, payer, participants
    SummaryCard.jsx       totals docket: total spent + equal share
    Receipt.jsx           the torn paper tab, header, subtotal, barcode
    ExpenseList.jsx       receipt lines with delete
    Balances.jsx          paid − share per person
    SettleUp.jsx          fewest-payments suggestion slips
    Footer.jsx            palette switcher
    Toast.jsx             messages + undo
    Avatar.jsx, Icons.jsx
  lib/
    money.js              paise parsing, formatting, even split
    balance.js            balances, uniform-split check, settlements
    storage.js            validation + localStorage
  styles.css              design tokens, palettes, layout
```

## Notes

- Frontend only for Week 1 — no API calls. `src/lib/storage.js` is the single place to swap in a backend later.
- The theme is applied before React boots, so there is no flash of the wrong colour scheme.
- Tested in current Chromium-based browsers. `color-mix()`, CSS masks and `:focus-visible` are used for the visual polish.
