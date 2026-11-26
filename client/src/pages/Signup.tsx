function Signup() {
  return (
    <div>
      <h1>Create Account</h1>
      <form className="signup-form">
        <input type="text" placeholder="Enter a username" />
        <input type="email" placeholder="Enter your email" />
        <input type="password" placeholder="Enter your password" />
        <button type="submit">Signup</button>
      </form>
    </div>
  );
}

export default Signup;
