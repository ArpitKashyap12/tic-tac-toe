const cells = document.querySelectorAll("[data-cell]");
const board = document.getElementById("board");
const message = document.getElementById("message");
const winnerText = document.getElementById("winnerText");

const restartBtn = document.getElementById("restartBtn");
const undoBtn = document.getElementById("undoBtn");
const historyBtn = document.getElementById("historyBtn");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

const friendModeBtn = document.getElementById("friendMode");
const computerModeBtn = document.getElementById("computerMode");
const gameControls = document.getElementById("gameControls");

const HUMAN = "x"; // Frog 🐸
const AI = "o";    // Beetle 🪲

let isOTurn = false;
let moveHistory = [];
let gameMode = null;

const winningCombinations = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

/* =========================
   MODE SELECTION
========================= */
friendModeBtn.onclick = () => selectMode("friend");
computerModeBtn.onclick = () => selectMode("computer");

function selectMode(mode) {
  gameMode = mode;

  friendModeBtn.classList.remove("active");
  computerModeBtn.classList.remove("active");

  mode === "friend"
    ? friendModeBtn.classList.add("active")
    : computerModeBtn.classList.add("active");

  board.classList.remove("hidden");
  gameControls.classList.remove("hidden");

  startGame();
}

/* =========================
   START GAME
========================= */
function startGame() {
  isOTurn = false;
  moveHistory = [];
  message.style.display = "none";

  cells.forEach(cell => {
    cell.innerHTML = "";
    cell.className = "cell";
    cell.addEventListener("click", handleClick, { once: true });
  });
}

/* =========================
   HANDLE CLICK
========================= */
function handleClick(e) {
  const cell = e.target;
  const index = [...cells].indexOf(cell);

  const currentPlayer =
    gameMode === "friend"
      ? (isOTurn ? AI : HUMAN)
      : HUMAN;

  makeMove(index, currentPlayer);

  if (checkWinner(currentPlayer)) return endGame(currentPlayer);
  if (isDraw()) return endGame(null);

  if (gameMode === "computer") {
    setTimeout(() => {
      const bestMove = minimax(getBoard(), AI).index;
      makeMove(bestMove, AI);

      if (checkWinner(AI)) return endGame(AI);
      if (isDraw()) return endGame(null);
    }, 400);
  } else {
    isOTurn = !isOTurn;
  }
}

/* =========================
   MAKE MOVE
========================= */
function makeMove(index, player) {
  const cell = cells[index];

  const img = document.createElement("img");
  img.src = player === HUMAN ? "frog.png" : "beetle.png";
  cell.appendChild(img);

  cell.classList.add(player);
  moveHistory.push({ cell });
}

/* =========================
   GAME HELPERS
========================= */
function getBoard() {
  return [...cells].map(cell =>
    cell.classList.contains(HUMAN) ? HUMAN :
    cell.classList.contains(AI) ? AI : null
  );
}

function checkWinner(player) {
  return winningCombinations.some(combo =>
    combo.every(i => cells[i].classList.contains(player))
  );
}

function isDraw() {
  return [...cells].every(cell =>
    cell.classList.contains(HUMAN) || cell.classList.contains(AI)
  );
}

/* =========================
   MINIMAX AI
========================= */
function minimax(board, player) {
  const emptySpots = board
    .map((v, i) => v === null ? i : null)
    .filter(v => v !== null);

  if (isWinning(board, HUMAN)) return { score: -10 };
  if (isWinning(board, AI)) return { score: 10 };
  if (emptySpots.length === 0) return { score: 0 };

  const moves = [];

  for (let i of emptySpots) {
    const move = { index: i };
    board[i] = player;
    move.score = minimax(board, player === AI ? HUMAN : AI).score;
    board[i] = null;
    moves.push(move);
  }

  return player === AI
    ? moves.reduce((a, b) => a.score > b.score ? a : b)
    : moves.reduce((a, b) => a.score < b.score ? a : b);
}

function isWinning(board, player) {
  return winningCombinations.some(combo =>
    combo.every(i => board[i] === player)
  );
}

/* =========================
   END GAME
========================= */
function endGame(winner) {
  message.style.display = "block";

  winnerText.textContent =
    winner === null
      ? "It's a Draw 🤝"
      : winner === HUMAN
        ? "Frog 🐸 Wins!"
        : "Beetle 🪲 Wins!";

  const li = document.createElement("li");
  li.textContent = winnerText.textContent;
  historyList.appendChild(li);

  setTimeout(startGame, 1200);
}

/* =========================
   EXTRA CONTROLS
========================= */
restartBtn.onclick = startGame;

undoBtn.onclick = () => {
  if (!moveHistory.length) return;

  const last = moveHistory.pop();
  last.cell.innerHTML = "";
  last.cell.className = "cell";
  last.cell.addEventListener("click", handleClick, { once: true });
};

historyBtn.onclick = () => {
  historyPanel.style.display =
    historyPanel.style.display === "block" ? "none" : "block";
};

clearHistoryBtn.onclick = () => {
  historyList.innerHTML = "";
  historyPanel.style.display = "none"; // AUTO CLOSE HISTORY ✅
};
