import { useState } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  KeyRound,
  History,
  Settings,
  Wifi,
  LockKeyhole,
  Activity,
  Clock3,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Authorization", icon: KeyRound },
  { name: "Activity History", icon: History },
  { name: "Settings", icon: Settings },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenu(false);
  };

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
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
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
            <div className="avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>System Owner</span>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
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
            <div className="connection">
              <span className="status-dot" />
              Demo Mode
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
          </div>
        </header>

        {activePage === "Dashboard" && <Dashboard />}
        {activePage === "Authorization" && (
          <Placeholder
            icon={KeyRound}
            title="Authorization"
            description="Secure OTP-based access authorization will be implemented in a later development step."
          />
        )}
        {activePage === "Activity History" && (
          <Placeholder
            icon={History}
            title="Activity History"
            description="Access records, timestamps and security events will appear here once event logging is connected."
          />
        )}
        {activePage === "Settings" && (
          <Placeholder
            icon={Settings}
            title="Settings"
            description="Device configuration and account preferences will be developed in a later step."
          />
        )}
      </main>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <span className="eyebrow">SECURITY OVERVIEW</span>
          <h2>Welcome to SecureBox.</h2>
          <p>
            Monitor your security system and manage authorized access
            from one place.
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
        <span className="demo-tag">SIMULATED DATA</span>
      </section>

      <section className="stats-grid">
        <StatusCard
          icon={Wifi}
          label="Device Connection"
          value="Demo Mode"
          detail="Hardware not connected"
          color="olive"
        />
        <StatusCard
          icon={LockKeyhole}
          label="Lock Status"
          value="Locked"
          detail="Simulated security state"
          color="green"
        />
        <StatusCard
          icon={ShieldCheck}
          label="Security Status"
          value="Normal"
          detail="No simulated alerts"
          color="green"
        />
        <StatusCard
          icon={Activity}
          label="Lid Status"
          value="Closed"
          detail="Simulated sensor reading"
          color="olive"
        />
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
              SIMULATED
            </span>
          </div>

          <div className="device-visual">
            <div className="device-circle">
              <ShieldCheck size={70} strokeWidth={1.3} />
            </div>
            <h2>SecureBox #001</h2>
            <p>ESP32 device integration pending</p>
            <div className="locked-label">
              <LockKeyhole size={16} />
              LOCKED
            </div>
          </div>

          <div className="device-footer">
            <div>
              <span>Device ID</span>
              <strong>SB-001</strong>
            </div>
            <div>
              <span>Connection</span>
              <strong>Simulation</strong>
            </div>
            <div>
              <span>Security</span>
              <strong>Normal</strong>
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

          <div className="empty-activity">
            <div className="empty-icon">
              <Clock3 size={25} />
            </div>
            <h4>No activity recorded</h4>
            <p>
              Security events will appear here when the backend
              event logging system is implemented.
            </p>
          </div>

          <div className="activity-footer">
            <CheckCircle2 size={17} />
            Waiting for system events
          </div>
        </div>
      </section>

      <section className="notice-panel">
        <AlertTriangle size={21} />
        <div>
          <strong>Development Mode</strong>
          <p>
            All device readings displayed on this dashboard are
            demonstration values. No physical lock is currently
            connected or being controlled.
          </p>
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

function Placeholder({ icon: Icon, title, description }) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-icon">
        <Icon size={35} />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      <span className="coming-soon">DEVELOPMENT IN PROGRESS</span>
    </div>
  );
}

export default App;