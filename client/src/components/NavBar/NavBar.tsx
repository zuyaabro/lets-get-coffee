import { API_URL } from "../../config/api";
import { Link } from "react-router";
import { useAuth } from "../../context/useAuth";
import { useState } from "react";
import "./NavBar.scss";

function NavBar() {
  const { isLoggedIn, setIsLoggedIn, authLoading, setUserId } = useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const handleLogout = async () => {
    setLogoutError(null);
    try {
      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        setIsLoggedIn(false);
        setUserId(null); //clear user's ID
      } else {
        setLogoutError("Unable to log out. Please try again.");
      }
    } catch (error) {
      setLogoutError("Unable to log out. Please try again.");
      console.error("Error during logout", error);
    }
  };
  return (
    <nav className="navbar">
      <p className="navbar__brand">Let's Get Coffee</p>
      <div className="navbar__links">
        <Link to="/">HOME </Link>
        <Link to="cafes"> CAFÉS </Link>
        {!authLoading &&
          (isLoggedIn ? (
            <button
              className="navbar__logout"
              type="button"
              onClick={handleLogout}
            >
              LOG OUT
            </button>
          ) : (
            <Link to="login">LOGIN</Link>
          ))}
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
    </nav>
  );
}

export default NavBar;
