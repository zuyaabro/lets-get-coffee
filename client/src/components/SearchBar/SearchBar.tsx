import { useState } from "react";
import { Link } from "react-router";
import CafeCard from "../CafeCard/CafeCard";
import type { Cafe } from "../../types/Cafe";
import "./SearchBar.scss";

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
      <div className="search-bar__controls">
        <input
          className="search-bar__input"
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by café name or city..."
          aria-label="Search cafés by name or city"
        />

        <Link to="/cafes/add" className="search-bar__add-button">
          + Add Café
        </Link>
      </div>
      <div className="search-bar__grid">
        {filteredCafes.map((cafe) => (
          <CafeCard
            key={cafe.id}
            id={cafe.id}
            name={cafe.name}
            city={cafe.city}
            address={cafe.address}
          />
        ))}
      </div>
      {filteredCafes.length === 0 && <p>No Cafes Found!</p>}
    </div>
  );
}

export default SearchBar;
