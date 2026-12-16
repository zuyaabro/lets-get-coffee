import { API_URL } from "../../config/api";
import SearchBar from "../../components/SearchBar/SearchBar";
import { useState, useEffect } from "react";
import type { Cafe } from "../../types/Cafe";
import "./CafeList.scss";
import Footer from "../../components/Footer/Footer";

function CafeList() {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCafes = async () => {
      try {
        const response = await fetch(`${API_URL}/api/cafes`);

        if (!response.ok) {
          throw new Error("Failed to fetch cafes");
        }

        const data: Cafe[] = await response.json();
        setCafes(data);
      } catch (error) {
        console.error("Error fetching cafes:", error);
        setError("Unable to load cafés. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCafes();
  }, []);
  return (
    <>
      <div className="cafe-list">
        <h1 className="cafe-list__title">Explore Cafés</h1>
        {isLoading && <p>Loading cafés...</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && !error && <SearchBar cafes={cafes} />}
      </div>
      <div className="cafe-list__footer">
        <Footer />
      </div>
    </>
  );
}

export default CafeList;
