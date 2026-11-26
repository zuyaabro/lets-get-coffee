import { Link } from "react-router";
function NavBar() {
  return (
    <nav>
      <p>Let's Get Coffee</p>
      <div>
        <Link to="/">Home </Link>
        <Link to="cafes"> Cafes </Link>
        <Link to="login">Login </Link>
      </div>
    </nav>
  );
}

export default NavBar;
