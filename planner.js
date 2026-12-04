// planner.js
// External JavaScript for the LGU Music Society Activity Planner.
// data.js must be loaded first, because this file reads the societyActivities array.

// ---------- Business rules (roll number FA-24-BSCS-158, so R = 8) ----------
const ROLL_DIGIT = 8;
const DISCOUNT_PERCENT = 5 + ROLL_DIGIT;        // 13 percent
const DISCOUNT_MIN_ITEMS = 3;                   // discount needs at least 3 distinct items
const SERVICE_CHARGE = 100 + 20 * ROLL_DIGIT;   // PKR 260 once for a non-empty plan
const QUANTITY_CAP = 2 + ROLL_DIGIT;            // 10 seats, or fewer if capacity is lower

// ---------- Page state ----------
// The selected items. Each item is an object:
// { id: "W101", name: "...", price: 650, quantity: 2, date: "2026-12-14", slot: "Morning" }
const plan = [];
let messageTimer = null;

// ---------- Elements ----------
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const showAllButton = document.getElementById("show-all-btn");
const catalogueList = document.getElementById("catalogue-list");
const catalogueStatus = document.querySelector("#catalogue-status");
const planBody = document.getElementById("plan-body");
const planTable = document.querySelector("#plan-section .table-wrap");
const planEmpty = document.getElementById("plan-empty");
const planMessage = document.getElementById("plan-message");
const clearPlanButton = document.getElementById("clear-plan-btn");
const budgetInput = document.getElementById("budget-input");
const budgetButton = document.getElementById("budget-btn");
const budgetResult = document.getElementById("budget-result");

// ---------- Small helper functions ----------

// Returns an amount as text with two decimal places, for example "PKR 1200.00".
// The amount itself stays a number until this moment.
function formatMoney(amount) {
  return "PKR " + amount.toFixed(2);
}

// Rounds an amount to two decimal places with Math.round, for example 225.5000001 -> 225.5.
function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

// Turns "2026-12-14" into a readable date such as "Mon 14 Dec 2026".
// The parts are passed to the Date constructor so the date is read in local time.
function formatDate(isoText) {
  const parts = isoText.split("-");
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

// Returns the largest number of seats one plan may hold for this record:
// the smaller of the seats left and the roll-number cap.
function getMaxQuantity(record) {
  return Math.min(record.capacity, QUANTITY_CAP);
}

// Returns the catalogue record with this id (or undefined).
function getRecordById(id) {
  return societyActivities.find(function (record) {
    return record.id === id;
  });
}

// Returns a list of the distinct categories, in the order they first appear.
function getCategories(records) {
  const categories = [];
  for (let i = 0; i < records.length; i++) {
    if (!categories.includes(records[i].category)) {
      categories.push(records[i].category);
    }
  }
  return categories;
}

// Returns only the records whose name contains the search text and whose
// category matches. Spaces at either end and letter case are ignored.
function filterActivities(records, searchText, category) {
  const cleanSearch = searchText.trim().toLowerCase();
  return records.filter(function (record) {
    const nameMatches = record.name.toLowerCase().includes(cleanSearch);
    const categoryMatches = category === "all" || record.category === category;
    return nameMatches && categoryMatches;
  });
}

// ---------- Plan logic ----------

// Searches the selected items for an id with a while loop.
// Returns the position of the item, or -1 when the id is not in the plan.
function findPlanIndex(planItems, id) {
  let index = 0;
  while (index < planItems.length) {
    if (planItems[index].id === id) {
      return index;
    }
    index++;
  }
  return -1;
}

// Additional business rule: returns the plan item that is held on the same
// date and in the same slot as this record, or undefined when there is no clash.
function findClash(planItems, record) {
  return planItems.find(function (item) {
    return item.id !== record.id && item.date === record.date && item.slot === record.slot;
  });
}

// Converts the text from a seats box to a whole number.
// Throws an error when the text is not a whole number of 1 or more.
function parseQuantity(quantityText) {
  const trimmed = String(quantityText).trim();
  const quantity = Number(trimmed);
  if (trimmed === "" || !Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Seats must be a whole number of 1 or more.");
  }
  return quantity;
}

// Returns price x quantity. Throws an error if either value is not a usable number,
// so a bad value can never turn the quotation into NaN.
function calculateLineCost(price, quantity) {
  if (typeof price !== "number" || typeof quantity !== "number" ||
      !Number.isFinite(price) || !Number.isFinite(quantity) || price < 0 || quantity < 0) {
    throw new Error("Cannot calculate a cost from price \"" + price + "\" and seats \"" + quantity + "\".");
  }
  return price * quantity;
}

// Calculates the quotation in the required order:
// subtotal -> discount -> service charge -> final total.
function calculateQuotation(planItems) {
  let subtotal = 0;
  for (let i = 0; i < planItems.length; i++) {
    subtotal = subtotal + calculateLineCost(planItems[i].price, planItems[i].quantity);
  }

  const distinctItems = planItems.length;
  const discountApplies = distinctItems >= DISCOUNT_MIN_ITEMS;

  let discount = 0;
  if (discountApplies) {
    discount = roundMoney(subtotal * DISCOUNT_PERCENT / 100);
  }

  let serviceCharge = 0;
  if (distinctItems > 0) {
    serviceCharge = SERVICE_CHARGE;
  }

  const total = roundMoney(subtotal - discount + serviceCharge);

  return {
    distinctItems: distinctItems,
    subtotal: subtotal,
    discount: discount,
    discountApplies: discountApplies,
    serviceCharge: serviceCharge,
    total: total
  };
}

// Shows a short message about the last action. It hides itself after 7 seconds.
function showPlanMessage(text, type) {
  planMessage.textContent = text;
  planMessage.classList.remove("message-info", "message-warning", "message-error");
  planMessage.classList.add("message-" + type);
  clearTimeout(messageTimer);
  messageTimer = setTimeout(function () {
    planMessage.textContent = "";
  }, 7000);
}

// Adds seats of one activity to the plan. If the activity is already in the plan,
// its quantity is increased instead of adding a second row.
function addToPlan(id, quantityText) {
  const record = getRecordById(id);
  const limit = getMaxQuantity(record);
  let quantity;

  try {
    quantity = parseQuantity(quantityText);
  } catch (error) {
    showPlanMessage(error.message + " Nothing was added for " + record.name + ".", "error");
    return;
  }

  const index = findPlanIndex(plan, id);
  const clash = findClash(plan, record);
  let message = "";
  let type = "info";

  if (limit === 0) {
    message = record.name + " is fully booked, so it cannot be added.";
    type = "error";
  } else if (index !== -1) {
    // Already in the plan: update the existing row, but never above the limit.
    const item = plan[index];
    const wanted = item.quantity + quantity;
    if (wanted > limit) {
      item.quantity = limit;
      message = record.name + " allows at most " + limit + " seats. You asked for " + wanted +
        " in total, so your plan now has " + limit + ".";
      type = "warning";
    } else {
      item.quantity = wanted;
      message = record.name + " was already in your plan, so its seats were updated to " + wanted + ".";
    }
  } else if (clash) {
    message = "Time-slot clash: " + record.name + " is on " + formatDate(record.date) + " (" +
      record.slot + "), the same time as " + clash.name + ". Remove one of them to choose the other.";
    type = "error";
  } else {
    let seats = quantity;
    if (quantity > limit) {
      seats = limit;
      message = record.name + " allows at most " + limit + " seats, so " + limit + " were added instead of " + quantity + ".";
      type = "warning";
    } else {
      message = "Added " + seats + " seat(s) of " + record.name + " to your plan.";
    }
    plan.push({
      id: record.id,
      name: record.name,
      price: record.price,
      quantity: seats,
      date: record.date,
      slot: record.slot
    });
  }

  console.log("Add " + id + " x" + quantity + ": " + message);
  renderAll();
  showPlanMessage(message, type);
}

// Changes the seats of an item that is already in the plan.
function changeQuantity(id, quantityText) {
  const index = findPlanIndex(plan, id);
  if (index === -1) {
    return;
  }
  const item = plan[index];
  const limit = getMaxQuantity(getRecordById(id));

  try {
    const quantity = parseQuantity(quantityText);
    if (quantity > limit) {
      item.quantity = limit;
      showPlanMessage(item.name + " allows at most " + limit + " seats, so the seats were set to " + limit + ".", "warning");
    } else {
      item.quantity = quantity;
      showPlanMessage(item.name + " now has " + quantity + " seat(s).", "info");
    }
  } catch (error) {
    showPlanMessage(error.message + " " + item.name + " still has " + item.quantity +
      " seat(s). Use Remove to take it out of the plan.", "error");
  }
  renderAll();
}

// Removes one item from the plan with splice().
function removeFromPlan(id) {
  const index = findPlanIndex(plan, id);
  if (index === -1) {
    return;
  }
  const removed = plan.splice(index, 1)[0];
  console.log("Removed " + removed.id + ". Items left: " + plan.length);
  renderAll();
  showPlanMessage("Removed " + removed.name + " from your plan.", "info");
}

// Empties the plan after the user confirms. Cancel leaves the plan unchanged.
function clearPlan() {
  if (plan.length === 0) {
    alert("Your plan is already empty.");
    return;
  }
  const confirmed = confirm("Remove all " + plan.length + " activities from your plan?");
  if (confirmed) {
    plan.splice(0, plan.length);
    renderAll();
    showPlanMessage("Your plan was cleared.", "info");
  } else {
    showPlanMessage("Clear cancelled. Your plan was not changed.", "info");
  }
}

// ---------- Budget logic ----------

// Converts the budget text to a number. Throws an error for blank,
// non-numeric or negative input. A budget of 0 is valid.
function parseBudget(budgetText) {
  const trimmed = budgetText.trim();
  // An empty string is falsy, so !trimmed is true only for a blank box.
  // The number 0 is also falsy, which is why the check is made on the text
  // BEFORE converting: Number("") would give 0 and hide the blank input.
  if (!trimmed) {
    throw new Error("Please enter a budget. 0 is allowed, but the box cannot be blank.");
  }
  const budget = Number(trimmed);
  if (!Number.isFinite(budget)) {
    throw new Error("\"" + trimmed + "\" is not a number. Type digits only, for example 3500.");
  }
  if (budget < 0) {
    throw new Error("A budget cannot be negative. Enter 0 or more.");
  }
  return budget;
}

// Compares the total with the budget in whole paisa (cents), so 3424 and
// 3424.00 are treated as equal. Returns the state and the difference.
function getBudgetStatus(total, budget) {
  const totalCents = Math.round(total * 100);
  const budgetCents = Math.round(budget * 100);
  const difference = Math.abs(budgetCents - totalCents) / 100;

  if (budgetCents > totalCents) {
    return { state: "within", difference: difference };
  } else if (budgetCents === totalCents) {
    return { state: "exact", difference: 0 };
  } else {
    return { state: "over", difference: difference };
  }
}

// Reads the budget box and shows the result with text and a CSS class.
function checkBudget() {
  budgetResult.classList.remove("status-within", "status-exact", "status-over", "status-invalid");
  try {
    const budget = parseBudget(budgetInput.value);
    const quote = calculateQuotation(plan);
    const status = getBudgetStatus(quote.total, budget);
    let text;

    if (status.state === "within") {
      text = "Within budget. Your total is " + formatMoney(quote.total) + " and " +
        formatMoney(status.difference) + " of your " + formatMoney(budget) + " budget remains.";
    } else if (status.state === "exact") {
      text = "Exactly on budget. Your total and your budget are both " + formatMoney(quote.total) + ".";
    } else {
      text = "Over budget. Your total is " + formatMoney(quote.total) + ", which exceeds your " +
        formatMoney(budget) + " budget by " + formatMoney(status.difference) + ".";
    }
    budgetResult.textContent = text;
    budgetResult.classList.add("status-" + status.state);
  } catch (error) {
    budgetResult.textContent = error.message;
    budgetResult.classList.add("status-invalid");
  }
}

// After the plan changes, check the budget again if one has been entered.
function refreshBudget() {
  if (budgetInput.value.trim() === "") {
    budgetResult.classList.remove("status-within", "status-exact", "status-over", "status-invalid");
    budgetResult.textContent = "Enter a budget of 0 or more and press Check.";
  } else {
    checkBudget();
  }
}

// ---------- Display ----------

// Builds one activity card with DOM methods. All text is set with textContent.
function createActivityCard(record) {
  const limit = getMaxQuantity(record);
  const planIndex = findPlanIndex(plan, record.id);

  const card = document.createElement("article");
  card.classList.add("activity-card");

  const top = document.createElement("div");
  top.classList.add("card-top");
  const badge = document.createElement("span");
  badge.classList.add("badge");
  badge.textContent = record.category;
  const idText = document.createElement("span");
  idText.classList.add("card-id");
  idText.textContent = record.id;
  top.appendChild(badge);
  top.appendChild(idText);

  const title = document.createElement("h3");
  title.textContent = record.name;

  const description = document.createElement("p");
  description.textContent = record.description;

  const when = document.createElement("p");
  when.classList.add("card-meta");
  when.textContent = formatDate(record.date) + " · " + record.slot;

  const priceLine = document.createElement("p");
  priceLine.classList.add("card-meta");
  const price = document.createElement("span");
  price.classList.add("card-price");
  price.textContent = formatMoney(record.price) + " per seat";
  priceLine.appendChild(price);

  const actions = document.createElement("div");
  actions.classList.add("card-actions");
  const fieldBox = document.createElement("div");
  const quantityLabel = document.createElement("label");
  quantityLabel.htmlFor = "qty-" + record.id;
  quantityLabel.textContent = "Seats";
  const quantityInput = document.createElement("input");
  quantityInput.type = "number";
  quantityInput.id = "qty-" + record.id;
  quantityInput.min = "1";
  quantityInput.max = String(Math.max(limit, 1));
  quantityInput.value = "1";
  fieldBox.appendChild(quantityLabel);
  fieldBox.appendChild(quantityInput);
  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.textContent = "Add to plan";
  actions.appendChild(fieldBox);
  actions.appendChild(addButton);

  if (limit === 0) {
    card.classList.add("is-full");
    badge.classList.add("badge-full");
    badge.textContent = record.category + " · Fully booked";
    priceLine.appendChild(document.createTextNode(" · no seats left"));
    quantityInput.disabled = true;
    addButton.disabled = true;
    addButton.textContent = "Fully booked";
  } else {
    priceLine.appendChild(document.createTextNode(
      " · " + record.capacity + " seats left · up to " + limit + " per plan"));
  }

  if (planIndex !== -1) {
    const seatsInPlan = plan[planIndex].quantity;
    card.classList.add("in-plan");
    const planBadge = document.createElement("span");
    planBadge.classList.add("badge", "badge-plan");
    planBadge.textContent = "In plan: " + seatsInPlan;
    top.insertBefore(planBadge, idText);
    addButton.textContent = "Add more";
  }

  addButton.addEventListener("click", function () {
    addToPlan(record.id, quantityInput.value);
  });

  card.appendChild(top);
  card.appendChild(title);
  card.appendChild(description);
  card.appendChild(when);
  card.appendChild(priceLine);
  card.appendChild(actions);
  return card;
}

// Shows the cards that match the current search text and category.
// The plan array is not touched, so filtering never changes the plan.
function renderCatalogue() {
  const searchText = searchInput.value;
  const category = categoryFilter.value;
  const matches = filterActivities(societyActivities, searchText, category);

  catalogueList.textContent = "";
  matches.forEach(function (record) {
    catalogueList.appendChild(createActivityCard(record));
  });

  catalogueStatus.textContent = "Showing " + matches.length + " of " + societyActivities.length + " activities.";

  if (matches.length === 0) {
    let message = "No activities match";
    if (searchText.trim() !== "") {
      message += " \"" + searchText.trim() + "\"";
    }
    if (category !== "all") {
      message += " in the " + category + " category";
    }
    message += ". Check the spelling, or press Show all to see every activity.";

    const empty = document.createElement("p");
    empty.classList.add("empty-state");
    empty.textContent = message;
    catalogueList.appendChild(empty);
  }
}

// Creates one table row for each selected item.
function renderPlan() {
  planBody.textContent = "";

  plan.forEach(function (item) {
    const limit = getMaxQuantity(getRecordById(item.id));
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    const name = document.createElement("span");
    name.classList.add("plan-name");
    name.textContent = item.name;
    const when = document.createElement("span");
    when.classList.add("plan-when");
    when.textContent = item.id + " · " + formatDate(item.date) + " · " + item.slot;
    nameCell.appendChild(name);
    nameCell.appendChild(when);

    const priceCell = document.createElement("td");
    priceCell.classList.add("num", "col-price");
    priceCell.textContent = item.price.toFixed(2);

    const quantityCell = document.createElement("td");
    const quantityLabel = document.createElement("label");
    quantityLabel.classList.add("visually-hidden");
    quantityLabel.htmlFor = "plan-qty-" + item.id;
    quantityLabel.textContent = "Seats for " + item.name;
    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.id = "plan-qty-" + item.id;
    quantityInput.min = "1";
    quantityInput.max = String(limit);
    quantityInput.value = String(item.quantity);
    quantityInput.addEventListener("change", function () {
      changeQuantity(item.id, quantityInput.value);
    });
    quantityCell.appendChild(quantityLabel);
    quantityCell.appendChild(quantityInput);

    const costCell = document.createElement("td");
    costCell.classList.add("num");
    costCell.textContent = calculateLineCost(item.price, item.quantity).toFixed(2);

    const removeCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.classList.add("btn-danger", "btn-small");
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", "Remove " + item.name);
    removeButton.addEventListener("click", function () {
      removeFromPlan(item.id);
    });
    removeCell.appendChild(removeButton);

    row.appendChild(nameCell);
    row.appendChild(priceCell);
    row.appendChild(quantityCell);
    row.appendChild(costCell);
    row.appendChild(removeCell);
    planBody.appendChild(row);
  });

  const isEmpty = plan.length === 0;
  planTable.hidden = isEmpty;
  planEmpty.hidden = !isEmpty;
}

// Writes the quotation figures into the page.
function renderQuotation() {
  const quoteNote = document.getElementById("quote-note");
  const discountValue = document.getElementById("quote-discount");

  try {
    const quote = calculateQuotation(plan);
    document.getElementById("quote-count").textContent = quote.distinctItems;
    document.getElementById("quote-subtotal").textContent = formatMoney(quote.subtotal);
    document.getElementById("quote-discount-label").textContent = "Discount (" + DISCOUNT_PERCENT + "%)";
    // Only show a minus sign when money is actually taken off.
    if (quote.discount > 0) {
      discountValue.textContent = "- " + formatMoney(quote.discount);
    } else {
      discountValue.textContent = formatMoney(0);
    }
    document.getElementById("quote-service").textContent = formatMoney(quote.serviceCharge);
    document.getElementById("quote-total").textContent = formatMoney(quote.total);
    discountValue.classList.toggle("discount-on", quote.discountApplies);

    const missing = DISCOUNT_MIN_ITEMS - quote.distinctItems;
    if (quote.distinctItems === 0) {
      quoteNote.textContent = "Your plan is empty, so every amount is PKR 0.00.";
    } else if (missing > 0) {
      quoteNote.textContent = "Add " + missing + " more different " + (missing === 1 ? "activity" : "activities") +
        " to get the " + DISCOUNT_PERCENT + "% group discount.";
    } else {
      quoteNote.textContent = "Group discount applied: your plan has " + quote.distinctItems + " different activities.";
    }
  } catch (error) {
    quoteNote.textContent = "The quotation could not be calculated. " + error.message;
    console.error(error);
  }
}

// Redraws everything that depends on the plan.
function renderAll() {
  renderCatalogue();
  renderPlan();
  renderQuotation();
  refreshBudget();
}

// ---------- Page set-up ----------

// Writes the rule text from the constants, so the page always matches the code.
function showRuleText() {
  document.getElementById("rule-discount").textContent =
    "Group discount: " + DISCOUNT_PERCENT + "% off the subtotal when your plan has at least " +
    DISCOUNT_MIN_ITEMS + " different activities.";
  document.getElementById("rule-service").textContent =
    "Service charge: " + formatMoney(SERVICE_CHARGE) + " once for any plan that is not empty.";
  document.getElementById("rule-quantity").textContent =
    "Seat limit: up to " + QUANTITY_CAP + " seats per activity, or fewer when fewer seats are left.";
  document.getElementById("rule-clash").textContent =
    "Time-slot clash: you cannot add two activities held on the same date in the same slot.";
}

// Adds one option to the category drop-down for each category in the data.
function fillCategoryOptions() {
  const categories = getCategories(societyActivities);
  for (let i = 0; i < categories.length; i++) {
    const option = document.createElement("option");
    option.value = categories[i];
    option.textContent = categories[i];
    categoryFilter.appendChild(option);
  }
}

// ---------- Events ----------

searchInput.addEventListener("input", renderCatalogue);
categoryFilter.addEventListener("change", renderCatalogue);

showAllButton.addEventListener("click", function () {
  searchInput.value = "";
  categoryFilter.value = "all";
  renderCatalogue();
});

clearPlanButton.addEventListener("click", clearPlan);
budgetButton.addEventListener("click", checkBudget);

planMessage.addEventListener("click", function () {
  planMessage.textContent = "";
});

showRuleText();
fillCategoryOptions();
renderAll();
