import { useEffect, useRef } from "react";
import { ALL_IDS, HOTSPOTS, getFloors, getName } from "../data";
import { live, useWorld, type Quality } from "../store";
import { BUILD_DURATION, PHASES, type PhaseName } from "../timeline";

const PHASE_LABEL: Record<PhaseName, string> = {
  approach: "Approaching the site",
  foundation: "Foundation, paths and fountain",
  tower: "Assembling the central tower",
  buildings: "Raising the four buildings, floor by floor",
  landscape: "Landscaping and kiosks",
  lights: "Switching on the lights",
  settle: "Welcome to Focus Flow",
};

function Logo() {
  return (
    <span className="ff-logo">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
        <path d="M16 3a13 13 0 1 0 13 13" fill="none" stroke="var(--primary)" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16 9a7 7 0 1 0 7 7" fill="none" stroke="var(--ice)" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="16" cy="16" r="2.4" fill="var(--gold)" />
      </svg>
      FocusFlow
    </span>
  );
}

function BuildBar() {
  const bar = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const skip = useWorld((s) => s.skip);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const t = live.t;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, t / BUILD_DURATION)})`;
      if (label.current) {
        const name = (Object.keys(PHASES) as PhaseName[]).find((k) => t < PHASES[k][1]) ?? "settle";
        label.current.textContent = PHASE_LABEL[name];
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="ff-build" data-testid="build-bar">
      <span ref={label} className="ff-build-label" />
      <span className="ff-build-track">
        <span ref={bar} />
      </span>
      <button type="button" className="ff-btn ff-btn-ghost" onClick={skip}>
        Skip
      </button>
    </div>
  );
}

export function Hud() {
  const mode = useWorld((s) => s.mode);
  const active = useWorld((s) => s.active);
  const floor = useWorld((s) => s.floor);
  const wireframe = useWorld((s) => s.wireframe);
  const quality = useWorld((s) => s.quality);
  const ready = useWorld((s) => s.ready);
  const panel = useWorld((s) => s.panel);
  const { toggleWireframe, replay, setQuality, selectFloor, explode, backToWorld, setPanel, enter } = useWorld.getState();

  const inside = active && (mode === "reception" || mode === "floor" || mode === "exploded");
  const floors = active ? getFloors(active) : [];
  const spot = panel ? HOTSPOTS[panel] : null;
  const moving = mode === "entering" || mode === "leaving";

  return (
    <div className="ff-hud">
      <div className="ff-tools">
        <button type="button" className={`ff-btn ${wireframe ? "is-on" : ""}`} aria-pressed={wireframe} onClick={toggleWireframe}>
          Wireframe View
        </button>
        <button type="button" className="ff-btn" onClick={replay} disabled={moving}>
          Replay Build
        </button>
        <label className="ff-quality">
          <span>Quality</span>
          <select value={quality} onChange={(e) => setQuality(e.target.value as Quality)} aria-label="Graphics quality">
            <option value="high">High</option>
            <option value="balanced">Balanced</option>
            <option value="low">Low</option>
          </select>
        </label>
      </div>

      {!ready && (
        <div className="ff-loading" role="status">
          <Logo />
          <span className="ff-loading-track">
            <span />
          </span>
          <span>Preparing the campus…</span>
        </div>
      )}

      {ready && mode === "build" && <BuildBar />}

      {mode === "overview" && (
        <div className="ff-hint">
          <span>Select a building to step inside</span>
          <span className="ff-hint-list">
            {ALL_IDS.map((id) => (
              <button key={id} type="button" className="ff-chip" data-testid={`go-${id}`} onClick={() => enter(id)}>
                {getName(id)}
              </button>
            ))}
          </span>
        </div>
      )}

      {active && mode !== "overview" && (
        <div className="ff-title" data-testid="place-title">
          <span className="ff-title-kicker">{getName(active)}</span>
          <span className="ff-title-main">
            {mode === "entering" && "Arriving…"}
            {mode === "leaving" && "Returning to the campus…"}
            {mode === "reception" && floors[0]?.name}
            {mode === "exploded" && "Exploded view — choose a floor"}
            {mode === "floor" && `${floors[floor]?.short} — ${floors[floor]?.name}`}
          </span>
          {mode === "floor" && <span className="ff-title-sub">{floors[floor]?.blurb}</span>}
        </div>
      )}

      {inside && (
        <div className="ff-world-dock" data-testid="floor-dock">
          <div className="ff-world-dock-floors">
            {floors.map((f, i) => (
              <button
                key={f.short}
                type="button"
                className={`ff-floor ${(mode === "floor" && floor === i) || (mode === "reception" && i === 0) ? "is-active" : ""}`}
                onClick={() => selectFloor(i)}
              >
                <b>{f.short}</b>
                <span>{f.name}</span>
              </button>
            ))}
          </div>
          <div className="ff-world-dock-actions">
            <button type="button" className="ff-btn" disabled={mode !== "floor" || floor === 0} onClick={() => selectFloor(floor - 1)}>
              Previous Floor
            </button>
            <button type="button" className="ff-btn" disabled={mode === "floor" && floor === 4} onClick={() => selectFloor(mode === "floor" ? floor + 1 : 1)}>
              Next Floor
            </button>
            <button type="button" className={`ff-btn ${mode === "exploded" ? "is-on" : ""}`} disabled={mode === "exploded"} onClick={explode}>
              Exploded View
            </button>
            <button type="button" className="ff-btn ff-btn-primary" onClick={backToWorld}>
              Back to World
            </button>
          </div>
        </div>
      )}

      {spot && inside && (
        <aside className="ff-panel" data-testid="spot-panel">
          <span className="ff-title-kicker">{spot.label}</span>
          <h2>{spot.title}</h2>
          <p>{spot.empty}</p>
          <button type="button" className="ff-btn" onClick={() => setPanel(null)}>
            Close
          </button>
        </aside>
      )}
    </div>
  );
}
