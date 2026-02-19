import { Link } from "react-router-dom";

function CtaSection() {
  return (
    <section className="cta-wrap">
      <div className="container">
        <div className="cta-panel">
          <div className="cta-orb cta-orb-top" aria-hidden="true" />
          <div className="cta-orb cta-orb-bottom" aria-hidden="true" />

          <h2>Ready to elevate your event?</h2>
          <p>
            Discover the best local talent or showcase your own skills on ArtNest today. Join a
            community where art and opportunity meet.
          </p>

          <div className="cta-actions">
            <Link className="button button-cta-primary" to="/register">
              Join Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CtaSection;