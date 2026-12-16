import { API_URL } from "../../config/api";
import { useState } from "react";
import type { SubmitEvent } from "react";
import "./Signup.scss";
import { Link, useNavigate } from "react-router";

function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("HTTP request unsuccessful", data.error);
        setError(data.error);
        return;
      }

      setSuccess(data.message);
      setSuccess(data.message);
      navigate("/login", { replace: true });
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup">
      <div className="signup__container">
        <h1 className="signup__title">Join the Community!</h1>

        <p className="signup__description">
          Discover new cafés and share your coffee experiences.
        </p>

        <form className="signup__form" onSubmit={handleSubmit}>
          <input
            className="signup__input"
            type="text"
            placeholder="Enter a username"
            aria-label="Username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <input
            className="signup__input"
            type="email"
            placeholder="Enter your email"
            aria-label="Email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <input
            className="signup__input"
            type="password"
            placeholder="Enter your password"
            aria-label="Password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && (
            <p className="signup__error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="signup__success" role="status">
              {success}
            </p>
          )}

          <button className="signup__button" type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="signup__login">
          Already have an account?{" "}
          <Link className="signup__link" to="/login">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
