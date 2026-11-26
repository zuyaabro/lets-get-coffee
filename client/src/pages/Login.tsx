import { Link } from "react-router";
function Login() {
  return (
    <div>
      <h1>Login</h1>
      <form className="login-form">
        <input type="email" placeholder="Enter your email" />
        <input type="password" placeholder="Enter your password" />
        <button type="submit"> Login </button>
      </form>
      <p>
        Don't have an account? <Link to="/signup">Create an account</Link>
      </p>
    </div>
  );
}

export default Login;
