const API_BASE = "http://localhost:5000/api";

let gamesCache = [];
let editingId = null;

const els = {
  banner: document.getElementById("adminBanner"),
  searchInput: document.getElementById("searchInput"),
  addGameBtn: document.getElementById("addGameBtn"),
  tableBody: document.getElementById("adminTableBody"),
  formHeading: document.getElementById("formHeading"),
  gameForm: document.getElementById("gameForm"),
  fTitle: document.getElementById("fTitle"),
  fGenre: document.getElementById("fGenre"),
  fYear: document.getElementById("fYear"),
  fMinSpecs: document.getElementById("fMinSpecs"),
  fRecSpecs: document.getElementById("fRecSpecs"),
  fDemoFps: document.getElementById("fDemoFps"),
  cancelBtn: document.getElementById("cancelBtn"),
  logoutBtn: document.getElementById("logoutBtn"),
};

function showBanner(msg) {
  if (!msg) {
    els.banner.classList.remove("show");
    return;
  }
  els.banner.textContent = msg;
  els.banner.classList.add("show");
}

function resetForm() {
  editingId = null;
  els.formHeading.textContent = "Add or edit form";
  els.gameForm.reset();
}

function parseSpecTriplet(raw, fallbackCpu, fallbackGpu, fallbackRam) {
  const parts = (raw || "").split("/").map((p) => p.trim());
  const cpu = parseInt(parts[0], 10) || fallbackCpu;
  const gpu = parts[1] || fallbackGpu;
  const ram = parseInt(parts[2], 10) || fallbackRam;
  return { cpu, gpu, ram };
}

function parseDemoFps(raw) {
  const parts = (raw || "").split("|").map((p) => p.trim());
  if (parts.length >= 2) {
    return { demo_url: parts[0], base_fps: parseInt(parts[1], 10) || 60 };
  }
  const fpsOnly = parseInt(parts[0], 10);
  if (!Number.isNaN(fpsOnly)) {
    return { demo_url: "", base_fps: fpsOnly };
  }
  return { demo_url: parts[0] || "", base_fps: 60 };
}

async function fetchGames(query = "") {
  const url = query
    ? `${API_BASE}/admin/games?q=${encodeURIComponent(query)}`
    : `${API_BASE}/admin/games`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to load games");
  const data = await res.json();
  gamesCache = data.games;
  renderTable();
}

function renderTable() {
  els.tableBody.innerHTML = gamesCache
    .map(
      (g) => `
      <tr>
        <td class="mono">${g.game_id}</td>
        <td>${g.title}</td>
        <td>${g.genre}</td>
        <td class="mono">${g.min_gpu}</td>
        <td class="mono">${g.rec_gpu}</td>
        <td>
          <button class="action-link" data-edit="${g.game_id}">Edit</button>
          |
          <button class="action-link" data-delete="${g.game_id}">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");

  els.tableBody.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => startEdit(btn.dataset.edit));
  });
  els.tableBody.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => deleteGame(btn.dataset.delete));
  });
}

function startEdit(gameId) {
  const g = gamesCache.find((item) => item.game_id === gameId);
  if (!g) return;
  editingId = g.game_id;
  els.formHeading.textContent = `Editing ${g.game_id} — ${g.title}`;
  els.fTitle.value = g.title;
  els.fGenre.value = g.genre;
  els.fYear.value = g.release_year;
  els.fMinSpecs.value = `${g.min_cpu_score} / ${g.min_gpu} / ${g.min_ram_gb}`;
  els.fRecSpecs.value = `${g.rec_cpu_score} / ${g.rec_gpu} / ${g.rec_ram_gb}`;
  els.fDemoFps.value = `${g.demo_url || "https://cdn.checkyospecs.io/demo.mp4"} | ${g.base_fps}`;
  els.fTitle.focus();
}

async function deleteGame(gameId) {
  const res = await fetch(`${API_BASE}/admin/games/${gameId}`, { method: "DELETE" });
  if (!res.ok) {
    showBanner(`Failed to delete ${gameId}`);
    return;
  }
  showBanner(`Deleted game ${gameId}`);
  if (editingId === gameId) resetForm();
  await fetchGames(els.searchInput.value.trim());
}

els.gameForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const minParsed = parseSpecTriplet(els.fMinSpecs.value, 5000, "GTX 1050", 8);
  const recParsed = parseSpecTriplet(els.fRecSpecs.value, 9000, "RTX 2060", 16);
  const demoParsed = parseDemoFps(els.fDemoFps.value);

  const payload = {
    title: els.fTitle.value.trim(),
    genre: els.fGenre.value.trim(),
    release_year: parseInt(els.fYear.value, 10) || 2025,
    min_cpu_score: minParsed.cpu,
    min_gpu: minParsed.gpu,
    min_ram_gb: minParsed.ram,
    rec_cpu_score: recParsed.cpu,
    rec_gpu: recParsed.gpu,
    rec_ram_gb: recParsed.ram,
    demo_url: demoParsed.demo_url,
    base_fps: demoParsed.base_fps,
  };

  const url = editingId ? `${API_BASE}/admin/games/${editingId}` : `${API_BASE}/admin/games`;
  const method = editingId ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    showBanner("Failed to save game");
    return;
  }
  showBanner(editingId ? `Updated ${editingId}` : `Added "${payload.title}"`);
  resetForm();
  await fetchGames(els.searchInput.value.trim());
});

els.addGameBtn.addEventListener("click", () => {
  resetForm();
  els.fTitle.focus();
});

els.cancelBtn.addEventListener("click", resetForm);

els.searchInput.addEventListener("input", () => {
  fetchGames(els.searchInput.value.trim());
});

els.logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("checkyospecs_user");
  window.location.href = "index.html";
});

(async function init() {
  try {
    await fetchGames();
  } catch (err) {
    showBanner("Could not reach Flask backend at http://localhost:5000. Run: python backend/app.py");
  }
})();
