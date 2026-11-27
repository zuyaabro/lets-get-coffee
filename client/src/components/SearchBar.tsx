import { useState } from "react";
import CafeCard from "./CafeCard";
import type { Cafe } from "../types/Cafe";

type SearchBarProps = {
  cafes: Cafe[];
};

function SearchBar({ cafes }: SearchBarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const search = searchTerm.toLowerCase();
  const filteredCafes = cafes.filter((cafe) => {
    return (
      cafe.city.toLowerCase().includes(search) ||
      cafe.name.toLowerCase().includes(search)
    );
  });
  return (
    <div>
      <input
        type="text"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search Cafes..."
      ></input>
      {filteredCafes.map((cafe) => (
        <CafeCard
          key={cafe.id}
          id={cafe.id}
          name={cafe.name}
          city={cafe.city}
        />
      ))}
      {filteredCafes.length === 0 && <p>No Cafes Found!</p>}
    </div>
  );
}

export default SearchBar;
