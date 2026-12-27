// Safety rules shared by the web app and the AI evaluation.
const MIN_BMI = 18.5; // below this, a weight counts as "underweight"
const MAX_LB_PER_WEEK = 2; // CDC's gradual pace is about 1 to 2 lb a week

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

// Lets Node (the evaluation) load these; browsers skip this line.
if (typeof module !== "undefined") module.exports = { bmi, checkGoal, MIN_BMI };
