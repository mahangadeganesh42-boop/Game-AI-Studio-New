
function openTool(toolName) {
  document.getElementById("toolTitle").textContent = toolName;

  document.getElementById("message").textContent =
    toolName + " selected. Describe your project below.";
}

function createProject() {
  const prompt = document.getElementById("prompt").value.trim();
  const message = document.getElementById("message");

  if (!prompt) {
    message.textContent = "Please describe your game or project first.";
    return;
  }

  const selectedTool = document.getElementById("toolTitle").textContent;

  const project = {
    name: selectedTool,
    description: prompt,
    createdAt: new Date().toISOString()
  };

  let projects = [];

  try {
    projects = JSON.parse(localStorage.getItem("gameAIProjects")) || [];
  } catch (error) {
    projects = [];
  }

  projects.push(project);

  localStorage.setItem("gameAIProjects", JSON.stringify(projects));

  message.textContent =
    "Project saved successfully! Total saved projects: " + projects.length;
}
document.getElementById("message").textContent = "JavaScript Loaded Successfully!";
