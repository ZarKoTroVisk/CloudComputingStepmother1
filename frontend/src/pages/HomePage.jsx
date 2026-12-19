import { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import { apiGet, BACKEND_UNREACHABLE_MSG } from '../api';

const PLAY_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M8 5.5L19 12L8 18.5V5.5Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

const PAUSE_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <rect x="6" y="5" width="4" height="14" rx="1" stroke="currentColor" strokeWidth="2" />
    <rect x="14" y="5" width="4" height="14" rx="1" stroke="currentColor" strokeWidth="2" />
  </svg>
);

function statusClassAndMark(status) {
  if (status === 'rec') return { cls: 'spec-pass', mark: '✓' };
  if (status === 'min') return { cls: 'spec-min', mark: '~' };
  return { cls: 'spec-fail', mark: '✗' };
}

export default function HomePage() {
  const [specsOptions, setSpecsOptions] = useState({
    cpus: [],
    gpus: [],
    rams: [],
    genres: ['All'],
  });

  const [cpu, setCpu] = useState('Ryzen 3');
  const [gpu, setGpu] = useState('GTX 1650');
  const [ram, setRam] = useState('8 GB');
  const [genre, setGenre] = useState('All');

  const [appliedRig, setAppliedRig] = useState({
    cpu: 'Ryzen 3',
    gpu: 'GTX 1650',
    ram: '8 GB',
  });

  const [banner, setBanner] = useState('');
  const [queryMeta, setQueryMeta] = useState('Connecting to backend...');
  const [games, setGames] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedGameId, setSelectedGameId] = useState(null);
  const [currentDetail, setCurrentDetail] = useState(null);

  const [playing, setPlaying] = useState(false);
  const [demoSec, setDemoSec] = useState(14);
  const [liveFps, setLiveFps] = useState(null);

  useEffect(() => {
    document.title = 'CheckYoSpecs — Game Compatibility Checker';
  }, []);

  const fetchGameDetail = useCallback(async (gameId, rig) => {
    setSelectedGameId(gameId);
    setPlaying(false);
    try {
      const detail = await apiGet(`/games/${gameId}`, {
        cpu: rig.cpu,
        gpu: rig.gpu,
        ram: rig.ram,
      });
      setCurrentDetail(detail);
      setDemoSec(14);
      setLiveFps(detail.estimated_fps);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadGames = useCallback(
    async (targetPage, filters, currentSelectedId) => {
      const t0 = performance.now();
      const data = await apiGet('/games', {
        cpu: filters.cpu,
        gpu: filters.gpu,
        ram: filters.ram,
        genre: filters.genre,
        page: String(targetPage),
        limit: '10',
      });
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);

      const rig = { cpu: filters.cpu, gpu: filters.gpu, ram: filters.ram };
      setAppliedRig(rig);
      setGames(data.games);
      setPage(data.page);
      setTotalPages(data.total_pages);
      setQueryMeta(`Showing ${data.total} supported game(s) • Loaded in ${elapsed}s`);

      if (data.games.length > 0) {
        const keepCurrent = data.games.some((g) => g.game_id === currentSelectedId);
        const targetId = keepCurrent ? currentSelectedId : data.games[0].game_id;
        await fetchGameDetail(targetId, rig);
      } else {
        setSelectedGameId(null);
        setPlaying(false);
      }
    },
    [fetchGameDetail]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const t0 = performance.now();
        const [specsData, gamesData] = await Promise.all([
          apiGet('/specs'),
          apiGet('/games', {
            cpu: 'Ryzen 3',
            gpu: 'GTX 1650',
            ram: '8 GB',
            genre: 'All',
            page: '1',
            limit: '10',
          }),
        ]);
        if (!active) return;

        const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
        const defaults = specsData.defaults;

        setSpecsOptions({
          cpus: specsData.cpus,
          gpus: specsData.gpus,
          rams: specsData.rams,
          genres: specsData.genres,
        });
        setCpu(defaults.cpu);
        setGpu(defaults.gpu);
        setRam(defaults.ram);
        setGenre(defaults.genre);

        const rig = { cpu: defaults.cpu, gpu: defaults.gpu, ram: defaults.ram };
        setAppliedRig(rig);
        setGames(gamesData.games);
        setPage(gamesData.page);
        setTotalPages(gamesData.total_pages);
        setQueryMeta(`Showing ${gamesData.total} supported game(s) • Loaded in ${elapsed}s`);
        setBanner('');

        if (gamesData.games.length > 0) {
          const firstId = gamesData.games[0].game_id;
          setSelectedGameId(firstId);
          const detail = await apiGet(`/games/${firstId}`, rig);
          if (!active) return;
          setCurrentDetail(detail);
          setDemoSec(14);
          setLiveFps(detail.estimated_fps);
        }
      } catch (err) {
        if (!active) return;
        setBanner(BACKEND_UNREACHABLE_MSG);
        console.error(err);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!playing || !currentDetail) return undefined;
    const baseFps = currentDetail.estimated_fps;
    const timer = setInterval(() => {
      setDemoSec((prev) => (prev + 1) % 46);
      const jitter = Math.round((Math.random() - 0.5) * Math.max(4, baseFps * 0.04));
      setLiveFps(Math.max(10, baseFps + jitter));
    }, 600);
    return () => clearInterval(timer);
  }, [playing, currentDetail]);

  const handleCheckGames = async () => {
    try {
      await loadGames(1, { cpu, gpu, ram, genre }, selectedGameId);
      setBanner('');
    } catch (err) {
      setBanner(BACKEND_UNREACHABLE_MSG);
      console.error(err);
    }
  };

  const handlePageChange = async (nextPage) => {
    try {
      await loadGames(nextPage, { cpu, gpu, ram, genre }, selectedGameId);
      setBanner('');
    } catch (err) {
      setBanner(BACKEND_UNREACHABLE_MSG);
      console.error(err);
    }
  };

  const handleSelectGame = (gameId) => {
    fetchGameDetail(gameId, appliedRig);
  };

  const toggleDemoPlayback = () => {
    if (!currentDetail) return;
    setPlaying((prev) => {
      const next = !prev;
      if (!next) {
        setLiveFps(currentDetail.estimated_fps);
      }
      return next;
    });
  };

  const pagesCount = Math.max(1, totalPages);
  const pageNumbers = Array.from({ length: pagesCount }, (_, idx) => idx + 1);

  const isMinimum = currentDetail?.tier === 'Minimum';
  const cpuComp = currentDetail?.comparison?.cpu;
  const gpuComp = currentDetail?.comparison?.gpu;
  const ramComp = currentDetail?.comparison?.ram;

  const cpuMark = cpuComp ? statusClassAndMark(cpuComp.status) : null;
  const gpuMark = gpuComp ? statusClassAndMark(gpuComp.status) : null;
  const ramMark = ramComp ? statusClassAndMark(ramComp.status) : null;

  const scrubWidth = currentDetail
    ? playing || demoSec !== 14
      ? `${Math.round((demoSec / 45) * 100)}%`
      : '31%'
    : '32%';

  return (
    <main className="page-shell">
      <Header />

      {banner ? <div className="status-banner">{banner}</div> : null}

      {/* Section 1: Select Hardware */}
      <section className="filter-card">
        <h2 className="section-title">1. Select your hardware</h2>
        <div className="filter-grid">
          <div className="field-group">
            <label className="field-label" htmlFor="cpuSelect">
              CPU
            </label>
            <select
              id="cpuSelect"
              className="select-input"
              value={cpu}
              onChange={(e) => setCpu(e.target.value)}
            >
              {specsOptions.cpus.map((item) => (
                <option key={item.spec_id} value={item.model_name}>
                  {item.model_name}
                </option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="gpuSelect">
              GPU
            </label>
            <select
              id="gpuSelect"
              className="select-input"
              value={gpu}
              onChange={(e) => setGpu(e.target.value)}
            >
              {specsOptions.gpus.map((item) => (
                <option key={item.spec_id} value={item.model_name}>
                  {item.model_name}
                </option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="ramSelect">
              RAM
            </label>
            <select
              id="ramSelect"
              className="select-input"
              value={ram}
              onChange={(e) => setRam(e.target.value)}
            >
              {specsOptions.rams.map((item) => (
                <option key={item.spec_id} value={item.model_name}>
                  {item.model_name}
                </option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="genreSelect">
              Genre (filter)
            </label>
            <select
              id="genreSelect"
              className="select-input"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
            >
              {specsOptions.genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="filter-actions">
          <button type="button" className="btn btn-rose" onClick={handleCheckGames}>
            Check supported games
          </button>
          <span className="query-meta">{queryMeta}</span>
        </div>
      </section>

      {/* Section 2: Supported Games List (10 per page) */}
      <section>
        <h2 className="section-title">2. Games (10 per page)</h2>
        <div className="games-list">
          {games.length > 0 ? (
            games.map((g) => {
              const isActive = g.game_id === selectedGameId;
              const tierClass = g.tier.toLowerCase();
              return (
                <div
                  key={g.game_id}
                  className={`game-row ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelectGame(g.game_id)}
                >
                  <div className="game-row-left">
                    <span className="game-row-title">{g.title}</span>
                    <span className="genre-pill">{g.genre}</span>
                  </div>
                  <span className={`tier-badge ${tierClass}`}>{g.tier}</span>
                </div>
              );
            })
          ) : (
            <div className="game-row">
              <span className="game-row-title" style={{ color: 'var(--text-muted)' }}>
                No supported games match this hardware &amp; genre filter.
              </span>
            </div>
          )}
        </div>

        <div className="pagination">
          <button
            type="button"
            className="page-btn"
            disabled={page <= 1}
            onClick={() => handlePageChange(page - 1)}
          >
            &lt; Prev
          </button>
          {pageNumbers.map((p) => (
            <button
              key={p}
              type="button"
              className={`page-btn ${p === page ? 'active' : ''}`}
              onClick={() => handlePageChange(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            className="page-btn"
            disabled={page >= pagesCount}
            onClick={() => handlePageChange(page + 1)}
          >
            Next &gt;
          </button>
        </div>
      </section>

      {/* Section 3: Live Game Detail */}
      <section id="detailSection">
        <h2 className="section-title">3. Game detail: spec comparison and performance demo</h2>
        <div className="detail-grid">
          {/* Hardware Spec Comparison */}
          <div className="detail-card">
            <div className="detail-card-head">
              <h3 className="detail-card-title">Hardware Spec Comparison</h3>
              <span className="detail-meta-mono">
                {currentDetail
                  ? `${appliedRig.cpu} • ${appliedRig.gpu} • ${appliedRig.ram}`
                  : '--'}
              </span>
            </div>

            <div className="spec-table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Minimum</th>
                    <th>Recommended</th>
                    <th>Your Spec</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>CPU Score</td>
                    <td className="mono">
                      {cpuComp ? cpuComp.minimum.toLocaleString() : '--'}
                    </td>
                    <td className="mono">
                      {cpuComp ? cpuComp.recommended.toLocaleString() : '--'}
                    </td>
                    <td className={`mono ${cpuMark ? cpuMark.cls : ''}`}>
                      {cpuComp ? `${cpuComp.user.toLocaleString()} ${cpuMark.mark}` : '--'}
                    </td>
                  </tr>
                  <tr>
                    <td>GPU Score</td>
                    <td className="mono">
                      {gpuComp ? gpuComp.minimum.toLocaleString() : '--'}
                    </td>
                    <td className="mono">
                      {gpuComp ? gpuComp.recommended.toLocaleString() : '--'}
                    </td>
                    <td className={`mono ${gpuMark ? gpuMark.cls : ''}`}>
                      {gpuComp ? `${gpuComp.user.toLocaleString()} ${gpuMark.mark}` : '--'}
                    </td>
                  </tr>
                  <tr>
                    <td>RAM</td>
                    <td className="mono">{ramComp ? `${ramComp.minimum} GB` : '-- GB'}</td>
                    <td className="mono">{ramComp ? `${ramComp.recommended} GB` : '-- GB'}</td>
                    <td className={`mono ${ramMark ? ramMark.cls : ''}`}>
                      {ramComp ? `${ramComp.user} GB ${ramMark.mark}` : '-- GB'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className={`verdict-bar ${isMinimum ? 'minimum' : ''}`}>
              <span>{currentDetail ? currentDetail.title : 'Select a game above'}</span>
              <span className="detail-meta-mono" style={{ color: 'inherit' }}>
                {currentDetail
                  ? `${currentDetail.tier} • ~${currentDetail.estimated_fps} avg FPS`
                  : '--'}
              </span>
            </div>
          </div>

          {/* Performance Demo Preview */}
          <div className="detail-card">
            <div className="detail-card-head">
              <h3 className="detail-card-title">Performance Demo Preview</h3>
              <span className="detail-meta-mono">Loads within 30s</span>
            </div>

            <div className="demo-viewport">
              <div className="demo-hud">
                <span className="demo-preset">
                  {currentDetail
                    ? `${currentDetail.resolution} • ${currentDetail.preset} Preset`
                    : '1080p • High Preset'}
                </span>
                <span className={`demo-fps ${isMinimum ? 'minimum' : ''}`}>
                  {liveFps !== null ? `LIVE: ${liveFps} FPS` : 'LIVE: -- FPS'}
                </span>
              </div>

              <div className="demo-center">
                <button
                  type="button"
                  className="play-circle"
                  title="Play / Pause Performance Demo"
                  onClick={toggleDemoPlayback}
                >
                  {playing ? PAUSE_ICON : PLAY_ICON}
                </button>
                <span className="demo-caption">
                  {currentDetail
                    ? `${currentDetail.title} — Gameplay Benchmark Illustration / Clip`
                    : 'Gameplay Benchmark Illustration / Clip'}
                </span>
              </div>

              <div>
                <div className="scrub-track">
                  <div className="scrub-fill" style={{ width: scrubWidth }} />
                </div>
                <div className="time-row">
                  <span>{`0:${String(demoSec).padStart(2, '0')}`}</span>
                  <span>{currentDetail?.duration || '0:45'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
