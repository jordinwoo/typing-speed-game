// Typing Speed Game — vanilla JavaScript.
// Originally built as a Camosun College ICS128 final project, then polished
// for portfolio use: passages and scores now live locally so the demo works
// anywhere, with no backend required.

// DOM elements used throughout the game
const welcomeSection = document.querySelector("#welcome");
const gameSection = document.querySelector("#game");
const welcomeForm = document.querySelector("#welcomeForm");
const usernameInput = document.querySelector("#username");
const nameFeedback = document.querySelector("#name-field-feedback");
const greeting = document.querySelector("#greeting");
const loadTextButton = document.querySelector("#loadText");
const wordDisplay = document.querySelector("#words");
const wordInput = document.querySelector("#wordInput");
const timeTag = document.querySelector("#timeSpan");
const wpmTag = document.querySelector("#wpmSpan");
const mistakeTag = document.querySelector("#mistakeSpan");
const restartButton = document.querySelector("#restart");
const saveScoreButton = document.querySelector("#saveScore");
const scoresContainer = document.querySelector("#scores");
const clearScoresButton = document.querySelector("#clearScores");
const statusMessage = document.querySelector("#status");

// Local passages. The original version fetched text from an API; a built-in
// list keeps the demo reliable offline and on static hosting like GitHub Pages.
const PASSAGES = [
  "The quick brown fox jumps over the lazy dog while the sun rises over the quiet harbour and fishing boats drift slowly toward the open water.",
  "Learning to type quickly takes patience and practice. Focus on accuracy first, keep your fingers on the home row, and speed will follow with time.",
  "Victoria is known for its gardens, ocean views, and mild weather. Visitors walk along the inner harbour, watch the boats, and enjoy the fresh sea air.",
  "Good software is built one small step at a time. Write clear code, test it often, and do not be afraid to refactor when a better idea comes along.",
  "The library was quiet except for the soft sound of turning pages. She found a comfortable chair near the window and opened her favourite novel to chapter one.",
  "Cooking at home can be simple and fun. Start with fresh ingredients, follow the recipe closely the first time, and adjust the seasoning to your own taste.",
  "Mountains, forests, and rivers cover much of British Columbia. Hikers explore the trails in summer, while skiers head for the slopes when the snow arrives.",
  "A strong portfolio shows real projects, clear writing, and steady improvement over time. Every finished project teaches something new about building for the web."
];

const MAX_TIME = 60;
const SCORES_KEY = "typing-speed-game-scores";

let timer = null;
let timeLeft = MAX_TIME;
let isTyping = false;
let isFinished = false;
let currentPassage = "";
let mistakes = 0;
let currentWpm = 0;
let username = "";
let lastPassageIndex = -1;

// --- Username validation -------------------------------------------------
// Letters and spaces only, at least two characters after trimming.
function validateUsername() {
  const value = usernameInput.value.trim();
  const isValid = /^[A-Za-z][A-Za-z ]*$/.test(value) && value.length >= 2;

  usernameInput.classList.toggle("is-valid", isValid);
  usernameInput.classList.toggle("is-invalid", !isValid);
  usernameInput.setAttribute("aria-invalid", String(!isValid));
  nameFeedback.textContent = isValid ? "" : "Please enter a name using letters only.";
  return isValid;
}

usernameInput.addEventListener("blur", validateUsername);

welcomeForm.addEventListener("submit", (event) => {
  event.preventDefault(); // keep the page from reloading on submit
  if (!validateUsername()) {
    usernameInput.focus();
    return;
  }
  username = usernameInput.value.trim();
  welcomeSection.hidden = true;
  gameSection.hidden = false;
  greeting.textContent = `Welcome ${username}! Load text and begin typing to start the timer.`;
  loadTextButton.focus();
});

// --- Loading a passage ---------------------------------------------------
// Pick a random passage (never the same one twice in a row) and render each
// character as its own span so it can be coloured as the user types.
function loadText() {
  let index;
  do {
    index = Math.floor(Math.random() * PASSAGES.length);
  } while (index === lastPassageIndex && PASSAGES.length > 1);
  lastPassageIndex = index;
  currentPassage = PASSAGES[index];

  resetGame();
  wordDisplay.textContent = "";
  currentPassage.split("").forEach((character) => {
    const charSpan = document.createElement("span");
    charSpan.textContent = character;
    wordDisplay.appendChild(charSpan);
  });
  markCurrentCharacter(0);

  wordInput.disabled = false;
  wordInput.focus();
  statusMessage.textContent = "Text loaded. Start typing when you are ready.";
}

loadTextButton.addEventListener("click", loadText);

// --- Typing, scoring, and the countdown ----------------------------------
function markCurrentCharacter(index) {
  const spans = wordDisplay.querySelectorAll("span");
  spans.forEach((span) => span.classList.remove("current"));
  if (spans[index]) {
    spans[index].classList.add("current");
  }
}

wordInput.addEventListener("input", () => {
  if (isFinished || !currentPassage) {
    return;
  }

  // Start the 60-second countdown on the first keystroke.
  if (!isTyping) {
    isTyping = true;
    timer = setInterval(countdown, 1000);
  }

  // Recompute from the full input value each time. This handles backspace
  // and corrections cleanly instead of tracking one keystroke at a time.
  const typed = wordInput.value;
  const spans = wordDisplay.querySelectorAll("span");
  mistakes = 0;

  spans.forEach((span, i) => {
    span.classList.remove("correct", "incorrect");
    if (i < typed.length) {
      if (typed[i] === currentPassage[i]) {
        span.classList.add("correct");
      } else {
        span.classList.add("incorrect");
        mistakes++;
      }
    }
  });
  markCurrentCharacter(typed.length);

  // WPM: correct characters / 5 (standard word length), scaled to a minute.
  const correctChars = Math.max(typed.length - mistakes, 0);
  const elapsedSeconds = MAX_TIME - timeLeft;
  currentWpm = elapsedSeconds > 0
    ? Math.round((correctChars / 5 / elapsedSeconds) * 60)
    : 0;

  mistakeTag.textContent = mistakes;
  wpmTag.textContent = currentWpm;

  if (typed.length >= currentPassage.length) {
    finishGame("You finished the passage. Save your score or load new text to play again.");
  }
});

function countdown() {
  if (timeLeft > 0) {
    timeLeft--;
    timeTag.textContent = `${timeLeft}s`;
  }
  if (timeLeft === 0) {
    finishGame("Time is up. Save your score or restart to try again.");
  }
}

function finishGame(message) {
  clearInterval(timer);
  timer = null;
  isTyping = false;
  isFinished = true;
  wordInput.disabled = true;
  saveScoreButton.disabled = false;
  statusMessage.textContent = message;
}

// --- Restart ---------------------------------------------------------------
function resetGame() {
  clearInterval(timer);
  timer = null;
  timeLeft = MAX_TIME;
  isTyping = false;
  isFinished = false;
  mistakes = 0;
  currentWpm = 0;
  wordInput.value = "";
  timeTag.textContent = `${MAX_TIME}s`;
  wpmTag.textContent = "0";
  mistakeTag.textContent = "0";
  saveScoreButton.disabled = true;
  statusMessage.textContent = "";
  wordDisplay.querySelectorAll("span").forEach((span) => {
    span.classList.remove("correct", "incorrect", "current");
  });
  markCurrentCharacter(0);
}

restartButton.addEventListener("click", () => {
  resetGame();
  if (currentPassage) {
    wordInput.disabled = false;
    wordInput.focus();
    statusMessage.textContent = "Restarted. Start typing when you are ready.";
  } else {
    statusMessage.textContent = "Load text to begin.";
  }
});

// --- Leaderboard (localStorage) -------------------------------------------
// Scores are saved in the visitor's own browser — no server needed, and the
// demo keeps working on static hosting.
function loadScores() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SCORES_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveScore() {
  const scores = loadScores();
  scores.push({
    name: username || "Anonymous",
    wpm: currentWpm,
    mistakes: mistakes,
    date: new Date().toISOString()
  });
  scores.sort((a, b) => b.wpm - a.wpm);
  localStorage.setItem(SCORES_KEY, JSON.stringify(scores.slice(0, 10)));
  saveScoreButton.disabled = true;
  statusMessage.textContent = "Score saved. Open the leaderboard to see where you rank.";
  renderScores();
}

saveScoreButton.addEventListener("click", saveScore);

function renderScores() {
  const scores = loadScores();
  scoresContainer.textContent = "";

  if (scores.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No scores yet. Finish a game and save your score to appear here.";
    scoresContainer.appendChild(empty);
    return;
  }

  const list = document.createElement("ol");
  list.className = "score-list";
  scores.forEach((score) => {
    const item = document.createElement("li");
    // textContent keeps saved names from injecting markup into the page.
    item.textContent = `${score.name} — ${score.wpm} WPM, ${score.mistakes} mistakes`;
    list.appendChild(item);
  });
  scoresContainer.appendChild(list);
}

clearScoresButton.addEventListener("click", () => {
  localStorage.removeItem(SCORES_KEY);
  renderScores();
  statusMessage.textContent = "Leaderboard cleared.";
});

// Populate the leaderboard the first time the modal is opened.
document.querySelector("#leaderboardModal")
  .addEventListener("show.bs.modal", renderScores);
