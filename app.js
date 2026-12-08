
// GAME AI STUDIO - Gemini AI Integration

let selectedTool = "Your Workspace";

function openTool(toolName) {
  selectedTool = toolName;

  document.getElementById("toolTitle").textContent = toolName;

  document.getElementById("message").textContent =
    toolName + " selected. Describe your project below.";

  const promptBox = document.getElementById("prompt");

  if (promptBox) {
    promptBox.value = "";
    promptBox.placeholder =
      "Describe what you want to create...";
  }

  const preview = document.getElementById("gamePreview");
  if (preview) preview.remove();
}

function saveProject(toolName, description) {
  const project = {
    name: toolName,
    description: description,
    createdAt: new Date().toISOString()
  };

  let projects = [];

  try {
    projects =
      JSON.parse(localStorage.getItem("gameAIProjects")) || [];
  } catch (error) {
    projects = [];
  }

  projects.push(project);

  try {
    localStorage.setItem(
      "gameAIProjects",
      JSON.stringify(projects)
    );
  } catch (error) {
    console.log("Project could not be saved:", error);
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
      "Please describe your game or project first.";
    return;
  }

  saveProject(toolName, prompt);

  // Gemini AI Game Creator
  if (toolName === "AI Game Creator") {

    if (
      !window.AndroidGemini ||
      typeof window.AndroidGemini.generate !== "function"
    ) {
      message.textContent =
        "Gemini connection is not available. Please use the Android app.";
      return;
    }

    const preview = document.getElementById("gamePreview");
    if (preview) preview.remove();

    message.textContent =
      "Gemini AI is creating your game. Please wait...";

    const aiPrompt = `
You are the game developer inside GAME AI STUDIO.

Create a complete playable game based on this user description:

${prompt}

IMPORTANT REQUIREMENTS:
1. Return a complete standalone HTML document.
2. Include HTML, CSS and JavaScript in the same document.
3. Make the game fully playable, not just a design.
4. Make it responsive for Android mobile screens.
5. Add touch controls when needed.
6. Add keyboard controls when useful.
7. Include score, restart and game-over features when suitable.
8. Use attractive game graphics and styling.
9. Do not use external libraries, external images or CDN links.
10. Do not explain the code outside the HTML.
11. Do not use Markdown code fences.
12. Return only the complete HTML document.
`;

    try {
      window.AndroidGemini.generate(aiPrompt);
    } catch (error) {
      message.textContent =
        "Gemini error: " + error.message;
    }

    return;
  }

  message.textContent =
    "Project saved successfully! Total saved projects: " +
    getProjectCount();
}

function getProjectCount() {
  try {
    const projects =
      JSON.parse(localStorage.getItem("gameAIProjects")) || [];
    return projects.length;
  } catch (error) {
    return 0;
  }
}

// Gemini successful response
window.onGeminiResponse = function(response) {

  const message = document.getElementById("message");

  if (!response || !response.trim()) {
    message.textContent =
      "Gemini returned an empty response. Please try again.";
    return;
  }

  let html = response.trim();

  // Remove Markdown code fences if Gemini adds them
  html = html.replace(/^```(?:html)?\s*/i, "");
  html = html.replace(/\s*```$/, "");

  if (!/<html[\s>]|<!doctype html/i.test(html)) {
    message.textContent =
      "Gemini response was not a complete HTML game. Please try again.";
    return;
  }

  let preview = document.getElementById("gamePreview");

  if (!preview) {
    preview = document.createElement("div");
    preview.id = "gamePreview";

    document.querySelector(".workspace").appendChild(preview);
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

  const restartButton = document.createElement("button");
  restartButton.textContent = "🔄 Restart Game";

  restartButton.onclick = function() {
    iframe.srcdoc = html;
  };

  preview.appendChild(heading);
  preview.appendChild(iframe);
  preview.appendChild(restartButton);

  message.textContent =
    "Game created successfully! Enjoy playing your game.";
};

// Gemini error response
window.onGeminiError = function(error) {

  document.getElementById("message").textContent =
    "Gemini Error: " + (error || "Something went wrong. Please try again.");
};

// App loaded
window.addEventListener("load", function() {

  const message = document.getElementById("message");

  if (message) {
    message.textContent =
      "GAME AI STUDIO loaded successfully!";
  }
});
