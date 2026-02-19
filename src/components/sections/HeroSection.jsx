import { Link } from "react-router-dom";

function HeroSection() {
  return (
    <section className="hero" aria-label="Hero">
      <div className="hero-split hero-left" aria-hidden="true" />
      <div className="hero-split hero-right" aria-hidden="true" />
      <div className="hero-overlay" aria-hidden="true" />

      <div className="container hero-content">
        <h1>
          Where Local Talent
          <br />
          <span>Meets Your Moments</span>
        </h1>
        <p>
          The premium destination to discover world-class local artists, from mesmerizing Mehndi
          designers to soulful musicians, for your most precious celebrations.
        </p>

        <div className="hero-actions">
          <Link className="button button-hero-primary" to="/register">
            Join Us
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;