import { API_URL } from "./config/api";
import "./app.scss";
import { Routes, Route } from "react-router";
import Hero from "./components/Hero/Hero";
import Navbar from "./components/NavBar/NavBar";
import CafeDetail from "./pages/CafeDetail/CafeDetail";
import CafeList from "./pages/CafeList/CafeList";
import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import { useEffect } from "react";
import { UserProfileWithKey } from "./pages/UserProfile";
import AddCafe from "./pages/AddCafe/AddCafe";
import AboutSection from "./components/AboutSection/AboutSection";
import Footer from "./components/Footer/Footer";
import Explore from "./components/Explore/Explore";

function App() {
  useEffect(() => {
    const fetchMessage = async () => {
      try {
        const response = await fetch(`${API_URL}/api/hello`);

        if (!response.ok) {
          throw new Error("Failed to fetch message");
        }
        const data = await response.json();
        console.log(data);
      } catch (error) {
        console.error("Error fetching message:", error);
      }
    };
    fetchMessage();
  }, []);
  return (
    <div>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <Explore />
              <AboutSection />
              <Footer />
            </>
          }
        />
        <Route path="/cafes/:id" element={<CafeDetail />} />
        <Route path="/cafes" element={<CafeList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/users/:id" element={<UserProfileWithKey />} />
        <Route path="/cafes/add" element={<AddCafe />} />
      </Routes>
    </div>
  );
}

export default App;
