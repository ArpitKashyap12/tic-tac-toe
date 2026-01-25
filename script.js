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

let isOTurn = false;
let moveHistory = [];
let gameMode = null;

const HUMAN = "x";     // Frog
const AI = "o";        // Beetle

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
   GAME START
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
   PLAYER CLICK
========================= */

function handleClick(e) {
  const cell = e.target;
  const index = [...cells].indexOf(cell);

  makeMove(index, HUMAN);

  if (checkWinner(HUMAN)) return endGame(HUMAN);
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
  img.src = player === HUMAN ? "Frog.png" : "Beetle.png";
  cell.appendChild(img);

  cell.classList.add(player);
  moveHistory.push({ cell, player });
}

/* =========================
   GAME STATE HELPERS
========================= */

function getBoard() {
  return [...cells].map(cell =>
    cell.classList.contains(HUMAN) ? HUMAN :
    cell.classList.contains(AI) ? AI : null
  );
}

function emptyIndexes(board) {
  return board
    .map((v, i) => v === null ? i : null)
    .filter(v => v !== null);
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
   MINIMAX (PERFECT AI)
========================= */

function minimax(board, player) {
  const availSpots = emptyIndexes(board);

  if (isWinning(board, HUMAN)) return { score: -10 };
  if (isWinning(board, AI)) return { score: 10 };
  if (availSpots.length === 0) return { score: 0 };

  const moves = [];

  for (let i = 0; i < availSpots.length; i++) {
    const move = {};
    move.index = availSpots[i];
    board[availSpots[i]] = player;

    const result = minimax(
      board,
      player === AI ? HUMAN : AI
    );
    move.score = result.score;

    board[availSpots[i]] = null;
    moves.push(move);
  }

  let bestMove;
  if (player === AI) {
    let bestScore = -Infinity;
    moves.forEach((move, i) => {
      if (move.score > bestScore) {
        bestScore = move.score;
        bestMove = i;
      }
    });
  } else {
    let bestScore = Infinity;
    moves.forEach((move, i) => {
      if (move.score < bestScore) {
        bestScore = move.score;
        bestMove = i;
      }
    });
  }

  return moves[bestMove];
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

  winnerText.textContent = !winner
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
  if (moveHistory.length === 0) return;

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
  historyPanel.style.display = "none";
};

