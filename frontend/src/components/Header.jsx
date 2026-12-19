import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header({ variant = 'default' }) {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    if (variant === 'admin') {
      navigate('/');
    }
  };

  if (variant === 'admin') {
    return (
      <header className="top-header">
        <span className="brand-title">Admin dashboard</span>
        <nav className="header-nav">
          <Link to="/">User view</Link>
          <NavLink to="/profiles" className={({ isActive }) => (isActive ? 'nav-active' : '')}>
            Team Profiles
          </NavLink>
          <button type="button" className="link-btn" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      </header>
    );
  }

  return (
    <header className="top-header">
      <Link to="/" className="brand-title">
        CheckYoSpecs
      </Link>
      <nav className="header-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-active' : '')}>
          Home
        </NavLink>
        <NavLink to="/profiles" className={({ isActive }) => (isActive ? 'nav-active' : '')}>
          Team Profiles
        </NavLink>
        {user ? (
          <>
            <span>{user.email}</span>
            {user.role === 'admin' ? (
              <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-active' : '')}>
                Admin dashboard
              </NavLink>
            ) : null}
            <button type="button" className="link-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <NavLink to="/login" className={({ isActive }) => (isActive ? 'nav-active' : '')}>
            Login
          </NavLink>
        )}
      </nav>
    </header>
  );
}
