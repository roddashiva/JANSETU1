import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        JanSetu
      </Link>
      <nav className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/plan">Plan a Trip</Link>
        <Link to="/explore">Explore India</Link>
        <Link to="/hidden-gems">Hidden Gems</Link>
        <Link to="/about">About</Link>
      </nav>
      <div className="navbar-actions">
        {user ? (
          <>
            <span className="navbar-user">Hi, {user.fullName?.split(" ")[0] || user.username}</span>
            <button className="btn btn-ghost" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-ghost">
            Login
          </Link>
        )}
      </div>
    </header>
  );
}
