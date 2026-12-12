import { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  KeyRound,
  History,
  Settings as SettingsIcon,
  LogIn,
  PlayCircle,
  Wifi,
  LockKeyhole,
  Unlock,
  Activity,
  Clock3,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Menu,
  X,
  Radio,
  RotateCcw,
} from "lucide-react";
import Login from "./components/Login";
import Authorization from "./components/Authorization";
import ActivityHistory from "./components/ActivityHistory";
import Settings from "./components/Settings";
import HowItWorks from "./components/HowItWorks";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "How It Works", icon: PlayCircle },
  { name: "Login", icon: LogIn },
  { name: "Authorization", icon: KeyRound },
  { name: "Activity History", icon: History },
  { name: "Settings", icon: SettingsIcon },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const [securityStatus, setSecurityStatus] = useState("Normal");
  const [lidStatus, setLidStatus] = useState("Closed");
  const [connectionLabel, setConnectionLabel] = useState("Simulated");
  const [backendConnected, setBackendConnected] = useState(false);
  const [livePolling, setLivePolling] = useState(true);
  const [simBusy, setSimBusy] = useState(false);
  const [activityLogs, setActivityLogs] = useState([]);
  const [currentUser, setCurrentUser] = useState({
    name: "Administrator",
    role: "System Owner",
    deviceId: "SB-001",
  });

  const syncFromBackend = useCallback(async () => {
    try {
      const [deviceRes, activityRes] = await Promise.all([
        fetch(`${API_BASE}/api/device`),
        fetch(`${API_BASE}/api/activity`),
      ]);

      if (!deviceRes.ok || !activityRes.ok) {
        throw new Error("Backend response not ok");
      }

      const deviceData = await deviceRes.json();
      const activityData = await activityRes.json();

      setBackendConnected(true);
      if (typeof deviceData.is_locked === "boolean") {
        setIsLocked(deviceData.is_locked);
      }
      if (deviceData.security_status) setSecurityStatus(deviceData.security_status);
      if (deviceData.lid_status) setLidStatus(deviceData.lid_status);
      if (deviceData.connection) setConnectionLabel(deviceData.connection);
      if (deviceData.device_id) {
        setCurrentUser((prev) => ({
          ...prev,
          deviceId: deviceData.device_id,
        }));
      }

      const normalizedLogs = activityData.map((item) => ({
        id: item.id,
        title: item.title,
        detail: item.detail,
        status: item.status,
        deviceId: item.device_id,
        timestamp: item.timestamp,
      }));
      setActivityLogs(normalizedLogs);
    } catch {
      setBackendConnected(false);
    }
  }, []);

  useEffect(() => {
    syncFromBackend();
  }, [syncFromBackend]);

  useEffect(() => {
    if (!livePolling) return;
    const id = setInterval(() => {
      syncFromBackend();
    }, 3000);
    return () => clearInterval(id);
  }, [livePolling, syncFromBackend]);

  const handleSimulateTelemetry = async ({ lidOpen, tamperDetected }) => {
    setSimBusy(true);
    try {
      await fetch(`${API_BASE}/api/esp32/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          device_id: currentUser.deviceId,
          lid_open: lidOpen,
          tamper_detected: tamperDetected,
          connection: "Sim ESP32",
        }),
      });
      await syncFromBackend();
    } finally {
      setSimBusy(false);
    }
  };

  const handleResetAlert = async () => {
    setSimBusy(true);
    try {
      await fetch(
        `${API_BASE}/api/device/reset-alert?device_id=${encodeURIComponent(
          currentUser.deviceId
        )}`,
        { method: "POST" }
      );
      await syncFromBackend();
    } finally {
      setSimBusy(false);
    }
  };

  const handleClearLogs = async () => {
    try {
      await fetch(`${API_BASE}/api/activity`, { method: "DELETE" });
    } catch {
      // Fallback to clearing local view if backend is unreachable
    }
    setActivityLogs([]);
  };

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenu(false);
  };

  const handleLoginSuccess = (userData) => {
    setCurrentUser({
      name: userData.name,
      role: `Linked: ${userData.deviceId}`,
      deviceId: userData.deviceId,
    });
    setActivePage("Dashboard");
  };

  const avatarLetter = currentUser.name.charAt(0).toUpperCase() || "A";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={27} />
          </div>
          <div>
            <h2>SecureBox</h2>
            <span>SMART SECURITY SYSTEM</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-card">
            <ShieldCheck size={23} />
            <h4>Your security matters.</h4>
            <p>SecureBox monitors your device and its security status.</p>
          </div>
          <div className="profile">
            <div className="avatar">{avatarLetter}</div>
            <div>
              <strong>{currentUser.name}</strong>
              <span>{currentUser.role}</span>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <span className="breadcrumb">SECUREBOX / OVERVIEW</span>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setLivePolling((prev) => !prev)}
            >
              <Radio size={15} />
              <span>{livePolling ? "Live: 3s" : "Live: Off"}</span>
            </button>
            <div className="connection">
              <span className="status-dot" />
              {backendConnected ? "API Connected" : "Demo Mode"}
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <Dashboard
            deviceId={currentUser.deviceId}
            isLocked={isLocked}
            securityStatus={securityStatus}
            lidStatus={lidStatus}
            connectionLabel={connectionLabel}
            backendConnected={backendConnected}
            logs={activityLogs}
            simBusy={simBusy}
            onSimulateTelemetry={handleSimulateTelemetry}
            onResetAlert={handleResetAlert}
          />
        )}
        {activePage === "How It Works" && <HowItWorks />}
        {activePage === "Login" && <Login onLoginSuccess={handleLoginSuccess} />}
        {activePage === "Authorization" && (
          <Authorization
            deviceId={currentUser.deviceId}
            isLocked={isLocked}
            onSyncFromBackend={syncFromBackend}
          />
        )}
        {activePage === "Activity History" && (
          <ActivityHistory logs={activityLogs} onClearLogs={handleClearLogs} />
        )}
        {activePage === "Settings" && <Settings />}
      </main>
    </div>
  );
}

function Dashboard({
  deviceId = "SB-001",
  isLocked = true,
  securityStatus = "Normal",
  lidStatus = "Closed",
  connectionLabel = "Simulated",
  backendConnected = false,
  logs = [],
  simBusy = false,
  onSimulateTelemetry,
  onResetAlert,
}) {
  const isAlert = securityStatus === "Alert";

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <span className="eyebrow">SECURITY OVERVIEW</span>
          <h2>Welcome to SecureBox.</h2>
          <p>
            Monitor your security system, run live sensor simulations, and
            manage authorized access.
          </p>
        </div>
        <div className="welcome-icon">
          <ShieldCheck size={46} />
        </div>
      </section>

      <section className="section-heading">
        <div>
          <h3>Device Overview</h3>
          <p>Your SecureBox system at a glance.</p>
        </div>
        <span className="demo-tag">
          {backendConnected ? "FASTAPI SYNCED" : "SIMULATED DATA"}
        </span>
      </section>

      <section className="stats-grid">
        <StatusCard
          icon={Wifi}
          label="API Connection"
          value={backendConnected ? "Online" : "Demo Mode"}
          detail={backendConnected ? connectionLabel : "Backend server offline"}
          color="olive"
        />
        <StatusCard
          icon={isLocked ? LockKeyhole : Unlock}
          label="Lock Status"
          value={isLocked ? "Locked" : "Unlocked"}
          detail="SQLite-tracked lock state"
          color="green"
        />
        <StatusCard
          icon={isAlert ? AlertTriangle : ShieldCheck}
          label="Security Status"
          value={securityStatus}
          detail={isAlert ? "Tamper event active" : "No alerts reported"}
          color={isAlert ? "olive" : "green"}
        />
        <StatusCard
          icon={Activity}
          label="Lid Status"
          value={lidStatus}
          detail="Latest telemetry reading"
          color="olive"
        />
      </section>

      <section className="panel" style={{ marginBottom: "1.25rem" }}>
        <div className="panel-heading">
          <div>
            <h3>Live Hardware Simulation</h3>
            <p>Test ESP32 lid and tamper telemetry without physical hardware</p>
          </div>
          <span className="demo-tag">DEV SIM</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <button
            type="button"
            className="secondary-btn"
            disabled={simBusy || !backendConnected}
            onClick={() =>
              onSimulateTelemetry({ lidOpen: true, tamperDetected: false })
            }
          >
            <Activity size={16} />
            <span>Simulate Lid Open</span>
          </button>
          <button
            type="button"
            className="secondary-btn"
            disabled={simBusy || !backendConnected}
            onClick={() =>
              onSimulateTelemetry({ lidOpen: true, tamperDetected: true })
            }
          >
            <AlertTriangle size={16} />
            <span>Simulate Tamper Alert</span>
          </button>
          <button
            type="button"
            className="primary-btn"
            disabled={simBusy || !backendConnected}
            onClick={onResetAlert}
          >
            <RotateCcw size={16} />
            <span>Reset Alert &amp; Sync Lid</span>
          </button>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel device-panel">
          <div className="panel-heading">
            <div>
              <h3>SecureBox Device</h3>
              <p>Primary security enclosure</p>
            </div>
            <span className="online-badge">
              <span className="status-dot" />
              {backendConnected ? "API LIVE" : "SIMULATED"}
            </span>
          </div>

          <div className="device-visual">
            <div className="device-circle">
              <ShieldCheck size={70} strokeWidth={1.3} />
            </div>
            <h2>SecureBox #001</h2>
            <p>ESP32 telemetry bridge active</p>
            <div className="locked-label">
              {isLocked ? <LockKeyhole size={16} /> : <Unlock size={16} />}
              {isLocked ? "LOCKED" : "UNLOCKED"}
            </div>
          </div>

          <div className="device-footer">
            <div>
              <span>Device ID</span>
              <strong>{deviceId}</strong>
            </div>
            <div>
              <span>Connection</span>
              <strong>{backendConnected ? connectionLabel : "Simulation"}</strong>
            </div>
            <div>
              <span>Security</span>
              <strong>{securityStatus}</strong>
            </div>
          </div>
        </div>

        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Latest security information</p>
            </div>
            <History size={20} />
          </div>

          {logs.length === 0 ? (
            <div className="empty-activity">
              <div className="empty-icon">
                <Clock3 size={25} />
              </div>
              <h4>No activity recorded</h4>
              <p>
                Events appear here when you run a simulation or verify an OTP.
              </p>
            </div>
          ) : (
            <div className="log-list">
              {logs.slice(0, 4).map((item) => (
                <div key={item.id} className="log-row">
                  <div className={`log-badge ${item.status.toLowerCase()}`}>
                    <CheckCircle2 size={15} />
                  </div>
                  <div className="log-body">
                    <div className="log-top">
                      <strong>{item.title}</strong>
                      <span className="log-time">{item.timestamp}</span>
                    </div>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="activity-footer">
            <CheckCircle2 size={17} />
            {logs.length === 0
              ? "Waiting for system events"
              : `${logs.length} event(s) synced from SQLite`}
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>SECUREBOX © 2026</span>
        <span>SMART DOCUMENT SECURITY SYSTEM</span>
      </footer>
    </div>
  );
}

function StatusCard({ icon: Icon, label, value, detail, color }) {
  return (
    <div className="status-card">
      <div className={`status-icon ${color}`}>
        <Icon size={21} />
      </div>
      <span className="status-label">{label}</span>
      <h3>{value}</h3>
      <p>{detail}</p>
    </div>
  );
}

export default App;