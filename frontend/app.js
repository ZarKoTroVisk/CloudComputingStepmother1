const API_BASE = "http://localhost:5000/api";

const state = {
  cpu: "Ryzen 3",
  gpu: "GTX 1650",
  ram: "8 GB",
  genre: "All",
  page: 1,
  totalPages: 1,
  games: [],
  selectedGameId: null,
  currentDetail: null,
  playing: false,
  playTimer: null,
  demoSec: 14,
};

const els = {
  headerNav: document.getElementById("headerNav"),
  apiBanner: document.getElementById("apiBanner"),
  cpuSelect: document.getElementById("cpuSelect"),
  gpuSelect: document.getElementById("gpuSelect"),
  ramSelect: document.getElementById("ramSelect"),
  genreSelect: document.getElementById("genreSelect"),
  checkBtn: document.getElementById("checkBtn"),
  queryMeta: document.getElementById("queryMeta"),
  gamesList: document.getElementById("gamesList"),
  pagination: document.getElementById("pagination"),
  detailRigLabel: document.getElementById("detailRigLabel"),
  specTableBody: document.getElementById("specTableBody"),
  verdictBar: document.getElementById("verdictBar"),
  verdictTitle: document.getElementById("verdictTitle"),
  verdictTier: document.getElementById("verdictTier"),
  demoPreset: document.getElementById("demoPreset"),
  demoFps: document.getElementById("demoFps"),
  demoCaption: document.getElementById("demoCaption"),
  playDemoBtn: document.getElementById("playDemoBtn"),
  scrubFill: document.getElementById("scrubFill"),
  timeCurrent: document.getElementById("timeCurrent"),
  timeTotal: document.getElementById("timeTotal"),
};

function renderAuthNav() {
  const raw = localStorage.getItem("checkyospecs_user");
  const baseLinks = `
    <a href="index.html" class="nav-active">Home</a>
    <a href="profiles.html">Team Profiles</a>
  `;
  if (!raw) {
    els.headerNav.innerHTML = `${baseLinks}<a href="login.html">Login</a>`;
    return;
  }
  const user = JSON.parse(raw);
  const adminLink = user.role === "admin" ? `<a href="admin.html">Admin dashboard</a>` : "";
  els.headerNav.innerHTML = `
    ${baseLinks}
    <span>${user.email}</span>
    ${adminLink}
    <button class="link-btn" id="logoutBtn">Logout</button>
  `;
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("checkyospecs_user");
    renderAuthNav();
  });
}

function showBanner(msg) {
  if (!msg) {
    els.apiBanner.classList.remove("show");
    return;
  }
  els.apiBanner.textContent = msg;
  els.apiBanner.classList.add("show");
}

function populateSelect(selectEl, items, selectedValue, labelKey = null) {
  selectEl.innerHTML = items
    .map((item) => {
      const val = labelKey ? item[labelKey] : item;
      const sel = val === selectedValue ? "selected" : "";
      return `<option value="${val}" ${sel}>${val}</option>`;
    })
    .join("");
}

async function loadSpecs() {
  const res = await fetch(`${API_BASE}/specs`);
  if (!res.ok) throw new Error("Failed to load hardware specs");
  const data = await res.json();

  state.cpu = data.defaults.cpu;
  state.gpu = data.defaults.gpu;
  state.ram = data.defaults.ram;
  state.genre = data.defaults.genre;

  populateSelect(els.cpuSelect, data.cpus, state.cpu, "model_name");
  populateSelect(els.gpuSelect, data.gpus, state.gpu, "model_name");
  populateSelect(els.ramSelect, data.rams, state.ram, "model_name");
  populateSelect(els.genreSelect, data.genres, state.genre);
}

async function loadGames(page = 1) {
  state.cpu = els.cpuSelect.value;
  state.gpu = els.gpuSelect.value;
  state.ram = els.ramSelect.value;
  state.genre = els.genreSelect.value;
  state.page = page;

  const t0 = performance.now();
  const params = new URLSearchParams({
    cpu: state.cpu,
    gpu: state.gpu,
    ram: state.ram,
    genre: state.genre,
    page: String(state.page),
    limit: "10",
  });

  const res = await fetch(`${API_BASE}/games?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch supported games");
  const data = await res.json();
  const elapsed = ((performance.now() - t0) / 1000).toFixed(2);

  state.games = data.games;
  state.totalPages = data.total_pages;
  els.queryMeta.textContent = `Showing ${data.total} supported game(s) • Loaded in ${elapsed}s`;

  renderGamesList();
  renderPagination();

  // Immediately select the first game so Section 3 updates right away
  if (state.games.length > 0) {
    const keepCurrent = state.games.some((g) => g.game_id === state.selectedGameId);
    const targetId = keepCurrent ? state.selectedGameId : state.games[0].game_id;
    await selectGame(targetId);
  } else {
    state.selectedGameId = null;
    els.gamesList.innerHTML = `<div class="game-row"><span class="game-row-title" style="color: var(--text-muted)">No supported games match this hardware & genre filter.</span></div>`;
  }
}

function renderGamesList() {
  els.gamesList.innerHTML = state.games
    .map((g) => {
      const activeClass = g.game_id === state.selectedGameId ? "active" : "";
      const tierClass = g.tier.toLowerCase();
      return `
        <div class="game-row ${activeClass}" data-game-id="${g.game_id}">
          <div class="game-row-left">
            <span class="game-row-title">${g.title}</span>
            <span class="genre-pill">${g.genre}</span>
          </div>
          <span class="tier-badge ${tierClass}">${g.tier}</span>
        </div>
      `;
    })
    .join("");

  els.gamesList.querySelectorAll(".game-row[data-game-id]").forEach((row) => {
    row.addEventListener("click", () => {
      selectGame(row.dataset.gameId);
    });
  });
}

function renderPagination() {
  const pages = Math.max(1, state.totalPages);
  let html = `<button class="page-btn" id="prevPage" ${state.page <= 1 ? "disabled" : ""}>&lt; Prev</button>`;
  for (let p = 1; p <= pages; p++) {
    html += `<button class="page-btn ${p === state.page ? "active" : ""}" data-page="${p}">${p}</button>`;
  }
  html += `<button class="page-btn" id="nextPage" ${state.page >= pages ? "disabled" : ""}>Next &gt;</button>`;
  els.pagination.innerHTML = html;

  document.getElementById("prevPage").addEventListener("click", () => loadGames(state.page - 1));
  document.getElementById("nextPage").addEventListener("click", () => loadGames(state.page + 1));
  els.pagination.querySelectorAll("[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => loadGames(Number(btn.dataset.page)));
  });
}

function statusClassAndMark(status) {
  if (status === "rec") return { cls: "spec-pass", mark: "✓" };
  if (status === "min") return { cls: "spec-min", mark: "~" };
  return { cls: "spec-fail", mark: "✗" };
}

async function selectGame(gameId) {
  state.selectedGameId = gameId;
  stopDemoPlayback();

  // Immediately highlight selected row in Section 2
  els.gamesList.querySelectorAll(".game-row").forEach((row) => {
    row.classList.toggle("active", row.dataset.gameId === gameId);
  });

  // Fetch exact spec comparison + FPS + performance demo via HTTP
  const params = new URLSearchParams({
    cpu: state.cpu,
    gpu: state.gpu,
    ram: state.ram,
  });
  const res = await fetch(`${API_BASE}/games/${gameId}?${params.toString()}`);
  if (!res.ok) return;
  const detail = await res.json();
  state.currentDetail = detail;

  renderGameDetail(detail);
}

function renderGameDetail(detail) {
  const { cpu, gpu, ram } = detail.comparison;
  const cpuM = statusClassAndMark(cpu.status);
  const gpuM = statusClassAndMark(gpu.status);
  const ramM = statusClassAndMark(ram.status);

  els.detailRigLabel.textContent = `${state.cpu} • ${state.gpu} • ${state.ram}`;

  els.specTableBody.innerHTML = `
    <tr>
      <td>CPU Score</td>
      <td class="mono">${cpu.minimum.toLocaleString()}</td>
      <td class="mono">${cpu.recommended.toLocaleString()}</td>
      <td class="mono ${cpuM.cls}">${cpu.user.toLocaleString()} ${cpuM.mark}</td>
    </tr>
    <tr>
      <td>GPU Score</td>
      <td class="mono">${gpu.minimum.toLocaleString()}</td>
      <td class="mono">${gpu.recommended.toLocaleString()}</td>
      <td class="mono ${gpuM.cls}">${gpu.user.toLocaleString()} ${gpuM.mark}</td>
    </tr>
    <tr>
      <td>RAM</td>
      <td class="mono">${ram.minimum} GB</td>
      <td class="mono">${ram.recommended} GB</td>
      <td class="mono ${ramM.cls}">${ram.user} GB ${ramM.mark}</td>
    </tr>
  `;

  // Update bottom verdict bar
  const isMin = detail.tier === "Minimum";
  els.verdictBar.classList.toggle("minimum", isMin);
  els.verdictTitle.textContent = detail.title;
  els.verdictTier.textContent = `${detail.tier} • ~${detail.estimated_fps} avg FPS`;

  // Update right card: Performance Demo Preview
  els.demoPreset.textContent = `${detail.resolution} • ${detail.preset} Preset`;
  els.demoFps.textContent = `LIVE: ${detail.estimated_fps} FPS`;
  els.demoFps.classList.toggle("minimum", isMin);
  els.demoCaption.textContent = `${detail.title} — Gameplay Benchmark Illustration / Clip`;
  state.demoSec = 14;
  els.timeCurrent.textContent = "0:14";
  els.timeTotal.textContent = detail.duration || "0:45";
  els.scrubFill.style.width = "31%";
}

function stopDemoPlayback() {
  state.playing = false;
  if (state.playTimer) {
    clearInterval(state.playTimer);
    state.playTimer = null;
  }
  els.playDemoBtn.innerHTML = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M8 5.5L19 12L8 18.5V5.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </svg>
  `;
}

function toggleDemoPlayback() {
  if (!state.currentDetail) return;
  if (state.playing) {
    stopDemoPlayback();
    return;
  }
  state.playing = true;
  els.playDemoBtn.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="6" y="5" width="4" height="14" rx="1" stroke="currentColor" stroke-width="2"/>
      <rect x="14" y="5" width="4" height="14" rx="1" stroke="currentColor" stroke-width="2"/>
    </svg>
  `;
  const baseFps = state.currentDetail.estimated_fps;
  state.playTimer = setInterval(() => {
    state.demoSec = (state.demoSec + 1) % 46;
    const jitter = Math.round((Math.random() - 0.5) * Math.max(4, baseFps * 0.04));
    els.demoFps.textContent = `LIVE: ${Math.max(10, baseFps + jitter)} FPS`;
    els.timeCurrent.textContent = `0:${String(state.demoSec).padStart(2, "0")}`;
    els.scrubFill.style.width = `${Math.round((state.demoSec / 45) * 100)}%`;
  }, 600);
}

// Event Listeners
els.checkBtn.addEventListener("click", () => loadGames(1));
els.playDemoBtn.addEventListener("click", toggleDemoPlayback);

// Boot
(async function init() {
  renderAuthNav();
  try {
    await loadSpecs();
    await loadGames(1);
    showBanner("");
  } catch (err) {
    showBanner("Could not reach Flask backend at http://localhost:5000. Run: python backend/app.py");
    console.error(err);
  }
})();
