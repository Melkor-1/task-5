const tbody = document.getElementById("myProjects");
const form = document.getElementById("projectForm");

async function loadProjects() {
  const res = await fetch("/api/projects", { credentials: "same-origin" });

  if (!res.ok) {
    window.location.href = "index.html";
    return;
  }

  const projects = await res.json();
  tbody.innerHTML = "";

  projects.forEach(p => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${p.title}</td>
      <td style="color: green; font-weight: 600;">${p.status}</td>
    `;
    tbody.appendChild(row);
  });
}

loadProjects();

form.addEventListener("submit", async e => {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();

  if (!title || !description) {
    alert("Please fill all fields");
    return;
  }

  const res = await fetch("/api/projects", {
    credentials: "same-origin",
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description })
  });

  if (!res.ok) {
    alert("Submission failed");
    return;
  }

  form.reset();
  loadProjects();
});

async function logout() {
  await fetch("/api/logout", { credentials: "same-origin", method: "POST" });
  window.location.href = "index.html";
}
