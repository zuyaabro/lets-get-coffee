import SearchBar from "../components/SearchBar";
import { useState, useEffect } from "react";
import type { Cafe } from "../types/Cafe";

function CafeList() {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  useEffect(() => {
    const fetchCafes = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/cafes");

        if (!response.ok) {
          throw new Error("Failed to fetch cafes");
        }

        const data: Cafe[] = await response.json();
        setCafes(data);
      } catch (error) {
        console.error("Error fetching cafes:", error);
      }
    };
    fetchCafes();
  }, []);
  return (
    <div>
      <h1>Explore Cafes</h1>
      <SearchBar cafes={cafes} />
    </div>
  );
}

export default CafeList;
