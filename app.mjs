import { createQuiz, resolveTheme } from "./engine.mjs";
import states from "./packs/states.mjs";
import space from "./packs/space.mjs";

const packs = [states, space];
const byId = id => document.getElementById(id);
const packSelect = byId("pack");
const themeSelect = byId("theme");
const dialog = byId("preferences");
const questionHeading = byId("question");
const answerArea = byId("answers");
const resultArea = byId("result");
const nextButton = byId("next");
const restart = byId("restart");
const reference = byId("reference");
const notes = byId("notes");
const themeKey = "quiztrekker-engine.theme";
let preference;
let pack;
let quiz;

try {
  preference = localStorage.getItem(themeKey);
} catch {
  // Theme switching remains available for the current visit.
}

function applyTheme() {
  const theme = resolveTheme(pack, preference);
  document.documentElement.dataset.theme = theme;
  themeSelect.value = theme;
}

function showQuestion() {
  const question = quiz.question;
  byId("progress").textContent = `Score ${quiz.score} / ${pack.questions.length}`;
  resultArea.hidden = true;
  byId("feedback").textContent = "";
  restart.hidden = Boolean(question);
  answerArea.replaceChildren();
  answerArea.hidden = !question;
  reference.replaceChildren();
  reference.hidden = !question?.reference;
  notes.hidden = !question?.notes;
  notes.textContent = question?.notes ?? "";
  questionHeading.textContent = question?.prompt ?? "Quiz complete";
  if (!question) return;

  if (question.reference) {
    const image = document.createElement("img");
    image.src = question.reference.src;
    image.alt = question.reference.alt;
    reference.append(image);
  }

  question.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", () => showResult(index));
    answerArea.append(button);
  });
}

function showResult(choice) {
  const result = quiz.submit(choice);
  if (!result) return;
  answerArea.hidden = true;
  resultArea.hidden = false;
  byId("feedback").textContent = result.correct
    ? `Correct. You selected ${result.selected}.`
    : `You selected ${result.selected}. The correct answer is ${result.expected}.`;
  byId("progress").textContent = `Score ${quiz.score} / ${pack.questions.length}`;
  window.scrollTo(0, 0);
  if (!document.querySelector("dialog[open]")) nextButton.focus({ preventScroll: true });
}

function start() {
  pack = packs.find(candidate => candidate.id === packSelect.value);
  quiz = createQuiz(pack);
  document.title = pack.name;
  byId("title").textContent = pack.name;
  applyTheme();
  showQuestion();
}

for (const game of packs) packSelect.add(new Option(game.name, game.id));
packSelect.addEventListener("change", start);
restart.addEventListener("click", () => {
  start();
  focusQuestion();
});
function focusQuestion() {
  questionHeading.tabIndex = -1;
  questionHeading.focus();
}

nextButton.addEventListener("click", () => {
  quiz.next();
  showQuestion();
  focusQuestion();
});
byId("settings").addEventListener("click", () => dialog.showModal());
themeSelect.addEventListener("change", () => {
  preference = themeSelect.value;
  try {
    localStorage.setItem(themeKey, preference);
  } catch {
    // Keep the selected theme in memory.
  }
  applyTheme();
});
start();
