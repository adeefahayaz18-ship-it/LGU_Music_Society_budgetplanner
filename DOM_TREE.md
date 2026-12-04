# DOM Tree: Quotation section

The tree below shows the Quotation section after adding W101 x 2, J201 x 1
and P303 x 3. Whitespace-only text nodes are omitted for readability.

```text
section#quotation.panel
|
+-- h2#quote-heading
|     +-- "Quotation"
|
+-- dl.quote-list
|     +-- div.quote-row
|     |     +-- dt
|     |     |     +-- "Distinct activities"
|     |     +-- dd#quote-count
|     |           +-- "3"
|     +-- div.quote-row
|     |     +-- dt
|     |     |     +-- "Subtotal"
|     |     +-- dd#quote-subtotal
|     |           +-- "PKR 3700.00"
|     +-- div.quote-row
|     |     +-- dt#quote-discount-label
|     |     |     +-- "Discount (13%)"
|     |     +-- dd#quote-discount.discount-on
|     |           +-- "- PKR 481.00"
|     +-- div.quote-row
|     |     +-- dt
|     |     |     +-- "Service charge"
|     |     +-- dd#quote-service
|     |           +-- "PKR 260.00"
|     +-- div.quote-row.quote-total
|           +-- dt
|           |     +-- "Final total"
|           +-- dd#quote-total
|                 +-- "PKR 3479.00"
|
+-- p#quote-note.hint
      +-- "Group discount applied: your plan has 3 different activities."
```

`h2`, `dl` and `p` are direct children of the section and are siblings.
Within each `div.quote-row`, `dt` and `dd` are siblings. The text inside the
`dd` elements is replaced by `renderQuotation()` using `textContent`; the
elements themselves remain in the DOM. `renderPlan()` creates each plan row
using `createElement()` and `appendChild()`.
