import { useState } from "react";
import {
  Settings as SettingsIcon,
  Cpu,
  Bell,
  Shield,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";

const DEFAULT_SETTINGS = {
  deviceName: "SecureBox #001",
  deviceId: "SB-001",
  apiBaseUrl: "http://localhost:8000",
  autoLockSeconds: 15,
  otpExpiryMinutes: 5,
  tamperAlerts: true,
  lidOpenNotifications: true,
  demoMode: true,
};

function Settings() {
  const [form, setForm] = useState(DEFAULT_SETTINGS);
  const [savedNotice, setSavedNotice] = useState("");

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedNotice("");
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSavedNotice(
      "Settings updated locally. Backend persistence will be connected when FastAPI is integrated."
    );
  };

  const handleReset = () => {
    setForm(DEFAULT_SETTINGS);
    setSavedNotice("Settings restored to default values.");
  };

  return (
    <form className="settings-page" onSubmit={handleSave}>
      <section className="welcome-section">
        <div>
          <span className="eyebrow">SYSTEM CONFIGURATION</span>
          <h2>SecureBox Settings</h2>
          <p>
            Configure device details, lock timing, OTP window length, and alert
            preferences.
          </p>
        </div>
        <div className="welcome-icon">
          <SettingsIcon size={42} />
        </div>
      </section>

      <div className="settings-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Device &amp; Backend</h3>
              <p>Locker identity and FastAPI endpoint</p>
            </div>
            <Cpu size={20} />
          </div>

          <div className="form-group">
            <label htmlFor="deviceName">Device Label</label>
            <input
              id="deviceName"
              className="text-input"
              type="text"
              value={form.deviceName}
              onChange={(e) => updateField("deviceName", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="deviceIdSetting">Device ID</label>
            <input
              id="deviceIdSetting"
              className="text-input"
              type="text"
              value={form.deviceId}
              onChange={(e) => updateField("deviceId", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="apiBaseUrl">Backend API URL</label>
            <input
              id="apiBaseUrl"
              className="text-input"
              type="text"
              value={form.apiBaseUrl}
              onChange={(e) => updateField("apiBaseUrl", e.target.value)}
            />
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Security &amp; Alerts</h3>
              <p>Lock timer, OTP validity, and notifications</p>
            </div>
            <Shield size={20} />
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label htmlFor="autoLockSeconds">Auto-Lock (seconds)</label>
              <input
                id="autoLockSeconds"
                className="text-input"
                type="number"
                min="5"
                max="300"
                value={form.autoLockSeconds}
                onChange={(e) =>
                  updateField("autoLockSeconds", Number(e.target.value))
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="otpExpiryMinutes">OTP Validity (minutes)</label>
              <input
                id="otpExpiryMinutes"
                className="text-input"
                type="number"
                min="1"
                max="30"
                value={form.otpExpiryMinutes}
                onChange={(e) =>
                  updateField("otpExpiryMinutes", Number(e.target.value))
                }
              />
            </div>
          </div>

          <label className="toggle-row">
            <div>
              <strong>Tamper &amp; Forced-Entry Alerts</strong>
              <span>Highlight abnormal lid or lock events immediately</span>
            </div>
            <input
              type="checkbox"
              checked={form.tamperAlerts}
              onChange={(e) => updateField("tamperAlerts", e.target.checked)}
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Lid Open Notifications</strong>
              <span>Notify when the enclosure lid opens or closes</span>
            </div>
            <input
              type="checkbox"
              checked={form.lidOpenNotifications}
              onChange={(e) =>
                updateField("lidOpenNotifications", e.target.checked)
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Simulated / Demo Mode</strong>
              <span>Use placeholder readings while ESP32 hardware is offline</span>
            </div>
            <input
              type="checkbox"
              checked={form.demoMode}
              onChange={(e) => updateField("demoMode", e.target.checked)}
            />
          </label>
        </div>
      </div>

      {savedNotice && (
        <div className="form-alert success settings-banner">
          <CheckCircle2 size={17} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="settings-actions">
        <button type="button" className="secondary-btn" onClick={handleReset}>
          <RotateCcw size={16} />
          <span>Reset Defaults</span>
        </button>
        <button type="submit" className="primary-btn">
          <Save size={16} />
          <span>Save Settings</span>
        </button>
      </div>
    </form>
  );
}

export default Settings;