import { useState, useEffect, useRef, useCallback } from 'react';
import Header from '../components/Header';
import { apiGet, apiRequest, BACKEND_UNREACHABLE_MSG } from '../api';

const EMPTY_FORM = {
  title: '',
  genre: '',
  year: '',
  minSpecs: '',
  recSpecs: '',
  demoFps: '',
};

function parseSpecTriplet(raw, fallbackCpu, fallbackGpu, fallbackRam) {
  const parts = (raw || '').split('/').map((p) => p.trim());
  const cpu = parseInt(parts[0], 10) || fallbackCpu;
  const gpu = parts[1] || fallbackGpu;
  const ram = parseInt(parts[2], 10) || fallbackRam;
  return { cpu, gpu, ram };
}

function parseDemoFps(raw) {
  const parts = (raw || '').split('|').map((p) => p.trim());
  if (parts.length >= 2) {
    return { demo_url: parts[0], base_fps: parseInt(parts[1], 10) || 60 };
  }
  const fpsOnly = parseInt(parts[0], 10);
  if (!Number.isNaN(fpsOnly)) {
    return { demo_url: '', base_fps: fpsOnly };
  }
  return { demo_url: parts[0] || '', base_fps: 60 };
}

export default function AdminPage() {
  const [games, setGames] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [banner, setBanner] = useState('');
  const [editingGame, setEditingGame] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const titleInputRef = useRef(null);

  useEffect(() => {
    document.title = 'Admin Dashboard — CheckYoSpecs';
  }, []);

  const fetchGames = useCallback(async (query = '') => {
    const data = await apiGet('/admin/games', query ? { q: query } : undefined);
    setGames(data.games);
  }, []);

  useEffect(() => {
    fetchGames().catch(() => {
      setBanner(BACKEND_UNREACHABLE_MSG);
    });
  }, [fetchGames]);

  const resetForm = () => {
    setEditingGame(null);
    setForm(EMPTY_FORM);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    fetchGames(val.trim()).catch(() => {
      setBanner(BACKEND_UNREACHABLE_MSG);
    });
  };

  const handleAddClick = () => {
    resetForm();
    titleInputRef.current?.focus();
  };

  const handleStartEdit = (game) => {
    setEditingGame({ game_id: game.game_id, title: game.title });
    setForm({
      title: game.title,
      genre: game.genre,
      year: String(game.release_year),
      minSpecs: `${game.min_cpu_score} / ${game.min_gpu} / ${game.min_ram_gb}`,
      recSpecs: `${game.rec_cpu_score} / ${game.rec_gpu} / ${game.rec_ram_gb}`,
      demoFps: `${game.demo_url || 'https://cdn.checkyospecs.io/demo.mp4'} | ${game.base_fps}`,
    });
    titleInputRef.current?.focus();
  };

  const handleDelete = async (gameId) => {
    try {
      const { ok } = await apiRequest(`/admin/games/${gameId}`, 'DELETE');
      if (!ok) {
        setBanner(`Failed to delete ${gameId}`);
        return;
      }
      setBanner(`Deleted game ${gameId}`);
      if (editingGame?.game_id === gameId) {
        resetForm();
      }
      await fetchGames(searchQuery.trim());
    } catch {
      setBanner(`Failed to delete ${gameId}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const minParsed = parseSpecTriplet(form.minSpecs, 5000, 'GTX 1050', 8);
    const recParsed = parseSpecTriplet(form.recSpecs, 9000, 'RTX 2060', 16);
    const demoParsed = parseDemoFps(form.demoFps);

    const payload = {
      title: form.title.trim(),
      genre: form.genre.trim(),
      release_year: parseInt(form.year, 10) || 2025,
      min_cpu_score: minParsed.cpu,
      min_gpu: minParsed.gpu,
      min_ram_gb: minParsed.ram,
      rec_cpu_score: recParsed.cpu,
      rec_gpu: recParsed.gpu,
      rec_ram_gb: recParsed.ram,
      demo_url: demoParsed.demo_url,
      base_fps: demoParsed.base_fps,
    };

    const editingId = editingGame?.game_id;
    const path = editingId ? `/admin/games/${editingId}` : '/admin/games';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const { ok } = await apiRequest(path, method, payload);
      if (!ok) {
        setBanner('Failed to save game');
        return;
      }
      setBanner(editingId ? `Updated ${editingId}` : `Added "${payload.title}"`);
      resetForm();
      await fetchGames(searchQuery.trim());
    } catch {
      setBanner('Failed to save game');
    }
  };

  return (
    <main className="page-shell">
      <Header variant="admin" />

      {banner ? <div className="status-banner">{banner}</div> : null}

      {/* Toolbar */}
      <div className="admin-toolbar">
        <input
          className="text-input admin-search"
          type="text"
          placeholder="Search games..."
          value={searchQuery}
          onChange={handleSearchChange}
        />
        <button type="button" className="btn btn-rose" onClick={handleAddClick}>
          + Add game
        </button>
      </div>

      {/* Games CRUD Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: '72px' }}>ID</th>
              <th>Title</th>
              <th style={{ width: '140px' }}>Genre</th>
              <th style={{ width: '150px' }}>Min GPU</th>
              <th style={{ width: '150px' }}>Rec GPU</th>
              <th style={{ width: '130px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {games.map((g) => (
              <tr key={g.game_id}>
                <td className="mono">{g.game_id}</td>
                <td>{g.title}</td>
                <td>{g.genre}</td>
                <td className="mono">{g.min_gpu}</td>
                <td className="mono">{g.rec_gpu}</td>
                <td>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => handleStartEdit(g)}
                  >
                    Edit
                  </button>
                  {' | '}
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => handleDelete(g.game_id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add or Edit Form */}
      <section className="admin-form-card">
        <h2 className="section-title">
          {editingGame
            ? `Editing ${editingGame.game_id} — ${editingGame.title}`
            : 'Add or edit form'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <input
              ref={titleInputRef}
              className="plum-input"
              type="text"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
            <input
              className="plum-input"
              type="text"
              placeholder="Genre"
              value={form.genre}
              onChange={(e) => setForm((f) => ({ ...f, genre: e.target.value }))}
              required
            />
            <input
              className="plum-input"
              type="number"
              placeholder="Release year"
              value={form.year}
              onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
            />
            <input
              className="plum-input"
              type="text"
              placeholder="Min CPU / GPU / RAM (e.g. 4000 / GTX 1050 / 8)"
              value={form.minSpecs}
              onChange={(e) => setForm((f) => ({ ...f, minSpecs: e.target.value }))}
            />
            <input
              className="plum-input"
              type="text"
              placeholder="Rec CPU / GPU / RAM (e.g. 9000 / RTX 2060 / 16)"
              value={form.recSpecs}
              onChange={(e) => setForm((f) => ({ ...f, recSpecs: e.target.value }))}
            />
            <input
              className="plum-input"
              type="text"
              placeholder="Demo URL and FPS (e.g. https://... | 120)"
              value={form.demoFps}
              onChange={(e) => setForm((f) => ({ ...f, demoFps: e.target.value }))}
            />
          </div>
          <div className="form-btn-row">
            <button type="submit" className="btn btn-rose">
              Save
            </button>
            <button
              type="button"
              className="btn btn-rose"
              style={{ opacity: 0.85 }}
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
