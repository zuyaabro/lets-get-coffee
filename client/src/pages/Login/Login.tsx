import { API_URL } from "../../config/api";
import { Link, useNavigate } from "react-router";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { useAuth } from "../../context/useAuth";
import "./Login.scss";
import Footer from "../../components/Footer/Footer";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { setIsLoggedIn, setUserId } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error);
        return;
      }

      setSuccess(data.message);
      setIsLoggedIn(true);
      setUserId(data.user.id);
      navigate("/cafes", { replace: true });
    } catch {
      setError("Unable to connect. Please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="login">
        <div className="login__container">
          <h1 className="login__title">Welcome Back!</h1>

          <p className="login__description">
            Log in to share your coffee experiences.
          </p>

          <form className="login__form" onSubmit={handleSubmit}>
            <input
              className="login__input"
              type="email"
              placeholder="Enter your email"
              aria-label="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <input
              className="login__input"
              type="password"
              placeholder="Enter your password"
              aria-label="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            {error && (
              <p className="login__error" role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className="login__success" role="status">
                {success}
              </p>
            )}

            <button className="login__button" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="login__signup">
            Don't have an account?{" "}
            <Link className="login__link" to="/signup">
              Create an account
            </Link>
          </p>
        </div>
      </div>
      <div className="login__footer">
        <Footer />
      </div>
    </>
  );
}

export default Login;
