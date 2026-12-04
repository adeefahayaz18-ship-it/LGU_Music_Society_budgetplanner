# LGU Music Society Activity Planner

**Assignment 3 | Web Technologies, BSCS Semester 5**  
**Student:** Adeefah Ayaz | **Roll:** FA-24-BSCS-158 | **Section:** I  
**Topic:** LGU Music Society, continued from Assignment 2

## Files and how to run

Open `index.html` in a current browser. No server or package installation is
required; the form is a client-side demonstration and does not transmit data.

| File | Purpose |
|---|---|
| `index.html` | Home page, inline welcome action, embedded activity summary |
| `planner.html` | Searchable music activity catalogue, plan and budget check |
| `registration.html` | Membership request form |
| `data.js` | Shared activity records for the Home and Planner pages |
| `planner.js` | Catalogue, plan, quotation and budget behaviour |
| `registration.js` | Form validation and confirmation summary |
| `style.css` | Shared responsive styling |
| `loop-practice.js` | Separate `do...while` loop demonstration |
| `DESIGN_NOTE.md`, `DOM_TREE.md` | Design decisions, pseudocode and DOM tree |
| `TESTING.md`, `DEVLOG.md` | Test checklist and development/assistance record |
| `assets/` | LGU logo and Music Society studio illustration |

## Assignment explanation

**JavaScript and the DOM (Document Object Model).** JavaScript makes a web page respond to people. The browser represents the page as a tree of objects called the DOM. A script can find an element by its id, read an input's value, create elements, change text, and listen for clicks, typing, form submission, or reset. This project uses DOM methods to build activity cards and plan rows, update the quotation, filter records, show validation errors, and render a request summary. User-provided text is written with `textContent`, rather than being parsed as HTML.

**Variables, arrays, objects and functions.** The shared `societyActivities` array in `data.js` contains ten activity objects in three categories. Each object groups id, name, category, price, capacity, date, slot, and description. Functions divide work into named steps. For example, `getMaxQuantity(record)` receives an object and returns the smaller of its remaining capacity and the roll-number limit. `calculateQuotation(planItems)` receives the plan and returns subtotal, discount, service charge, and total. Values needed for one calculation are local variables declared with `const` or `let`; shared plan and rule constants are declared once.

**The assignment's pricing rules.** Adeefah's roll number ends in 8, so R = 8. Three or more distinct activities earn a 13% discount. A non-empty plan has one PKR 260 service charge. Each activity is limited to the smaller of its remaining capacity or ten seats. The quotation multiplies each activity's unit price by its requested seats, totals those costs, applies the discount when eligible, adds the service charge, and displays the result in Pakistani rupees. The optional time-slot rule prevents two different activities with the same date and time from being selected together.

**Loops and decisions.** `planner.js` uses `for` loops to total line costs and fill category options, and a `while` loop to find an existing plan row. `loop-practice.js` demonstrates `do...while`; it checks for an empty array before entering the loop because that loop executes its body once before checking its condition. `if...else` decisions handle discount eligibility, seat limits, clashes, budgets, and valid or invalid form input.

**Three JavaScript placements.** The Home page's welcome button uses an inline `onclick` handler as an assignment example. An embedded `<script>` on `index.html` calculates a summary from the shared data. External files, `planner.js` and `registration.js`, hold the main interactions so the code is easier to organize and maintain. `data.js` loads before the embedded summary or planner code that reads it.

**Form validation and usability.** The membership form checks a non-blank name, email format, whole-number age, non-past date, selected membership plan, rehearsal time, at least one music interest, and comment length. Errors are displayed beside their controls, and invalid submissions do not show a success summary. The interface also labels inputs, gives images descriptive alternative text, announces status messages, and adjusts its layout for narrow screens. The form is a demonstration only; no personal information is sent to a server.

## Test instructions

See `TESTING.md` for the expected cases and the recorded results. Run the
standalone loop example with `node loop-practice.js` if Node.js is installed.

## Assistance declaration

AI assistance was used to adapt the assignment structure, generate and revise
code, and prepare documentation. The activity topic and student details were
based on Adeefah's Assignment 2 material. Review the project and be ready to
explain each feature before submitting; the testing record distinguishes
checks actually run from checks still pending.
