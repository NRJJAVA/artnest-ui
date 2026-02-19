import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  fetchCurrentUser,
  getAuthMeta,
  getAuthToken,
  registerArtist,
  resolveLandingRoute,
  setDefaultMode,
  updateAuthMeta,
} from "../services/auth";

const initialArtist = {
  bio: "",
  serviceCategory: "",
  location: "",
  hourlyRate: "",
  experienceInYears: "",
  portfolioUrl: "",
};

function OnboardingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [artistForm, setArtistForm] = useState(initialArtist);
  const [showArtistForm, setShowArtistForm] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmittingArtist, setIsSubmittingArtist] = useState(false);

  const welcomeMessage = useMemo(() => location.state?.message || "Login Successful", [location.state]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    const nextRoute = resolveLandingRoute(getAuthMeta());
    if (nextRoute !== "/onboarding") {
      navigate(nextRoute, { replace: true });
      return;
    }

    let active = true;

    async function loadProfile() {
      try {
        const response = await fetchCurrentUser(token);
        if (active) {
          setProfile(response?.data || null);
        }
      } catch (_error) {
        if (active) {
          navigate("/login", { replace: true });
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [navigate]);

  function updateArtist(field) {
    return (event) => {
      setArtistForm((prev) => ({ ...prev, [field]: event.target.value }));
    };
  }

  async function handleArtistSubmit(event) {
    event.preventDefault();
    setIsSubmittingArtist(true);
    setStatus({ type: "", message: "" });

    const payload = {
      ...artistForm,
      hourlyRate: Number(artistForm.hourlyRate),
      experienceInYears: Number(artistForm.experienceInYears),
      setAsDefaultMode: true,
    };

    try {
      await registerArtist(payload);
      navigate("/artist-profile", { replace: true, state: { profile } });
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Unable to register artist profile." });
    } finally {
      setIsSubmittingArtist(false);
    }
  }

  async function handleCustomerModeSelect() {
    try {
      await setDefaultMode("CUSTOMER");
      updateAuthMeta({ onboardingCompleted: true, defaultMode: "CUSTOMER" });
      navigate("/profile", { replace: true, state: { profile } });
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Unable to set default mode." });
    }
  }

  return (
    <div className="onboard-shell">
      <header className="onboard-header">
        <div className="onboard-brand">
          <span className="material-symbols-outlined">auto_awesome</span>
          <h1>ArtNest</h1>
        </div>
        <div className="onboard-icons">
          <span className="material-symbols-outlined">notifications</span>
          <span className="material-symbols-outlined">account_circle</span>
        </div>
      </header>

      <main className="onboard-main">
        <div className="onboard-intro">
          <p className="onboard-badge">
            <span className="material-symbols-outlined">verified_user</span>
            {welcomeMessage}
          </p>
          <h2>
            Welcome to ArtNest! <br /> Let&apos;s get you started.
          </h2>
          <p>
            Choose how you want to experience our community. You can always change your preference
            in settings later.
          </p>
          {profile?.name ? <p className="onboard-user">Signed in as {profile.name}</p> : null}
        </div>

        <section className="onboard-cards">
          <article className="onboard-card">
            <div className="onboard-icon-circle">
              <span className="material-symbols-outlined">person_search</span>
            </div>
            <h3>I am a Customer</h3>
            <p>Find and book talented artists for your events, from Mehndi to live singers.</p>
            <button className="onboard-primary-btn" type="button" onClick={handleCustomerModeSelect}>
              Find Artists
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </article>

          <article className="onboard-card">
            <div className="onboard-icon-circle">
              <span className="material-symbols-outlined">palette</span>
            </div>
            <h3>I am an Artist</h3>
            <p>Showcase your portfolio, register your services, and start earning from bookings.</p>
            <button className="onboard-primary-btn" type="button" onClick={() => setShowArtistForm((prev) => !prev)}>
              {showArtistForm ? "Hide Form" : "Create Profile"}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </article>
        </section>

        {status.message && !showArtistForm && (
          <p className={`register-status ${status.type === "error" ? "error" : "success"}`}>
            {status.message}
          </p>
        )}

        {showArtistForm && (
          <section className="artist-form-panel">
            <h3>Artist Registration</h3>
            <form className="artist-form-grid" onSubmit={handleArtistSubmit}>
              <label>
                <span>Bio</span>
                <input type="text" value={artistForm.bio} onChange={updateArtist("bio")} required />
              </label>
              <label>
                <span>Service Category</span>
                <input
                  type="text"
                  value={artistForm.serviceCategory}
                  onChange={updateArtist("serviceCategory")}
                  required
                />
              </label>
              <label>
                <span>Location</span>
                <input type="text" value={artistForm.location} onChange={updateArtist("location")} required />
              </label>
              <label>
                <span>Hourly Rate</span>
                <input
                  type="number"
                  step="0.1"
                  value={artistForm.hourlyRate}
                  onChange={updateArtist("hourlyRate")}
                  required
                />
              </label>
              <label>
                <span>Experience (Years)</span>
                <input
                  type="number"
                  value={artistForm.experienceInYears}
                  onChange={updateArtist("experienceInYears")}
                  required
                />
              </label>
              <label>
                <span>Portfolio URL</span>
                <input
                  type="url"
                  value={artistForm.portfolioUrl}
                  onChange={updateArtist("portfolioUrl")}
                  required
                />
              </label>

              <button className="onboard-primary-btn" type="submit" disabled={isSubmittingArtist}>
                {isSubmittingArtist ? "Submitting..." : "Submit Artist Profile"}
              </button>
            </form>

            {status.message && (
              <p className={`register-status ${status.type === "error" ? "error" : "success"}`}>
                {status.message}
              </p>
            )}
          </section>
        )}

        <div className="onboard-progress-wrap">
          <div className="onboard-progress-row">
            <span>Onboarding Progress</span>
            <span>Step 1 of 2</span>
          </div>
          <div className="onboard-progress-track">
            <div className="onboard-progress-value" />
          </div>
          <p>Select your primary role to continue</p>
        </div>

        <p className="onboard-footer">
          <Link to="/">Back to Landing</Link>
        </p>
      </main>
    </div>
  );
}

export default OnboardingPage;
