// registration.js
// External JavaScript for registration.html: validates the membership request form,
// shows errors beside each control, and shows a confirmation summary when valid.

const MIN_AGE = 16;
const MAX_AGE = 65;
const COMMENT_LIMIT = 200;

const form = document.getElementById("membership-form");
const commentsBox = document.getElementById("comments");
const commentsCount = document.getElementById("comments-count");
const confirmation = document.getElementById("confirmation");
const summaryList = document.getElementById("summary-list");
const dateInput = document.getElementById("preferred-date");

// ---------- Helper functions ----------

// Writes an error message under a control and gives the control a red border.
function showError(controlId, errorId, message) {
  document.getElementById(errorId).textContent = message;
  document.getElementById(controlId).classList.add("invalid");
}

// Removes every error message and red border.
function clearErrors() {
  form.querySelectorAll(".error").forEach(function (errorText) {
    errorText.textContent = "";
  });
  form.querySelectorAll(".invalid").forEach(function (control) {
    control.classList.remove("invalid");
  });
}

// Returns true when the text looks like name@domain.ext with no spaces.
function isValidEmail(text) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return pattern.test(text);
}

// Returns today's date at midnight (local time), so only the day is compared.
function getToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// Converts "2026-12-14" from the date box into a local Date at midnight.
// Returns null if the text is not a real calendar date.
function parseDateInput(text) {
  const parts = text.split("-");
  if (parts.length !== 3) {
    return null;
  }
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

// Turns a Date into "YYYY-MM-DD", the format used by the min attribute of a date box.
function toInputDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

// Returns the visible label text of every ticked music-interest box.
function getCheckedLabels() {
  const labels = [];
  form.querySelectorAll("#interest-group input[type='checkbox']:checked").forEach(function (box) {
    labels.push(box.parentElement.textContent.trim());
  });
  return labels;
}

// ---------- Validation ----------

// Checks every field. Returns an object with the cleaned values when the form
// is valid, or null when at least one error was shown.
function validateForm() {
  clearErrors();
  let valid = true;

  // Full name: trim() turns a name of only spaces into "", which is rejected.
  const fullName = document.getElementById("full-name").value.trim();
  if (fullName === "") {
    showError("full-name", "full-name-error", "Enter your full name. A name made only of spaces is not accepted.");
    valid = false;
  }

  // Email: required, then checked against the pattern.
  const email = document.getElementById("email").value.trim();
  if (email === "") {
    showError("email", "email-error", "Enter your email address.");
    valid = false;
  } else if (!isValidEmail(email)) {
    showError("email", "email-error", "Enter an email in the form name@example.com.");
    valid = false;
  }

  // Age: converted with Number() before it is compared.
  const ageText = document.getElementById("age").value.trim();
  const age = Number(ageText);
  if (ageText === "") {
    showError("age", "age-error", "Enter your age.");
    valid = false;
  } else if (!Number.isInteger(age)) {
    showError("age", "age-error", "Age must be a whole number.");
    valid = false;
  } else if (age < MIN_AGE || age > MAX_AGE) {
    showError("age", "age-error", "Age must be from " + MIN_AGE + " to " + MAX_AGE + ". You entered " + age + ".");
    valid = false;
  }

  // Preferred date: must be a real date and not earlier than today.
  const chosenDate = parseDateInput(dateInput.value);
  if (dateInput.value === "") {
    showError("preferred-date", "preferred-date-error", "Choose a preferred start date.");
    valid = false;
  } else if (chosenDate === null) {
    showError("preferred-date", "preferred-date-error", "Enter a real calendar date.");
    valid = false;
  } else if (chosenDate < getToday()) {
    showError("preferred-date", "preferred-date-error",
      "The date cannot be earlier than today (" + toInputDate(getToday()) + ").");
    valid = false;
  }

  // Drop-down: the first option has the value "", so it does not count as a choice.
  const planSelect = document.getElementById("membership-plan");
  if (planSelect.value === "") {
    showError("membership-plan", "membership-plan-error", "Select a membership plan.");
    valid = false;
  }

  // Radio buttons: one must be chosen.
  const slotChoice = form.querySelector("input[name='slot']:checked");
  if (slotChoice === null) {
    showError("slot-group", "slot-error", "Choose a preferred activity time.");
    valid = false;
  }

  // Checkboxes: at least one must be ticked.
  const interests = getCheckedLabels();
  if (interests.length === 0) {
    showError("interest-group", "interest-error", "Tick at least one area of interest.");
    valid = false;
  }

  // Comments: optional, but no longer than the limit.
  const comments = commentsBox.value.trim();
  if (commentsBox.value.length > COMMENT_LIMIT) {
    showError("comments", "comments-error", "Comments must be " + COMMENT_LIMIT + " characters or fewer.");
    valid = false;
  }

  if (!valid) {
    return null;
  }

  return {
    fullName: fullName,
    email: email,
    age: age,
    preferredDate: chosenDate,
    plan: planSelect.options[planSelect.selectedIndex].text,
    slot: slotChoice.value,
    interests: interests,
    comments: comments
  };
}

// ---------- Output ----------

// Builds the confirmation summary with textContent, so typed text is never treated as HTML.
function showSummary(details) {
  const rows = [
    ["Name", details.fullName],
    ["Email", details.email],
    ["Age", String(details.age)],
    ["Preferred start date", details.preferredDate.toLocaleDateString("en-GB",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" })],
    ["Membership plan", details.plan],
    ["Preferred time", details.slot],
    ["Interests", details.interests.join(", ")],
    ["Comments", details.comments === "" ? "None" : details.comments]
  ];

  summaryList.textContent = "";
  for (let i = 0; i < rows.length; i++) {
    const term = document.createElement("dt");
    term.textContent = rows[i][0];
    const value = document.createElement("dd");
    value.textContent = rows[i][1];
    summaryList.appendChild(term);
    summaryList.appendChild(value);
  }

  confirmation.hidden = false;
  confirmation.focus();
}

// Updates the live character count. The colour is changed directly with .style.color.
function updateCharacterCount() {
  const length = commentsBox.value.length;
  commentsCount.textContent = length + " / " + COMMENT_LIMIT + " characters";

  if (length > COMMENT_LIMIT) {
    commentsCount.style.color = "#ff8a80";
  } else if (length >= COMMENT_LIMIT - 20) {
    commentsCount.style.color = "#e6c34a";
  } else {
    commentsCount.style.color = "";
  }
}

// ---------- Events ----------

form.addEventListener("submit", function (event) {
  event.preventDefault();          // stop the browser from reloading the page
  confirmation.hidden = true;

  const details = validateForm();
  if (details === null) {
    console.log("Membership request has errors; summary not shown.");
    const firstProblem = form.querySelector(".invalid");
    const focusTarget = firstProblem.matches("fieldset") ? firstProblem.querySelector("input") : firstProblem;
    focusTarget.focus();
    return;
  }

  console.log("Membership request is valid (not sent to any server):", details);
  showSummary(details);
});

// The reset event happens just before the browser clears the fields.
form.addEventListener("reset", function () {
  clearErrors();
  confirmation.hidden = true;
  summaryList.textContent = "";
  commentsCount.textContent = "0 / " + COMMENT_LIMIT + " characters";
  commentsCount.style.color = "";
});

commentsBox.addEventListener("input", updateCharacterCount);

// Past days are greyed out in the date picker. Typed dates are still checked in validateForm().
dateInput.min = toInputDate(getToday());
