import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser, resolveLandingRoute, setAuthSession } from "../services/auth";

const initialForm = {
  emailOrPhone: "",
  password: "",
};

function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({
    type: location.state?.message ? "success" : "",
    message: location.state?.message || "",
  });

  function updateField(field) {
    return (event) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const { token, auth } = await loginUser(form);
      const sessionMeta = setAuthSession(token, auth);
      const nextRoute = resolveLandingRoute(sessionMeta);
      navigate(nextRoute, {
        replace: true,
        state: { message: "Login successful" },
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Unable to login." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="register-shell">
      <div className="register-layout">
        <aside className="register-aside" aria-hidden="true">
          <div className="register-glow register-glow-top" />
          <div className="register-glow register-glow-bottom" />

          <div className="register-aside-content">
            <div className="register-brand">
              <span className="register-brand-icon">
                <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none">
                  <path d="M4 4H17.3334V17.3334H30.6666V30.6666H44V44H4V4Z" fill="currentColor" />
                </svg>
              </span>
              <h2>ArtNest</h2>
            </div>

            <h1>
              Welcome back to <span>ArtNest</span>
            </h1>
            <p>Login to continue and manage your profile.</p>
          </div>
        </aside>

        <main className="register-main">
          <div className="register-form-wrap">
            <header className="register-header">
              <h2>Login</h2>
              <p>Use your email or phone and password.</p>
            </header>

            <form className="register-form" onSubmit={handleSubmit}>
              <label>
                <span>Email or Phone</span>
                <input
                  type="text"
                  placeholder="Enter email or phone"
                  value={form.emailOrPhone}
                  onChange={updateField("emailOrPhone")}
                  required
                />
              </label>

              <label>
                <span>Password</span>
                <div className="password-input">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={updateField("password")}
                    required
                  />
                  <button
                    type="button"
                    className="visibility-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <span className="material-symbols-outlined">visibility</span>
                  </button>
                </div>
              </label>

              <button className="register-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Logging in..." : "Login"}
              </button>

              {status.message && (
                <p className={`register-status ${status.type === "error" ? "error" : "success"}`}>
                  {status.message}
                </p>
              )}

              <p className="register-back">
                New here? <Link to="/register">Create account</Link>
              </p>
              <p className="register-back">
                <Link to="/">Back to landing page</Link>
              </p>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default LoginPage;
