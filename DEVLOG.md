# Development Log

**Project:** LGU Music Society Activity Planner, Assignment 3  
**Student:** Adeefah Ayaz, FA-24-BSCS-158, Section I

| Stage | Work |
|---|---|
| Brief and design | Reviewed the assignment requirements and the Music Society website from Assignment 2. Identified R = 8 and recorded page layout, activity data shape, pricing rules and the time-slot clash rule in `DESIGN_NOTE.md`. |
| Shared data and Home | Added ten Music Society activities across Workshop, Jam Session and Performance. The Home page uses the shared data for its availability and price summary. |
| Activity Planner | Added generated activity cards, combined name/category filtering, duplicate-aware plan editing, capacity-aware quantity limits, same-slot clash prevention, quotation and budget comparison. |
| Membership request | Adapted the form to Music Society plans and interests. JavaScript validates fields, displays errors beside controls, updates the comments counter and builds a confirmation summary only for valid entries. |
| Documentation | Added the design note, quotation DOM tree, test checklist, assignment explanation and assistance declaration. |
| Verification | Ran the functional cases in `TESTING.md` in the integrated Chromium browser, checked all local images, ran JavaScript syntax checks and the loop example, and validated the three pages with `html-validate` (zero errors/warnings). The validator was run temporarily with `npx`; no project dependency was added. |

## Test-plan correction

The first three-item quotation example paired W101 and P301, which share a
date and morning slot. The browser correctly rejected the second activity.
The hand calculation and quotation test now use P303, a non-conflicting
performance clinic, so the discount calculation can be demonstrated without
violating the additional clash rule.

The HTML validator also identified redundant `for` attributes on labels that
already contain their controls and repeated checkbox names. The labels now
use their wrapping association, each checkbox has a distinct name, and the
script collects checked boxes from the music-interest group. Validation and
the valid/invalid form checks passed again after those changes.

## Design decision: time-slot clash

The planner rejects a new activity when its date and time slot match an
activity already selected. This avoids planning two simultaneous rehearsals
or performances. The selected item's id is excluded from the clash search,
so adding seats to that same activity updates its existing row instead.

## Assistance declaration

AI assistance was used to adapt the assignment structure, generate and revise
code, and prepare documentation. The Music Society topic, student details,
rules and activity content were grounded in Adeefah's Assignment 2 material
and the Assignment 3 brief. The student should review the code, rerun the
checks in `TESTING.md`, and be prepared to explain the implementation before
submission.
