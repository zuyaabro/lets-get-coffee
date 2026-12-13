import "./Explore.scss";
import { useState, useEffect } from "react";

import type { Cafe } from "../../types/Cafe";

function Explore() {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCafes = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/cafes");

        if (!response.ok) {
          throw new Error("Error fetching new cafes");
        }

        const data: Cafe[] = await response.json();
        setCafes(data);
      } catch (error) {
        console.error("Error fetching cafes", error);
        setError("Unable to load cafés. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCafes();
  }, []);

  return (
    <section className="explore">
      <h2 className="explore__title">My Personal Favourites</h2>
      {isLoading && <p>Loading cafés...</p>}
      {error && <p role="alert">{error}</p>}
      <div className="explore__grid">
        {cafes.slice(0, 3).map((cafe) => (
          <div className="explore__card" key={cafe.id}>
            <h3>{cafe.name}</h3>
            <p>{cafe.city}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Explore;
