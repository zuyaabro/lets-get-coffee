import { Link } from "react-router";
import { useAuth } from "../context/useAuth";
import { useState } from "react";

function NavBar() {
  const { isLoggedIn, setIsLoggedIn, authLoading, setUserId } = useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const handleLogout = async () => {
    setLogoutError(null);
    try {
      const response = await fetch("http://localhost:3000/api/auth/logout", {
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
    <nav>
      <p>Let's Get Coffee</p>
      <div>
        <Link to="/">Home </Link>
        <Link to="cafes"> Cafes </Link>
        {!authLoading &&
          (isLoggedIn ? (
            <button type="button" onClick={handleLogout}>
              Log Out
            </button>
          ) : (
            <Link to="login">Login</Link>
          ))}
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
    </nav>
  );
}

export default NavBar;
