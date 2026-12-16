
const login = document.getElementById("login");
const app = document.getElementById("app");
const toast = document.getElementById("toast");

let serverOnline = true;
let hosts = [
  { domain: "example.com", active: true },
  { domain: "panel.example.com", active: true },
  { domain: "test.example.com", active: false }
];

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

document.getElementById("loginBtn").addEventListener("click", () => {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  if (!username || !password) {
    notify("Enter a username and demo password.");
    return;
  }
  login.classList.add("hidden");
  app.classList.remove("hidden");
  notify("Welcome to NEXUS Demo Panel!");
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  app.classList.add("hidden");
  login.classList.remove("hidden");
  document.getElementById("password").value = "";
});

document.querySelectorAll(".nav").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav").forEach(n => n.classList.remove("active"));
    button.classList.add("active");

    document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
    document.getElementById(button.dataset.page).classList.remove("hidden");

    const titles = {
      overview: "Dashboard Overview",
      servers: "Server Control",
      nginx: "Nginx Manager"
    };
    document.getElementById("pageTitle").textContent = titles[button.dataset.page];
  });
});

function updateStatus() {
  const badge = document.getElementById("serverBadge");
  const overview = document.getElementById("overviewStatus");
  badge.textContent = serverOnline ? "● ONLINE" : "● OFFLINE";
  badge.classList.toggle("offline", !serverOnline);
  overview.textContent = serverOnline ? "ONLINE" : "OFFLINE";
  overview.classList.toggle("green", serverOnline);
  document.getElementById("uptime").textContent =
    serverOnline ? "Demo server running" : "Demo server stopped";
}

function serverAction(action) {
  if (action === "start") {
    serverOnline = true;
    notify("Demo server started.");
  } else if (action === "stop") {
    serverOnline = false;
    notify("Demo server stopped.");
  } else if (action === "restart") {
    serverOnline = true;
    notify("Demo server restarted.");
  }
  updateStatus();
}

document.querySelectorAll("[data-action]").forEach(button => {
  button.addEventListener("click", () => serverAction(button.dataset.action));
});

function renderHosts() {
  const list = document.getElementById("hostList");
  list.innerHTML = "";

  hosts.forEach((host, index) => {
    const row = document.createElement("tr");

    const domain = document.createElement("td");
    domain.textContent = host.domain;

    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = host.active ? "host-status" : "host-status off";
    status.textContent = host.active ? "● Active" : "● Disabled";
    statusCell.appendChild(status);

    const actionCell = document.createElement("td");
    const toggle = document.createElement("button");
    toggle.className = "small-btn";
    toggle.textContent = host.active ? "Disable" : "Enable";
    toggle.addEventListener("click", () => {
      hosts[index].active = !hosts[index].active;
      renderHosts();
      notify("Demo host status updated.");
    });

    const remove = document.createElement("button");
    remove.className = "small-btn";
    remove.style.marginLeft = "6px";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      hosts.splice(index, 1);
      renderHosts();
      notify("Demo host deleted.");
    });

    actionCell.append(toggle, remove);
    row.append(domain, statusCell, actionCell);
    list.appendChild(row);
  });
}

document.getElementById("addHost").addEventListener("click", () => {
  const domain = prompt("Enter a demo domain name:");
  if (!domain) return;

  const clean = domain.trim().toLowerCase();
  const valid = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(clean);

  if (!valid) {
    notify("Enter a valid domain, e.g. mysite.com");
    return;
  }
  if (hosts.some(h => h.domain === clean)) {
    notify("This demo domain already exists.");
    return;
  }

  hosts.push({ domain: clean, active: true });
  renderHosts();
  notify("Demo host added.");
});

renderHosts();
updateStatus();
