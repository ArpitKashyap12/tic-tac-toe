const cells = document.querySelectorAll("[data-cell]");
const message = document.getElementById("message");
const winnerText = document.getElementById("winnerText");
const restartBtn = document.getElementById("restartBtn");
const undoBtn = document.getElementById("undoBtn");
const historyBtn = document.getElementById("historyBtn");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

let isOTurn = false;
let moveHistory = [];

const winningCombinations = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

startGame();

function startGame() {
  isOTurn = false;
  moveHistory = [];
  cells.forEach(cell => {
    cell.classList.remove("x", "o");
    cell.innerHTML = "";
    cell.addEventListener("click", handleClick, { once: true });
  });
  message.style.display = "none";
}

function handleClick(e) {
  const cell = e.target;
  const currentClass = isOTurn ? "o" : "x";

  placeMark(cell, currentClass);
  moveHistory.push({ cell, player: currentClass });

  // ✅ CHECK WIN USING CURRENT CLASS
  if (checkWin(currentClass)) {
    endGame(currentClass);
  } else if (isDraw()) {
    endGame(null);
  } else {
    isOTurn = !isOTurn;
  }
}

function placeMark(cell, currentClass) {
  cell.classList.add(currentClass);

  const img = document.createElement("img");
  img.src = currentClass === "x" ? "Frog.png" : "Beetle.png"; // ✅ FIXED
  img.alt = currentClass.toUpperCase();
  img.style.width = "70%";
  img.style.height = "70%";
  cell.appendChild(img);
}

function checkWin(currentClass) {
  return winningCombinations.some(combination =>
    combination.every(index =>
      cells[index].classList.contains(currentClass)
    )
  );
}

function isDraw() {
  return [...cells].every(cell =>
    cell.classList.contains("x") || cell.classList.contains("o")
  );
}

function endGame(winnerClass) {
  let resultText;

  if (!winnerClass) {
    resultText = "It's a Draw! 🤝";
  } else {
    resultText =
      winnerClass === "x"
        ? "Frog 🐸 Wins! 🎉"
        : "Beetle 🪲 Wins! 🎉";
  }

  winnerText.textContent = resultText;
  message.style.display = "block";

  // History
  const li = document.createElement("li");
  li.textContent = resultText;
  historyList.appendChild(li);

  setTimeout(startGame, 800);
}

// Restart
restartBtn.addEventListener("click", startGame);

// Undo
undoBtn.addEventListener("click", () => {
  if (moveHistory.length === 0) return;

  const lastMove = moveHistory.pop();
  lastMove.cell.classList.remove("x", "o");
  lastMove.cell.innerHTML = "";
  lastMove.cell.addEventListener("click", handleClick, { once: true });

  isOTurn = lastMove.player === "o";
});

// History toggle
historyBtn.addEventListener("click", () => {
  historyPanel.style.display =
    historyPanel.style.display === "block" ? "none" : "block";
});

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  historyList.innerHTML = "";
  historyPanel.style.display = "none";
});
