function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <section>
          <div className="brand-wrap">
            <span className="brand-mark" aria-hidden="true">
              <span className="material-symbols-outlined">grid_view</span>
            </span>
            <p className="brand-title">
              Art<span>Nest</span>
            </p>
          </div>
          <p className="footer-copy">
            ArtNest is the premier platform for discovering and booking top-tier local artistic
            talent. We bring creativity directly to your celebrations.
          </p>
        </section>

        <section>
          <h4>Explore</h4>
          <a href="#">All Categories</a>
          <a href="#">Featured Artists</a>
          <a href="#">Top Venues</a>
          <a href="#">Bookings</a>
        </section>

        <section>
          <h4>Artists</h4>
          <a href="#">Become a Talent</a>
          <a href="#">Talent Dashboard</a>
          <a href="#">Success Stories</a>
          <a href="#">ArtNest Blog</a>
        </section>

        <section>
          <h4>Support</h4>
          <a href="#">Contact Us</a>
          <a href="#">Help Center</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </section>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 ArtNest Interactive. All rights reserved.</p>
        <div>
          <p>
            <span className="material-symbols-outlined">language</span> English (US)
          </p>
          <p>
            <span className="material-symbols-outlined">payments</span> USD
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
