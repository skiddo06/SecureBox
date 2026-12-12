import { useState, useEffect } from "react";
import {
  KeyRound,
  LockKeyhole,
  Unlock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  ShieldCheck,
} from "lucide-react";

const API_BASE = "http://localhost:8000";

function Authorization({
  deviceId = "SB-001",
  isLocked,
  onSyncFromBackend,
}) {
  const [issuedOtp, setIssuedOtp] = useState("------");
  const [otpInput, setOtpInput] = useState("");
  const [reason, setReason] = useState("Document retrieval");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [statusBanner, setStatusBanner] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const formatCountdown = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleGenerateOtp = async () => {
    setLoading(true);
    setStatusBanner(null);

    try {
      const res = await fetch(`${API_BASE}/api/otp/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          device_id: deviceId,
          reason: reason.trim() || "Access request",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to generate OTP");
      }

      setIssuedOtp(data.otp);
      setOtpInput("");
      setSecondsLeft(data.expires_in_seconds || 300);
      setStatusBanner({
        type: "info",
        text: `Backend generated OTP for ${deviceId}. Valid for 5:00.`,
      });

      if (onSyncFromBackend) {
        await onSyncFromBackend();
      }
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err.message || "Could not reach FastAPI server on port 8000.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndToggle = async (e) => {
    e.preventDefault();

    const cleanedInput = otpInput.trim();
    if (!/^\d{6}$/.test(cleanedInput)) {
      setStatusBanner({
        type: "error",
        text: "Please enter a valid 6-digit numeric OTP.",
      });
      return;
    }

    setLoading(true);
    setStatusBanner(null);

    try {
      const res = await fetch(`${API_BASE}/api/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          device_id: deviceId,
          otp: cleanedInput,
          reason: reason.trim() || "Authorized access",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (onSyncFromBackend) {
          await onSyncFromBackend();
        }
        throw new Error(data.detail || "OTP verification failed");
      }

      setOtpInput("");
      setIssuedOtp("------");
      setSecondsLeft(0);
      setStatusBanner({
        type: "success",
        text: data.device?.is_locked
          ? `OTP verified by backend. ${deviceId} is now LOCKED.`
          : `OTP verified by backend. ${deviceId} is now UNLOCKED.`,
      });

      if (onSyncFromBackend) {
        await onSyncFromBackend();
      }
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err.message || "Verification error.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <span className="eyebrow">ACCESS CONTROL &amp; OTP</span>
          <h2>One-Time Password Authorization</h2>
          <p>
            Request a 6-digit OTP from FastAPI and verify it to lock or unlock{" "}
            {deviceId}.
          </p>
        </div>
        <div className="welcome-icon">
          <KeyRound size={42} />
        </div>
      </section>

      <div className="authz-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Active Backend OTP</h3>
              <p>Issued by FastAPI (demo display before SMS/email)</p>
            </div>
            <span className="demo-tag">LIVE API</span>
          </div>

          <div className="otp-display-box">
            <span className="status-label">CURRENT 6-DIGIT CODE</span>
            <div className="otp-code">{issuedOtp}</div>
            <div className="otp-meta">
              <Clock3 size={15} />
              <span>
                {secondsLeft > 0
                  ? `Expires in ${formatCountdown(secondsLeft)}`
                  : "No active timer"}
              </span>
            </div>
          </div>

          <div className="otp-state-row">
            <div>
              <span>Current Lock State</span>
              <strong>{isLocked ? "Locked" : "Unlocked"}</strong>
            </div>
            <span className={`pill-badge ${isLocked ? "locked" : "unlocked"}`}>
              {isLocked ? <LockKeyhole size={14} /> : <Unlock size={14} />}
              {isLocked ? "LOCKED" : "UNLOCKED"}
            </span>
          </div>

          <button
            type="button"
            className="secondary-btn full-width-btn"
            onClick={handleGenerateOtp}
            disabled={loading}
          >
            <RefreshCw size={16} />
            <span>{loading ? "Working..." : "Generate New OTP"}</span>
          </button>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Verify &amp; Control Lock</h3>
              <p>Backend validates OTP and updates lock state</p>
            </div>
            <ShieldCheck size={20} />
          </div>

          <form onSubmit={handleVerifyAndToggle} className="auth-form">
            <div className="form-group">
              <label htmlFor="accessReason">Access Purpose</label>
              <input
                id="accessReason"
                type="text"
                className="text-input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Document retrieval or deposit"
              />
            </div>

            <div className="form-group">
              <label htmlFor="otpInput">Enter 6-Digit OTP</label>
              <input
                id="otpInput"
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="text-input otp-input"
                placeholder="000000"
                value={otpInput}
                onChange={(e) =>
                  setOtpInput(e.target.value.replace(/\D/g, ""))
                }
              />
            </div>

            {statusBanner && (
              <div
                className={`form-alert ${
                  statusBanner.type === "error" ? "error" : "success"
                }`}
              >
                {statusBanner.type === "error" ? (
                  <AlertTriangle size={16} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                <span>{statusBanner.text}</span>
              </div>
            )}

            <button type="submit" className="primary-btn" disabled={loading}>
              {isLocked ? <Unlock size={17} /> : <LockKeyhole size={17} />}
              <span>
                {isLocked ? "Verify OTP & Unlock Box" : "Verify OTP & Lock Box"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Authorization;