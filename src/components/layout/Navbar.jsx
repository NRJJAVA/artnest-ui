import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="nav-wrap">
      <nav className="container nav-row" aria-label="Primary">
        <div className="brand-wrap">
          <span className="brand-mark" aria-hidden="true">
            <span className="material-symbols-outlined">grid_view</span>
          </span>
          <p className="brand-title">
            Art<span>Nest</span>
          </p>
        </div>

        <ul className="nav-links" role="list">
          <li>
            <a href="#">Categories</a>
          </li>
          <li>
            <a href="#">How it Works</a>
          </li>
          <li>
            <a href="#">Pricing</a>
          </li>
        </ul>

        <div className="nav-actions">
          <Link className="button nav-link-button" to="/login">
            Login
          </Link>
          <Link className="button button-primary" to="/register">
            Join Us
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;