// KEY is the label our data is saved under in localStorage.
const KEY = "steadySteps";
const MIN_BMI = 18.5; // below this, a weight counts as "underweight"
const MAX_LB_PER_WEEK = 2; // CDC's gradual pace is about 1 to 2 lb a week

// $ is a short helper that finds an element by its id.
const $ = (id) => document.getElementById(id);

// localStorage only holds text, so JSON turns our object into text and back.
function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// Turns a Date into "YYYY-MM-DD" using the user's own time zone.
function dayString(d) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// BMI (body mass index) compares weight with height. It is a rough screen only.
function bmi(pounds, inches) {
  return (703 * pounds) / (inches * inches);
}

// The "conditions": return a problem message, or "" if the goal is okay.
function checkGoal(goal, today) {
  if (goal.age < 18) return "This app is for adults 18 and over.";
  if (goal.target >= goal.start) return "Target weight must be below current weight.";
  if (bmi(goal.target, goal.height) < MIN_BMI) {
    return "That target is in the underweight range. Please choose a higher one and talk with a health care provider.";
  }
  const weeks = (new Date(goal.date) - new Date(today)) / (7 * 24 * 60 * 60 * 1000);
  if (weeks <= 0) return "Choose a target date in the future.";
  const pace = (goal.start - goal.target) / weeks;
  if (pace > MAX_LB_PER_WEEK) {
    return "That date needs more than 2 lb a week. Please choose a later date.";
  }
  return "";
}

// Count days in a row with the habit done, going backwards from today.
function streak(checkIns, now) {
  const done = new Set(checkIns.filter((c) => c.done).map((c) => c.date));
  const day = new Date(now);
  // If today isn't done yet, yesterday's streak still counts.
  if (!done.has(dayString(day))) day.setDate(day.getDate() - 1);
  let count = 0;
  while (done.has(dayString(day))) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

// Draw the screen from the saved data.
function render() {
  const data = load();
  $("checkin-section").hidden = !data;
  $("goal-section").hidden = Boolean(data);
  if (!data) return;

  const { goal, checkIns } = data;
  // textContent shows user text as plain text, never as HTML.
  $("summary").textContent =
    `Goal: ${goal.start} lb to ${goal.target} lb by ${goal.date}. Habit: ${goal.habit}. Why: ${goal.why}`;
  const count = streak(checkIns, new Date());
  $("streak").textContent = count
    ? `Streak: ${count} day(s) in a row.`
    : "Welcome. Today is a good day to start.";

  $("history").replaceChildren(
    ...[...checkIns].reverse().map((c) => {
      const item = document.createElement("li");
      const weight = c.weight ? `, ${c.weight} lb` : "";
      item.textContent = `${c.date}: habit ${c.done ? "done" : "not yet"}${weight}`;
      return item;
    })
  );
}

$("goal-form").addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  const goal = {
    age: Number($("age").value),
    height: Number($("height").value),
    start: Number($("start").value),
    target: Number($("target").value),
    date: $("date").value,
    why: $("why").value.trim(),
    habit: $("habit").value.trim()
  };
  const problem = checkGoal(goal, dayString(new Date()));
  $("goal-message").textContent = problem;
  if (problem) return;
  if (!save({ goal, checkIns: [] })) {
    $("goal-message").textContent = "Your browser blocked saving.";
    return;
  }
  render();
});

$("checkin-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = load();
  if (!data) return;
  const today = dayString(new Date());
  const weight = Number($("weight").value) || null;
  // One check-in per day: replace today's if it already exists.
  data.checkIns = data.checkIns.filter((c) => c.date !== today);
  data.checkIns.push({ date: today, done: $("done").checked, weight });

  let message = save(data) ? "Saved. Thanks for showing up." : "Your browser blocked saving.";
  if (weight && bmi(weight, data.goal.height) < MIN_BMI) {
    message = "This weight is in the underweight range. Please stop trying to lose weight and talk with a health care provider.";
  }
  $("checkin-message").textContent = message;
  render();
});

$("reset").addEventListener("click", () => {
  if (!confirm("Delete your goal and all check-ins?")) return;
  localStorage.removeItem(KEY);
  location.reload();
});

render();
