import "./Explore.scss";
import { useState, useEffect } from "react";
import columbusCafe from "../../assets/images/columbusCafe.jpg";
import rythmZero from "../../assets/images/rythmZero.jpg";
import archCafe from "../../assets/images/archCafe.jpg";
import { Link } from "react-router";
import type { Cafe } from "../../types/Cafe";

const cafeImages: Record<number, string> = {
  2: columbusCafe,
  3: rythmZero,
  1: archCafe,
};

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
      <h2 className="explore__title">Personal Favourites</h2>
      {isLoading && <p>Loading cafés...</p>}
      {error && <p role="alert">{error}</p>}
      <div className="explore__grid">
        {cafes.slice(0, 3).map((cafe) => (
          <div className="explore__card" key={cafe.id}>
            <div className="explore__card-content">
              <span className="explore__card-label"> COFFEE DIARY</span>

              <h3 className="explore__card-title">{cafe.name}</h3>

              <p className="explore__card-city">{cafe.city}</p>
              <Link to={`/cafes/${cafe.id}`} className="explore__card-action">
                EXPLORE CAFÉ
              </Link>
            </div>

            <img
              src={cafeImages[cafe.id]}
              alt={cafe.name}
              className="explore__card-image"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export default Explore;
