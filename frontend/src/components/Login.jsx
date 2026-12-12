import { useState } from "react";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  KeyRound,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

function Login({ onLoginSuccess }) {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deviceId, setDeviceId] = useState("SB-001");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    if (mode === "register") {
      if (!fullName.trim()) {
        setErrorMessage("Please enter your full name to register.");
        return;
      }
      if (password.length < 6) {
        setErrorMessage("Password should be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return;
      }

      const displayName = fullName.trim();
      setStatusMessage(`Account created for ${displayName} (${deviceId}).`);
      if (onLoginSuccess) {
        onLoginSuccess({
          name: displayName,
          email: email.trim(),
          deviceId: deviceId.trim() || "SB-001",
        });
      }
      return;
    }

    const derivedName =
      email.split("@")[0]?.replace(/[._-]+/g, " ") || "Administrator";
    const formattedName = derivedName.replace(/\b\w/g, (c) => c.toUpperCase());

    setStatusMessage(`Signed in as ${formattedName} (Demo session).`);
    if (onLoginSuccess) {
      onLoginSuccess({
        name: formattedName,
        email: email.trim(),
        deviceId: deviceId.trim() || "SB-001",
      });
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-icon">
            <ShieldCheck size={26} />
          </div>
          <div>
            <span className="eyebrow">SECUREBOX ACCESS PORTAL</span>
            <h2>{mode === "login" ? "Sign in to SecureBox" : "Create your account"}</h2>
          </div>
        </div>

        <p className="auth-subtitle">
          {mode === "login"
            ? "Access your smart locker controls, OTP authorization, and security logs."
            : "Register an operator account and link your primary SecureBox hardware ID."}
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={`auth-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login");
              setErrorMessage("");
              setStatusMessage("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setErrorMessage("");
              setStatusMessage("");
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "register" && (
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <div className="input-box">
                <User size={17} />
                <input
                  id="fullName"
                  type="text"
                  placeholder="Siddhartha Sen"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-box">
              <Mail size={17} />
              <input
                id="email"
                type="email"
                placeholder="owner@securebox.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="deviceId">SecureBox Device ID</label>
            <div className="input-box">
              <KeyRound size={17} />
              <input
                id="deviceId"
                type="text"
                placeholder="SB-001"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-box">
              <Lock size={17} />
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {mode === "register" && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-box">
                <Lock size={17} />
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {errorMessage && <div className="form-alert error">{errorMessage}</div>}

          {statusMessage && (
            <div className="form-alert success">
              <CheckCircle2 size={16} />
              <span>{statusMessage}</span>
            </div>
          )}

          <button type="submit" className="primary-btn">
            <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <div className="auth-footnote">
          <span className="demo-tag">FRONTEND PROTOTYPE</span>
          <span>Backend authentication &amp; OTP verification connect in later steps.</span>
        </div>
      </div>
    </div>
  );
}

export default Login;