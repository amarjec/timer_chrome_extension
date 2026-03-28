const STORAGE_KEY = "dsaTimerState";

const defaultState = {
  elapsedMs: 0,
  isRunning: false,
  lastStartedAt: null
};

const timerDisplay = document.getElementById("timer");
const statusDisplay = document.getElementById("status");
const startButton = document.getElementById("startBtn");
const pauseButton = document.getElementById("pauseBtn");
const resetButton = document.getElementById("resetBtn");

let timerInterval = null;
let currentState = { ...defaultState };

function formatTime(totalMilliseconds) {
  const totalSeconds = Math.floor(totalMilliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getElapsedMs(state) {
  if (!state.isRunning || !state.lastStartedAt) {
    return state.elapsedMs;
  }

  return state.elapsedMs + Math.max(0, Date.now() - state.lastStartedAt);
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(getElapsedMs(currentState));
  statusDisplay.textContent = currentState.isRunning ? "Running" : "Paused";
}

function saveState() {
  return chrome.storage.local.set({
    [STORAGE_KEY]: currentState
  });
}

function startTicking() {
  if (timerInterval) {
    return;
  }

  timerInterval = setInterval(updateDisplay, 250);
}

function stopTicking() {
  if (!timerInterval) {
    return;
  }

  clearInterval(timerInterval);
  timerInterval = null;
}

async function loadState() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  currentState = {
    ...defaultState,
    ...(stored[STORAGE_KEY] || {})
  };

  if (currentState.isRunning) {
    startTicking();
  }

  updateDisplay();
}

async function handleStart() {
  if (currentState.isRunning) {
    return;
  }

  currentState = {
    ...currentState,
    isRunning: true,
    lastStartedAt: Date.now()
  };

  startTicking();
  updateDisplay();
  await saveState();
}

async function handlePause() {
  if (!currentState.isRunning) {
    return;
  }

  currentState = {
    elapsedMs: getElapsedMs(currentState),
    isRunning: false,
    lastStartedAt: null
  };

  stopTicking();
  updateDisplay();
  await saveState();
}

async function handleReset() {
  currentState = { ...defaultState };
  stopTicking();
  updateDisplay();
  await saveState();
}

startButton.addEventListener("click", () => {
  handleStart().catch(console.error);
});

pauseButton.addEventListener("click", () => {
  handlePause().catch(console.error);
});

resetButton.addEventListener("click", () => {
  handleReset().catch(console.error);
});

loadState().catch(console.error);
