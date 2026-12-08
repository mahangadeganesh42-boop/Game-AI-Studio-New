
// GAME AI STUDIO - Gemini AI + Existing Snake Game

let snakeTimer;
let snake;
let food;
let snakeDirection;
let snakeScore;
let snakeGameOver;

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

  message.textContent =
    descriptions[toolName] || "Tool selected.";

  prompt.placeholder = "Describe what you want to create...";

  const oldPreview = document.getElementById("gamePreview");
  if (oldPreview) oldPreview.remove();
}

function saveProject(toolName, description) {
  let projects = [];

  try {
    projects =
      JSON.parse(localStorage.getItem("gameAIProjects")) || [];
  } catch (error) {
    projects = [];
  }

  projects.push({
    name: toolName,
    description: description,
    createdAt: new Date().toISOString()
  });

  try {
    localStorage.setItem(
      "gameAIProjects",
      JSON.stringify(projects)
    );
  } catch (error) {
    console.log("Project save error:", error);
  }

  return projects.length;
}

function createProject() {
  const prompt =
    document.getElementById("prompt").value.trim();

  const message = document.getElementById("message");

  const toolName =
    document.getElementById("toolTitle").textContent;

  if (!prompt) {
    message.textContent =
      "Please enter a game description first.";
    return;
  }

  // Existing Snake Game preserved
  if (prompt.toLowerCase().includes("snake")) {
    message.textContent = "Creating your Snake Game...";

    setTimeout(() => {
      showSnakeGame();
    }, 300);

    return;
  }

  const total = saveProject(toolName, prompt);

  // Gemini connection for AI Game Creator
  if (toolName === "AI Game Creator") {

    if (
      !window.AndroidGemini ||
      typeof window.AndroidGemini.generate !== "function"
    ) {
      message.textContent =
        "Gemini connection unavailable. Please open the Android APK.";
      return;
    }

    message.textContent =
      "Gemini AI is creating your game. Please wait...";

    const oldPreview = document.getElementById("gamePreview");
    if (oldPreview) oldPreview.remove();

    const aiPrompt = `
You are the professional game developer of GAME AI STUDIO.

Create a complete playable game based on this description:

${prompt}

REQUIREMENTS:
1. Return a complete HTML document.
2. Include HTML, CSS and JavaScript together.
3. Make the game fully playable.
4. Make it responsive for Android mobile screens.
5. Add touch controls when needed.
6. Add keyboard controls when useful.
7. Include score and restart features when appropriate.
8. Use attractive graphics and styling.
9. Do not use external libraries or CDN links.
10. Do not use external images.
11. Do not explain the code.
12. Do not use Markdown code fences.
13. Return only the complete HTML document.
`;

    try {
      window.AndroidGemini.generate(aiPrompt);
    } catch (error) {
      message.textContent =
        "Gemini Error: " + error.message;
    }

    return;
  }

  message.textContent =
    "Project saved successfully! Total saved projects: " +
    total +
    ". AI connection for this tool is coming soon.";
}

// Existing Snake Game
function showSnakeGame() {
  const workspace = document.querySelector(".workspace");

  workspace.innerHTML = `
    <h2>🐍 Snake Game</h2>
    <p>Collect food and avoid hitting the walls or yourself!</p>

    <div style="text-align:center">
      <p id="snakeScore">Score: 0</p>

      <canvas id="snakeCanvas"
        width="300"
        height="300"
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

function startSnakeGame() {
  clearInterval(snakeTimer);

  snake = [
    {x: 7, y: 7},
    {x: 6, y: 7},
    {x: 5, y: 7}
  ];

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
  ctx.fillRect(
    food.x * size,
    food.y * size,
    size - 2,
    size - 2
  );

  ctx.fillStyle = "#39e879";

  snake.forEach(part => {
    ctx.fillRect(
      part.x * size,
      part.y * size,
      size - 2,
      size - 2
    );
  });
}

// Keyboard controls for Snake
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

// Gemini successful response
window.onGeminiResponse = function(response) {
  const message = document.getElementById("message");

  if (!response || !response.trim()) {
    message.textContent = "Gemini returned an empty response.";
    return;
  }

  let html = response.trim();

  html = html.replace(/^```(?:html)?\s*/i, "");
  html = html.replace(/\s*```$/, "");

  if (!/<html[\s>]|<!doctype html/i.test(html)) {
    message.textContent =
      "Gemini did not return a complete HTML game. Please try again.";
    return;
  }

  const workspace = document.querySelector(".workspace");

  let preview = document.getElementById("gamePreview");

  if (!preview) {
    preview = document.createElement("div");
    preview.id = "gamePreview";
    workspace.appendChild(preview);
  }

  preview.innerHTML = "";

  const heading = document.createElement("h2");
  heading.textContent = "🎮 Your AI Generated Game";

  const iframe = document.createElement("iframe");

  iframe.title = "AI Generated Game";
  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.style.width = "100%";
  iframe.style.height = "550px";
  iframe.style.border = "2px solid #6655ff";
  iframe.style.borderRadius = "12px";
  iframe.style.background = "#ffffff";

  iframe.srcdoc = html;

  const restart = document.createElement("button");
  restart.textContent = "🔄 Restart Game";

  restart.onclick = function() {
    iframe.srcdoc = html;
  };

  preview.appendChild(heading);
  preview.appendChild(iframe);
  preview.appendChild(restart);

  message.textContent =
    "Game created successfully! Enjoy playing your game.";
};

// Gemini error response
window.onGeminiError = function(error) {
  document.getElementById("message").textContent =
    "Gemini Error: " + (error || "Something went wrong.");
};

// App loaded
window.addEventListener("load", function() {
  const message = document.getElementById("message");

  if (message) {
    message.textContent =
      "GAME AI STUDIO loaded successfully!";
  }
});
