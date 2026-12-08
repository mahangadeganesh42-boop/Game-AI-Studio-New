
// GAME AI STUDIO - Main JavaScript

function openTool(toolName) {
  const title = document.getElementById("toolTitle");
  const message = document.getElementById("message");
  const prompt = document.getElementById("prompt");

  title.textContent = toolName;

  const descriptions = {
    "AI Game Creator": "Describe your game and click Create Project.",
    "2D Game Studio": "Create and test 2D games.",
    "3D Game Studio": "3D Game Studio selected.",
    "AI Image Generator": "Describe the image you want to create.",
    "Image Editor": "Image Editor selected.",
    "Animation Studio": "Animation Studio selected."
  };

  message.textContent = descriptions[toolName] || "Tool selected.";
  prompt.placeholder = "Describe what you want to create...";
}

function createProject() {
  const prompt = document.getElementById("prompt").value.trim();
  const message = document.getElementById("message");

  if (!prompt) {
    message.textContent = "Please enter a game description first.";
    return;
  }

  if (prompt.toLowerCase().includes("snake")) {
    message.textContent = "Creating your Snake Game...";

    setTimeout(() => {
      showSnakeGame();
      message.textContent = "Snake Game created! Use the arrow buttons to play.";
    }, 300);

    return;
  }

  message.textContent =
    "Your prompt was received. AI generation requires an AI API connection. Try: Create a simple Snake game.";
}

function showSnakeGame() {
  const workspace = document.querySelector(".workspace");

  workspace.innerHTML = `
    <h2>🐍 Snake Game</h2>
    <p>Collect food and avoid hitting the walls or yourself!</p>

    <div style="text-align:center">
      <p id="snakeScore">Score: 0</p>
      <canvas id="snakeCanvas" width="300" height="300"
        style="max-width:100%;background:#101323;border:3px solid #6655ff;border-radius:10px">
      </canvas>

      <div style="margin-top:15px">
        <button onclick="snakeMove('UP')">⬆️</button>
        <br>
        <button onclick="snakeMove('LEFT')">⬅️</button>
        <button onclick="snakeMove('DOWN')">⬇️</button>
        <button onclick="snakeMove('RIGHT')">➡️</button>
      </div>

      <p id="snakeMessage">Game Started!</p>
      <button onclick="startSnakeGame()">🔄 Restart Game</button>
      <button onclick="location.reload()">🏠 Home</button>
    </div>
  `;

  startSnakeGame();
}

let snakeTimer;
let snake;
let food;
let snakeDirection;
let snakeScore;
let snakeGameOver;

function startSnakeGame() {
  clearInterval(snakeTimer);

  snake = [{x: 7, y: 7}, {x: 6, y: 7}, {x: 5, y: 7}];
  food = {x: 12, y: 10};
  snakeDirection = "RIGHT";
  snakeScore = 0;
  snakeGameOver = false;

  document.getElementById("snakeScore").textContent = "Score: 0";
  document.getElementById("snakeMessage").textContent = "Game Started!";

  drawSnake();

  snakeTimer = setInterval(moveSnake, 160);
}

function snakeMove(direction) {
  const opposite = {
    UP: "DOWN",
    DOWN: "UP",
    LEFT: "RIGHT",
    RIGHT: "LEFT"
  };

  if (opposite[direction] !== snakeDirection) {
    snakeDirection = direction;
  }
}

function moveSnake() {
  if (snakeGameOver) return;

  const head = {...snake[0]};

  if (snakeDirection === "UP") head.y--;
  if (snakeDirection === "DOWN") head.y++;
  if (snakeDirection === "LEFT") head.x--;
  if (snakeDirection === "RIGHT") head.x++;

  if (
    head.x < 0 || head.x >= 15 ||
    head.y < 0 || head.y >= 15 ||
    snake.some(part => part.x === head.x && part.y === head.y)
  ) {
    snakeGameOver = true;
    clearInterval(snakeTimer);
    document.getElementById("snakeMessage").textContent =
      "Game Over! Press Restart to play again.";
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    snakeScore += 10;
    document.getElementById("snakeScore").textContent =
      "Score: " + snakeScore;

    food = {
      x: Math.floor(Math.random() * 15),
      y: Math.floor(Math.random() * 15)
    };
  } else {
    snake.pop();
  }

  drawSnake();
}

function drawSnake() {
  const canvas = document.getElementById("snakeCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const size = 20;

  ctx.clearRect(0, 0, 300, 300);

  ctx.fillStyle = "#101323";
  ctx.fillRect(0, 0, 300, 300);

  ctx.fillStyle = "#ff5252";
  ctx.fillRect(food.x * size, food.y * size, size - 2, size - 2);

  ctx.fillStyle = "#39e879";

  snake.forEach(part => {
    ctx.fillRect(part.x * size, part.y * size, size - 2, size - 2);
  });
}

document.addEventListener("keydown", event => {
  const keys = {
    ArrowUp: "UP",
    ArrowDown: "DOWN",
    ArrowLeft: "LEFT",
    ArrowRight: "RIGHT"
  };

  if (keys[event.key]) {
    event.preventDefault();
    snakeMove(keys[event.key]);
  }
});
window.addEventListener("load", function() {
  document.getElementById("message").textContent =
    "JavaScript Loaded Successfully!";
});
