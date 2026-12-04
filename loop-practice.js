// loop-practice.js
// A separate console test for the do...while loop. It is NOT loaded by any page.
// Run it on its own:
//   node loop-practice.js
// or paste it into the browser console (F12 > Console).

// A small sample plan: the same shape as the selected items in planner.js.
const samplePlan = [
  { id: "W101", name: "Vocal Foundations Workshop", price: 650, quantity: 2 },
  { id: "J201", name: "Thursday Open Jam Session", price: 300, quantity: 1 },
  { id: "P302", name: "Annual Music Night (Performer)", price: 1200, quantity: 3 }
];

// Adds up price x quantity for every item with a do...while loop.
function subtotalWithDoWhile(items) {
  // Guard: a do...while loop always runs its body ONCE before it checks the
  // condition. With an empty array, items[0] would be undefined, and reading
  // undefined.price would throw a TypeError. So an empty array is handled here,
  // before the loop starts.
  if (items.length === 0) {
    console.log("  The array is empty, so the loop is skipped and the subtotal is 0.");
    return 0;
  }

  let index = 0;
  let subtotal = 0;
  do {
    const item = items[index];
    const lineCost = item.price * item.quantity;
    subtotal = subtotal + lineCost;
    console.log("  Pass " + (index + 1) + ": " + item.id + " " + item.price + " x " + item.quantity +
      " = " + lineCost + "  (running subtotal " + subtotal + ")");
    index++;
  } while (index < items.length);

  return subtotal;
}

console.log("Test 1: non-empty sample plan (" + samplePlan.length + " items)");
const sampleResult = subtotalWithDoWhile(samplePlan);
console.log("  Result: " + sampleResult.toFixed(2) + "  Expected: 5200.00  " +
  (sampleResult === 5200 ? "PASS" : "FAIL"));

console.log("Test 2: empty plan");
const emptyResult = subtotalWithDoWhile([]);
console.log("  Result: " + emptyResult.toFixed(2) + "  Expected: 0.00  " +
  (emptyResult === 0 ? "PASS" : "FAIL"));

console.log("Test 3: what happens WITHOUT the guard");
try {
  let index = 0;
  const empty = [];
  do {
    console.log("  Reading price of item 0: " + empty[index].price);
    index++;
  } while (index < empty.length);
} catch (error) {
  console.log("  The body ran once and failed: " + error.message);
}
