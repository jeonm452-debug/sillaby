const gameBoard = document.getElementById('game-board');
const scoreElement = document.getElementById('score');
const timerElement = document.getElementById('timer');

const numRows = 8;
const numCols = 8;
const numJewelTypes = 6;

let board = [];
let score = 0;
let selectedJewel = null;
let timeLeft = 120;
let timerInterval = null;

function createBoard() {
  do {
    for (let row = 0; row < numRows; row++) {
      board[row] = [];
      for (let col = 0; col < numCols; col++) {
        const jewelType = Math.floor(Math.random() * numJewelTypes) + 1;
        board[row][col] = jewelType;
      }
    }
  } while (checkForInitialMatches());
}

function checkForInitialMatches() {
  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols - 2; col++) {
      if (board[row][col] === board[row][col + 1] && board[row][col] === board[row][col + 2]) {
        return true;
      }
    }
  }
  for (let col = 0; col < numCols; col++) {
    for (let row = 0; row < numRows - 2; row++) {
      if (board[row][col] === board[row + 1][col] && board[row][col] === board[row + 2][col]) {
        return true;
      }
    }
  }
  return false;
}

function drawBoard() {
  gameBoard.innerHTML = '';
  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols; col++) {
      const jewelType = board[row][col];
      const cell = document.createElement('div');
      cell.classList.add('cell', `jewel-${jewelType}`);
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.addEventListener('click', handleJewelClick);
      gameBoard.appendChild(cell);
    }
  }
}

function handleJewelClick(event) {
  if (timeLeft === 0) return;

  const clickedJewel = event.target;
  const row = parseInt(clickedJewel.dataset.row);
  const col = parseInt(clickedJewel.dataset.col);

  if (selectedJewel) {
    const selectedRow = parseInt(selectedJewel.dataset.row);
    const selectedCol = parseInt(selectedJewel.dataset.col);

    if (Math.abs(row - selectedRow) + Math.abs(col - selectedCol) === 1) {
      swapJewels(row, col, selectedRow, selectedCol);
      setTimeout(async () => {
        if (await processMatches()) {
          // Matches were made
        } else {
          swapJewels(row, col, selectedRow, selectedCol); // Swap back
        }
        if (!isMovePossible()) {
          shuffleBoard();
        }
      }, 300);
    }
    selectedJewel.classList.remove('selected');
    selectedJewel = null;
  } else {
    selectedJewel = clickedJewel;
    selectedJewel.classList.add('selected');
  }
}

async function processMatches() {
  let matchesFound = false;
  let chain = 0;
  while (true) {
    const matches = findMatches();
    if (matches.length === 0) {
      break;
    }
    matchesFound = true;
    chain++;
    removeMatches(matches);
    updateScore(matches.length * chain);
    await sleep(300);
    dropJewels();
    await sleep(300);
  }
  return matchesFound;
}

function findMatches() {
  const matches = [];
  // Horizontal
  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols - 2; col++) {
      if (board[row][col] > 0 && board[row][col] === board[row][col + 1] && board[row][col] === board[row][col + 2]) {
        matches.push({ row, col }, { row, col: col + 1 }, { row, col: col + 2 });
      }
    }
  }
  // Vertical
  for (let col = 0; col < numCols; col++) {
    for (let row = 0; row < numRows - 2; row++) {
      if (board[row][col] > 0 && board[row][col] === board[row + 1][col] && board[row][col] === board[row + 2][col]) {
        matches.push({ row, col }, { row: row + 1, col }, { row: row + 2, col });
      }
    }
  }
  return matches;
}

function removeMatches(matches) {
  for (const match of matches) {
    board[match.row][match.col] = 0;
  }
  drawBoard();
}

function dropJewels() {
  for (let col = 0; col < numCols; col++) {
    let emptyRows = [];
    for (let row = numRows - 1; row >= 0; row--) {
      if (board[row][col] === 0) {
        emptyRows.push(row);
      } else if (emptyRows.length > 0) {
        const newRow = emptyRows.shift();
        board[newRow][col] = board[row][col];
        board[row][col] = 0;
        emptyRows.push(row);
      }
    }
    for (const row of emptyRows) {
      board[row][col] = Math.floor(Math.random() * numJewelTypes) + 1;
    }
  }
  drawBoard();
}

function swapJewels(row1, col1, row2, col2) {
  const temp = board[row1][col1];
  board[row1][col1] = board[row2][col2];
  board[row2][col2] = temp;
  drawBoard();
}

function isMovePossible() {
  // Check for horizontal moves
  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols - 1; col++) {
      // Swap with right
      [board[row][col], board[row][col + 1]] = [board[row][col + 1], board[row][col]];
      if (findMatches().length > 0) {
        [board[row][col], board[row][col + 1]] = [board[row][col + 1], board[row][col]]; // Swap back
        return true;
      }
      [board[row][col], board[row][col + 1]] = [board[row][col + 1], board[row][col]]; // Swap back
    }
  }
  // Check for vertical moves
  for (let col = 0; col < numCols; col++) {
    for (let row = 0; row < numRows - 1; row++) {
      // Swap with down
      [board[row][col], board[row + 1][col]] = [board[row + 1][col], board[row][col]];
      if (findMatches().length > 0) {
        [board[row][col], board[row + 1][col]] = [board[row + 1][col], board[row][col]]; // Swap back
        return true;
      }
      [board[row][col], board[row + 1][col]] = [board[row + 1][col], board[row][col]]; // Swap back
    }
  }
  return false;
}

function shuffleBoard() {
  alert("No more moves! Shuffling board...");
  let flatBoard = board.flat();
  flatBoard.sort(() => Math.random() - 0.5);
  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols; col++) {
      board[row][col] = flatBoard[row * numCols + col];
    }
  }
  if (checkForInitialMatches()) {
    shuffleBoard();
  } else {
    drawBoard();
  }
}

function updateScore(points) {
  score += points;
  scoreElement.textContent = score;
}

function startTimer() {
  timerInterval = setInterval(() => {
    timeLeft--;
    timerElement.textContent = timeLeft;
    if (timeLeft === 0) {
      stopTimer();
      alert(`Game Over! Your score is ${score}`);
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

createBoard();
drawBoard();
startTimer();
