import "./App.css";
import { Routes, Route } from "react-router";
import Hero from "./components/Hero";
import Navbar from "./components/NavBar";
import SearchBar from "./components/SearchBar";
import CafeDetail from "./pages/CafeDetail";
import CafeList from "./pages/CafeList";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import UserProfile from "./pages/UserProfile";

function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <SearchBar />
            </>
          }
        />
        <Route path="/cafes/:id" element={<CafeDetail />} />
        <Route path="/cafes" element={<CafeList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/users/:id" element={<UserProfile />} />
      </Routes>
    </div>
  );
}

export default App;
