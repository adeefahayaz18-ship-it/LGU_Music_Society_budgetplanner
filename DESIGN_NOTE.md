# Design Note: LGU Music Society Activity Planner

**Student:** Adeefah Ayaz, FA-24-BSCS-158, Section I  
**Topic:** LGU Music Society, continued from Assignment 2  
**Roll digit:** R = 8

## Page structure

```text
index.html
  Music Society introduction and studio artwork
  Welcome action (inline JavaScript)
  How-to-use steps and activity summary (embedded JavaScript + data.js)

planner.html
  Search and category filter
  Activity cards and editable participant plan
  Quotation and budget check

registration.html
  Validated membership request form (registration.js)
  Confirmation summary, shown only after a valid submission
```

All pages share `style.css`, the same navigation and footer, and `data.js`
provides one catalogue to the Home summary and Activity Planner.

## Catalogue record

The shared array has ten unique records in three Music Society categories:
Workshop, Jam Session and Performance.

```js
{
  id: "W101",
  name: "Vocal Foundations Workshop",
  category: "Workshop",
  price: 650,
  capacity: 30,
  date: "2026-12-14",
  slot: "Morning",
  description: "Practise breathing, pitch control and confident stage presence."
}
```

The plan stores the selected record's id, name, price, quantity, date and
time slot. Quantity means the number of participant seats requested.

## Assignment rules for R = 8

* Group discount: `5 + R = 13%` when at least three distinct activities are
  selected.
* Service charge: `100 + 20 x R = PKR 260`, once when the plan is not empty.
* Per-activity quantity limit: `min(remaining capacity, 2 + R)`, therefore
  no more than 10 participants and never more than the remaining capacity.
* Additional rule: two different activities cannot be in the plan if they
  share the same date and time slot.

## Pseudocode

```text
addToPlan(id, requestedSeats)
  find record; parse requestedSeats as a positive whole number
  limit <- min(record.capacity, 10)
  find an existing plan row with the same id using while
  if fully booked: show an error
  else if the row already exists: add seats to that row, capped at limit
  else if another row has the same date and slot: reject with a clash message
  else add one row, capped at limit
  redraw catalogue, plan, quotation and any entered budget result

calculateQuotation(plan)
  subtotal <- sum of each price multiplied by its quantity
  distinct <- number of plan rows
  discount <- round(subtotal x 13 / 100, 2), if distinct >= 3; otherwise 0
  service <- 260 if distinct > 0; otherwise 0
  total <- subtotal - discount + service
  return subtotal, discount, service, total and distinct
```

## Hand calculation

W101 Vocal Foundations Workshop x 2 = PKR 1,300; J201 Thursday Open Jam
Session x 1 = PKR 300; P303 Live Sound and Stagecraft Clinic x 3 = PKR 2,100.
Subtotal = PKR 3,700. Discount = 3,700 x 13% = PKR 481. Service charge =
PKR 260. Expected total = **PKR 3,479.00**.

## Additional rule rationale

W101 and P301 are both scheduled for 14 December in the morning. A member
cannot attend both at once, so adding the second one is rejected and the
message identifies the conflict. Adding more seats to an activity already
in the plan remains allowed, because it is not a second booking at the same
time.
