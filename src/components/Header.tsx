
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import "./Header.css";

type LoggedInUser = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

const getLoggedInUser = (): LoggedInUser | null => {
  try {
    const savedUser =
      localStorage.getItem("coursehub_user") ||
      sessionStorage.getItem("coursehub_user");

    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error("Unable to read user:", error);
    return null;
  }
};

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [user, setUser] = useState<LoggedInUser | null>(getLoggedInUser);

  const navigate = useNavigate();

  // Update user information when login state changes
  useEffect(() => {
    const updateUser = () => {
      setUser(getLoggedInUser());
    };

    window.addEventListener("storage", updateUser);
    window.addEventListener("authChanged", updateUser);

    return () => {
      window.removeEventListener("storage", updateUser);
      window.removeEventListener("authChanged", updateUser);
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    // Clear authentication information
    localStorage.removeItem("coursehub_token");
    localStorage.removeItem("coursehub_user");

    sessionStorage.removeItem("coursehub_token");
    sessionStorage.removeItem("coursehub_user");

    // Update header immediately
    setUser(null);
    setProfileDropdownOpen(false);
    setMenuOpen(false);

    // Notify other components
    window.dispatchEvent(new Event("authChanged"));

    // Redirect to login
    navigate("/login", { replace: true });
  };

  const userName = user?.full_name || "User";

  const userRole =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "student"
      ? "Student"
      : "User";

  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <header className="site-header">
      <div className="header-inner">

        {/* Logo */}
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">C</span>

          <span className="brand-text">
            Course<span>Hub</span>
          </span>
        </Link>

        {/* Mobile Menu Button */}
        <button
          className="menu-toggle"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        {/* Navigation */}
        <nav className={`header-nav ${menuOpen ? "nav-open" : ""}`}>
          <Link to="/" onClick={closeMenu}>
            Home
          </Link>

          <Link to="/courses" onClick={closeMenu}>
            Courses
          </Link>

          <Link to="/about" onClick={closeMenu}>
            About
          </Link>
        </nav>

        {/* User Profile / Login */}
        <div className="header-profile">

          {user ? (
            <>
              {/* Logged-in User */}
              <button
                type="button"
                className="profile-trigger"
                aria-expanded={profileDropdownOpen}
                onClick={() =>
                  setProfileDropdownOpen(!profileDropdownOpen)
                }
              >
                <div className="profile-avatar">
                  {userInitial}
                </div>

                <div className="profile-info">
                  <span className="profile-name">
                    {userName}
                  </span>

                  <span className="profile-role">
                    {userRole}
                  </span>
                </div>

                <span className="profile-arrow">
                  {profileDropdownOpen ? "▲" : "▼"}
                </span>
              </button>

              {/* Profile Dropdown */}
              {profileDropdownOpen && (
                <div className="profile-dropdown">
                  <div className="dropdown-user-info">
                    <strong>{userName}</strong>
                    <span>{user.email}</span>
                  </div>

                  <div className="dropdown-divider" />

                  <Link
                    to="/profile"
                    className="dropdown-item"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <span>👤</span>
                    My Profile
                  </Link>

                  <button
                    type="button"
                    className="dropdown-item logout-item"
                    onClick={handleLogout}
                  >
                    <span>↪</span>
                    Logout
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Logged-out User */
            <Link
              to="/login"
              className="header-login-button"
              onClick={closeMenu}
            >
              Login
            </Link>
          )}

        </div>
      </div>
    </header>
  );
};

export default Header;
