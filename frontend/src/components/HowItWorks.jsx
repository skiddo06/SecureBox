import { useEffect, useState } from "react";
import {
  PlayCircle,
  ShieldCheck,
  KeyRound,
  Cpu,
  Database,
  Link2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

const FLOW_STEPS = [
  {
    id: 1,
    title: "Generate & Verify 6-Digit OTP",
    detail: "Authorization requests a time-bound code and unlocks the lock state.",
    badge: "AUTH",
  },
  {
    id: 2,
    title: "Persist in FastAPI + SQLite",
    detail: "securebox.db stores is_locked, lid_status, alerts, and audit logs.",
    badge: "SQLITE",
  },
  {
    id: 3,
    title: "ESP32 Telemetry & Alert Reset",
    detail: "Hardware polls /api/esp32/command and posts lid or tamper updates.",
    badge: "ESP32",
  },
];

const resolveVideoUrl = (rawPath) => {
  const trimmed = rawPath.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${trimmed.replace(/^\/+/, "")}`;
};

const DEFAULT_VIDEO_PATH = resolveVideoUrl("how-it-works.mp4");

function HowItWorks() {
  const [mode, setMode] = useState("animation");
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [videoSrc, setVideoSrc] = useState(DEFAULT_VIDEO_PATH);
  const [urlInput, setUrlInput] = useState(DEFAULT_VIDEO_PATH);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (mode !== "animation" || !playing) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % FLOW_STEPS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [mode, playing]);

  const isEmbedUrl =
    videoSrc.includes("youtube.com/embed") ||
    videoSrc.includes("player.vimeo.com");

  const handleApplyUrl = (e) => {
    e.preventDefault();
    const resolved = resolveVideoUrl(urlInput);
    if (!resolved) return;
    setLoadError(false);
    setVideoSrc(resolved);
    setUrlInput(resolved);
    setMode("video");
  };

  const activeStep = FLOW_STEPS[stepIndex];

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <span className="eyebrow">WALKTHROUGH &amp; EXPLAINER</span>
          <h2>How SecureBox Works</h2>
          <p>
            Interactive flow animation now, plus a ready slot for your MP4 or
            embed video whenever you add one.
          </p>
        </div>
        <div className="welcome-icon">
          <PlayCircle size={44} />
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>System Walkthrough</h3>
            <p>Switch between the built-in animation and your video file.</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className={mode === "animation" ? "primary-btn" : "secondary-btn"}
              onClick={() => setMode("animation")}
            >
              <span>Animated Flow</span>
            </button>
            <button
              type="button"
              className={mode === "video" ? "primary-btn" : "secondary-btn"}
              onClick={() => setMode("video")}
            >
              <span>Video Slot</span>
            </button>
          </div>
        </div>

        {mode === "animation" ? (
          <div>
            <div
              style={{
                background: "#131c17",
                color: "#f4f7f5",
                borderRadius: "14px",
                padding: "1.5rem",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: "1rem",
                  alignItems: "center",
                }}
              >
                {[
                  { label: "Auth / OTP", sub: "React UI", Icon: KeyRound, idx: 0 },
                  { label: "FastAPI + SQLite", sub: "securebox.db", Icon: Database, idx: 1 },
                  { label: "ESP32 Box", sub: "Lock & Sensors", Icon: Cpu, idx: 2 },
                ].map(({ label, sub, Icon, idx }) => {
                  const isCurrent = stepIndex === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setStepIndex(idx)}
                      style={{
                        textAlign: "left",
                        padding: "1rem",
                        borderRadius: "12px",
                        cursor: "pointer",
                        color: "inherit",
                        background: isCurrent ? "#243b2e" : "rgba(255,255,255,0.04)",
                        border: isCurrent
                          ? "1.5px solid #78b88e"
                          : "1px solid rgba(255,255,255,0.12)",
                        transition: "all 0.25s ease",
                      }}
                    >
                      <Icon size={22} />
                      <div style={{ fontWeight: 600, marginTop: "0.5rem" }}>{label}</div>
                      <div style={{ fontSize: "0.85rem", opacity: 0.78 }}>{sub}</div>
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: "1.25rem",
                  padding: "1rem 1.15rem",
                  borderRadius: "10px",
                  background: "rgba(255,255,255,0.05)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span className="demo-tag">{activeStep.badge}</span>
                  <strong style={{ display: "block", marginTop: "0.35rem" }}>
                    {activeStep.title}
                  </strong>
                  <span style={{ fontSize: "0.9rem", opacity: 0.85 }}>
                    {activeStep.detail}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setPlaying((p) => !p)}
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                    <span>{playing ? "Pause" : "Play"}</span>
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setStepIndex(0)}
                  >
                    <RotateCcw size={15} />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <form
              onSubmit={handleApplyUrl}
              className="auth-form"
              style={{ marginBottom: "1rem" }}
            >
              <div className="form-group">
                <label htmlFor="videoUrlInput">Video Path or Embed URL</label>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <input
                    id="videoUrlInput"
                    type="text"
                    className="text-input"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="how-it-works.mp4 or https://www.youtube.com/embed/..."
                  />
                  <button type="submit" className="secondary-btn">
                    <Link2 size={16} />
                    <span>Load</span>
                  </button>
                </div>
              </div>
            </form>

            {isEmbedUrl ? (
              <div style={{ aspectRatio: "16 / 9", width: "100%" }}>
                <iframe
                  src={videoSrc}
                  title="SecureBox How It Works"
                  style={{
                    width: "100%",
                    height: "100%",
                    border: 0,
                    borderRadius: "12px",
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : loadError ? (
              <div className="empty-activity">
                <div className="empty-icon">
                  <PlayCircle size={26} />
                </div>
                <h4>No video found at {videoSrc}</h4>
                <p>
                  Put an MP4 at <code>frontend/public/how-it-works.mp4</code>{" "}
                  and click Load, or switch back to Animated Flow.
                </p>
              </div>
            ) : (
              <video
                key={videoSrc}
                src={videoSrc}
                controls
                preload="metadata"
                onError={() => setLoadError(true)}
                style={{
                  width: "100%",
                  maxHeight: "460px",
                  borderRadius: "12px",
                  background: "#111814",
                }}
              />
            )}
          </div>
        )}
      </section>

      <section className="stats-grid">
        <div className="status-card">
          <div className="status-icon olive">
            <KeyRound size={21} />
          </div>
          <span className="status-label">STEP 1</span>
          <h3>OTP Request</h3>
          <p>Generate and verify a 6-digit code in Authorization.</p>
        </div>
        <div className="status-card">
          <div className="status-icon green">
            <ShieldCheck size={21} />
          </div>
          <span className="status-label">STEP 2</span>
          <h3>SQLite State</h3>
          <p>FastAPI keeps lock status, expiry, and logs in securebox.db.</p>
        </div>
        <div className="status-card">
          <div className="status-icon olive">
            <Cpu size={21} />
          </div>
          <span className="status-label">STEP 3</span>
          <h3>ESP32 Sync</h3>
          <p>Hardware polls /api/esp32/command and reports sensor alerts.</p>
        </div>
      </section>
    </div>
  );
}

export default HowItWorks;