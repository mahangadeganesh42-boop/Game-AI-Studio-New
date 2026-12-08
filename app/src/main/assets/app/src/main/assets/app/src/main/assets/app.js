
const STORAGE_KEY = "gameAIStudioProjects";

function openTool(toolName) {
  document.getElementById("toolTitle").textContent = toolName;

  document.getElementById("message").textContent =
    toolName + " selected. Describe your project below.";
}

function getProjects() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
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
    id: Date.now(),
    name: selectedTool,
    description: prompt,
    createdAt: new Date().toISOString()
  };

  const projects = getProjects();
  projects.push(project);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    message.textContent =
      "Project saved successfully! Total projects: " + projects.length;
    document.getElementById("prompt").value = "";
  } catch (error) {
    message.textContent = "Project could not be saved. Storage may be full.";
  }
}

function showSavedProjects() {
  const projects = getProjects();

  if (projects.length === 0) {
    alert("No saved projects found.");
    return;
  }

  const projectNames = projects.map((project, index) =>
    (index + 1) + ". " + project.name + " - " + project.description
  );

  alert(projectNames.join("\n\n"));
}
