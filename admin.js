document.addEventListener("DOMContentLoaded", () => {
  const loginBox = document.getElementById("loginBox");
  const dashboard = document.getElementById("dashboard");
  const passwordInput = document.getElementById("adminPassword");
  const loginButton = document.getElementById("adminLoginButton");
  const message = document.getElementById("adminMessage");
  const table = document.getElementById("resultTable");
  const total = document.getElementById("totalStudents");
  const refresh = document.getElementById("refreshResults");
  const logout = document.getElementById("adminLogout");

  const showMessage = (text) => { if (message) message.textContent = text; };

  async function loadResults() {
    showMessage("Loading results from Google Sheets...");
    try {
      const response = await fetch("/api/admin-data", { credentials: "same-origin" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load results.");
      const rows = Array.isArray(data.results) ? data.results : [];
      total.textContent = rows.length;
      table.replaceChildren();
      rows.forEach((item) => {
        const tr = document.createElement("tr");
        [item.name, item.class, item.subject, item.score + "/" + item.total, item.percentage + "%", item.status]
          .forEach((value) => {
            const td = document.createElement("td");
            td.textContent = value == null ? "" : String(value);
            tr.appendChild(td);
          });
        table.appendChild(tr);
      });
      showMessage(rows.length ? "Results loaded successfully." : "No results have been submitted yet.");
    } catch (error) {
      showMessage(error.message);
    }
  }

  async function login() {
    showMessage("Checking password...");
    try {
      const response = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: passwordInput.value })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed.");
      loginBox.hidden = true;
      dashboard.hidden = false;
      passwordInput.value = "";
      await loadResults();
    } catch (error) {
      showMessage(error.message);
    }
  }

  loginButton?.addEventListener("click", login);
  passwordInput?.addEventListener("keydown", (event) => { if (event.key === "Enter") login(); });
  refresh?.addEventListener("click", loadResults);
  logout?.addEventListener("click", () => {
    fetch("/api/admin-logout", { method: "POST", credentials: "same-origin" }).finally(() => location.reload());
  });
});