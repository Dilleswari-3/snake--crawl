const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// UI Elements
const gridFillSelect = document.getElementById("gridFill");
const gridColorSelect = document.getElementById("gridColor");
const themeToggle = document.getElementById("themeToggle");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScoreEl = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

// Game Settings
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let currentGridFill = gridFillSelect.value;
let currentGridColor = gridColorSelect.value;

// Snake & Food State
let snake = [];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem("snakeHighScore") || 0;
let gameLoop;
let changingDirection = false;

highScoreEl.textContent = highScore;

// Initialize or Reset Game
function initGame() {
  snake = [
    { x: 10 * gridSize, y: 10 * gridSize },
    { x: 9 * gridSize, y: 10 * gridSize },
    { x: 8 * gridSize, y: 10 * gridSize }
  ];
  dx = gridSize; // Start moving right
  dy = 0;
  score = 0;
  scoreEl.textContent = score;
  gameOverScreen.classList.add("hidden");
  spawnFood();

  clearInterval(gameLoop);
  gameLoop = setInterval(updateGame, 110);
}

// Spawn food on a random grid cell not occupied by the snake
function spawnFood() {
  food.x = Math.floor(Math.random() * tileCount) * gridSize;
  food.y = Math.floor(Math.random() * tileCount) * gridSize;

  for (let part of snake) {
    if (part.x === food.x && part.y === food.y) {
      spawnFood();
      return;
    }
  }
}

// Main Game Loop
function updateGame() {
  changingDirection = false;

  // 1. Calculate new head position
  let newX = snake[0].x + dx;
  let newY = snake[0].y + dy;

  // 2. Wrap around parallel axis when leaving the grid
  if (newX < 0) {
    newX = canvas.width - gridSize; // Exits left -> enters right at same Y
  } else if (newX >= canvas.width) {
    newX = 0; // Exits right -> enters left at same Y
  }

  if (newY < 0) {
    newY = canvas.height - gridSize; // Exits top -> enters bottom at same X
  } else if (newY >= canvas.height) {
    newY = 0; // Exits bottom -> enters top at same X
  }

  const head = { x: newX, y: newY };

  // 3. Check Self Collision Only (walls now wrap around)
  if (checkSelfCollision(head)) {
    endGame();
    return;
  }

  snake.unshift(head);

  // 4. Check if snake ate the food
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;

    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore;
      localStorage.setItem("snakeHighScore", highScore);
    }

    spawnFood();
  } else {
    snake.pop();
  }

  drawEverything();
}

function checkSelfCollision(head) {
  for (let i = 0; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      return true;
    }
  }
  return false;
}

function endGame() {
  clearInterval(gameLoop);
  finalScoreEl.textContent = score;
  gameOverScreen.classList.remove("hidden");
}

// Draw Board, Food, and Snake
function drawEverything() {
  // 1. Inside Grid Fill
  ctx.fillStyle = currentGridFill;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Grid Lines
  ctx.strokeStyle = currentGridColor;
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // 3. Draw Food Item
  ctx.fillStyle = "#ff4d6d";
  ctx.beginPath();
  ctx.arc(
    food.x + gridSize / 2,
    food.y + gridSize / 2,
    gridSize / 2.4,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // 4. Draw Snake (automatically splits across both edges while wrapping!)
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#00ff88" : "#00cc6e";
    ctx.fillRect(part.x + 1, part.y + 1, gridSize - 2, gridSize - 2);
  });
}

// Keyboard Controls (Arrow Keys & WASD)
document.addEventListener("keydown", (event) => {
  if (changingDirection) return;

  const key = event.key.toLowerCase();
  const goingUp = dy === -gridSize;
  const goingDown = dy === gridSize;
  const goingRight = dx === gridSize;
  const goingLeft = dx === -gridSize;

  if ((key === "arrowleft" || key === "a") && !goingRight) {
    dx = -gridSize;
    dy = 0;
    changingDirection = true;
  } else if ((key === "arrowup" || key === "w") && !goingDown) {
    dx = 0;
    dy = -gridSize;
    changingDirection = true;
  } else if ((key === "arrowright" || key === "d") && !goingLeft) {
    dx = gridSize;
    dy = 0;
    changingDirection = true;
  } else if ((key === "arrowdown" || key === "s") && !goingUp) {
    dx = 0;
    dy = gridSize;
    changingDirection = true;
  }
});

// UI Event Listeners
gridFillSelect.addEventListener("change", (e) => {
  currentGridFill = e.target.value;
  drawEverything();
});

gridColorSelect.addEventListener("change", (e) => {
  currentGridColor = e.target.value;
  drawEverything();
});

themeToggle.addEventListener("change", (e) => {
  if (e.target.checked) {
    document.body.classList.replace("light-mode", "dark-mode");
  } else {
    document.body.classList.replace("dark-mode", "light-mode");
  }
});

restartBtn.addEventListener("click", initGame);

// Start the game!
initGame();
