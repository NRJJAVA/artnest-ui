import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/auth";

const initialForm = {
  fullName: "",
  email: "",
  password: "",
  countryCode: "+91",
  phone: "7335975296",
  address: "",
  gender: "MALE",
};

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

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
      await registerUser(form);
      navigate("/login", {
        replace: true,
        state: { message: "Registration successful. Please login." },
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Unable to register." });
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
              Start your journey with <span>ArtNest</span>
            </h1>
            <p>
              Join a vibrant community connecting local service-based artists with customers
              worldwide.
            </p>

            <div className="register-image-wrap">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDra1nB4FBnPXpEJghtVn8cv_tm9z_FWspya-N67bDZK_3Gr0Qi-x-u1cVx9OJk3fz_KXfJ97v9KnnqwlA0A2h4L48lYHqZrJvhklfdjXrc8SGspoMzAOlkQ8uQZVMSoDVi0Q-B4BSmSll4K689Pu4ubJrGXiYgwu-APSEWEPbmMUUcWbVtBaRoDBIIMeGd_swQHQaDsNyTFW5FDmowWTuSJU8qk1_CwXwqLCcP6Bydi9PuCnRxLSX9L88rHSuX_mtWZKKAb6d0meo"
                alt="Artist workspace"
              />
            </div>
          </div>
        </aside>

        <main className="register-main">
          <div className="register-form-wrap">
            <header className="register-header">
              <h2>Create your account</h2>
              <p>Join our community of artists and art enthusiasts.</p>
            </header>

            <form className="register-form" onSubmit={handleSubmit}>
              <label>
                <span>Full Name</span>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={updateField("fullName")}
                  required
                />
              </label>

              <label>
                <span>Email</span>
                <input
                  type="email"
                  placeholder="example@artnest.com"
                  value={form.email}
                  onChange={updateField("email")}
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

              <label>
                <span>Phone Number</span>
                <div className="phone-input-wrap">
                  <span>{form.countryCode}</span>
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={updateField("phone")}
                    required
                  />
                </div>
              </label>

              <label>
                <span>Address (optional)</span>
                <input
                  type="text"
                  placeholder="Enter your address"
                  value={form.address}
                  onChange={updateField("address")}
                />
              </label>

              <label>
                <span>Gender</span>
                <select value={form.gender} onChange={updateField("gender")} required>
                  <option value="MALE">MALE</option>
                  <option value="FEMALE">FEMALE</option>
                  <option value="OTHER">OTHER</option>
                </select>
              </label>

              <button className="register-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Registering..." : "Register"}
              </button>

              {status.message && (
                <p className={`register-status ${status.type === "error" ? "error" : "success"}`}>
                  {status.message}
                </p>
              )}

              <p className="register-back">
                Already have an account? <Link to="/login">Login</Link>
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

export default RegisterPage;
