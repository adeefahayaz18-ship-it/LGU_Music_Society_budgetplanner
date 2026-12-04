# Testing Record

**Project:** LGU Music Society Activity Planner  
**Rules:** R = 8; 13% off for at least 3 distinct activities; PKR 260 service
charge for a non-empty plan; quantity limit is `min(capacity, 10)`.

Run these checks in a browser by opening `index.html`. The form is local-only,
so no submitted data is sent anywhere. Functional checks below were run in
the integrated Chromium browser against the local files on 3 December 2026.

## Functional test cases

| # | Test and action | Expected result | Actual result |
|---|---|---|---|
| 1 | Open Home page | Summary shows 10 activities, 9 with seats, lowest PKR 300.00 and highest PKR 1,200.00. | Pass: all four figures matched. |
| 2 | Planner: search `  VoCaL ` and select Workshop | Only Vocal Foundations Workshop is shown; the plan is unchanged. | Pass: 1 of 10 shown; existing three plan rows remained. |
| 3 | Planner: add W101 x 2, J201 x 1 and P303 x 3 | Three rows; subtotal PKR 3,700.00, discount PKR 481.00, service PKR 260.00, total PKR 3,479.00. | Pass: all values and three rows matched. |
| 4 | From an empty plan, try P301 after W101 | The second item is rejected with a same-date/time clash message; one row remains. | Pass: one row remained; message named both conflicting activities and their time. |
| 5 | Add W104 with 6 participants, then change its row to 11 | The quantity is capped at its capacity of 5. | Pass: both attempts left the plan quantity at 5 and showed the cap message. |
| 6 | Check a budget of 3479 with the three-item plan from test 3 | The page says the plan is exactly on budget. | Pass: “Exactly on budget” and PKR 3,479.00 shown. |
| 7 | Budget values blank, `-1`, `abc`, `0` | Blank, negative and non-numeric are rejected; zero is accepted as a budget value. | Pass: each message matched; zero with an empty plan was exact. |
| 8 | Submit the membership form empty | Field-level errors appear and no confirmation summary is shown. | Pass: 7 validation errors; confirmation remained hidden. |
| 9 | Submit valid details; include `<b>music</b>` in comments | A summary appears; comment text is shown literally, not interpreted as markup. | Pass: summary visible, literal text retained, no `<b>` element created; Reset hid it and reset the counter. |
| 10 | Run `node loop-practice.js` | The sample subtotal and empty-array case both report PASS. | Pass: sample 5200.00 and empty plan 0.00 both passed. |
| 11 | Add W101 x 2, then add W101 x 3 again | One plan row remains with 5 seats and line cost PKR 3,250.00. | Pass: one row, 5 seats and PKR 3,250.00. |

## Manual quotation check

For test 3: W101 x 2 = PKR 1,300; J201 x 1 = PKR 300; P303 x 3 = PKR 2,100.
Subtotal = PKR 3,700. Discount = 3,700 x 13% = PKR 481. Service charge =
PKR 260. Total = **PKR 3,479.00**.

## Validation and responsive checks

| Check | Result |
|---|---|
| HTML validation (`html-validate`) | Pass: all three pages returned zero errors and zero warnings. Ran the validator temporarily with `npx`; no project dependency was added. |
| Narrow-screen check (375 px) | Pass: at 375 x 812, document width matched its 360 px client width; no horizontal overflow. |
| Browser console errors | Pass: no uncaught JavaScript or console errors while opening all three pages and exercising the tested interactions. |
