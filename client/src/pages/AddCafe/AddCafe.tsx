import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import "./AddCafe.scss";

type CafeSuggestion = {
  name: string;
  city: string;
  address: string;
  placeId: string;
};

function AddCafe() {
  const [searchTerm, setSearchTerm] = useState("");
  const [city, setCity] = useState("");
  const [suggestions, setSuggestions] = useState<CafeSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedCafe, setSelectedCafe] = useState<CafeSuggestion | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      if (!searchTerm.trim()) {
        setSuggestions([]);
        setIsLoading(false);
        setSearchError("");
        return;
      }

      try {
        setIsLoading(true);
        setSearchError("");
        const response = await fetch(
          `http://localhost:3000/api/cafes/search?q=${encodeURIComponent(searchTerm.trim())}&city=${encodeURIComponent(city.trim())}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          setSearchError("Unable to search cafés. Please try again.");
          setSuggestions([]);
          return;
        }

        const data = await response.json();
        setSuggestions(data);
        setHasSearched(true);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Error searching cafes:", error);
        setSearchError("Something went wrong. Please try again.");
        setSuggestions([]);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, city]);

  const handleAddCafe = async () => {
    if (!selectedCafe) {
      return;
    }

    setSaveError("");
    setIsSaving(true);

    try {
      const response = await fetch("http://localhost:3000/api/cafes", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(selectedCafe),
      });

      if (response.status === 401) {
        setSaveError("Please log in to add a café.");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to add café");
      }

      const data = await response.json();

      navigate(`/cafes/${data.id}`);
    } catch (error) {
      console.error("Error adding café:", error);
      setSaveError("Unable to add this café. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="add-cafe">
      <h1 className="add-cafe__title">Add a Café</h1>
      <p className="add-cafe__description">
        Search for a café to add to our community.
      </p>
      <div className="add-cafe__search">
        <input
          id="city"
          type="text"
          placeholder="Enter a city..."
          aria-label="City"
          value={city}
          onChange={(event) => {
            setCity(event.target.value);
            setSuggestions([]);
            setSelectedCafe(null);
            setHasSearched(false);
            setSearchError("");
            setSaveError("");
          }}
        />
        <input
          type="text"
          placeholder="Search by café name..."
          aria-label="Cafe name"
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setHasSearched(false);
            setSelectedCafe(null);
            setSaveError("");
          }}
        />
      </div>
      {isLoading && (
        <p className="add-cafe__message" role="status">
          Searching for cafés...
        </p>
      )}
      {searchError && (
        <p className="add-cafe__error" role="alert">
          {searchError}
        </p>
      )}
      {hasSearched &&
        !isLoading &&
        !searchError &&
        searchTerm.trim() &&
        suggestions.length === 0 && (
          <p className="add-cafe__message" role="status">
            No cafés found. Try another search.
          </p>
        )}
      {!selectedCafe && (
        <ul className="add-cafe__suggestions">
          {suggestions.map((cafe) => (
            <li key={cafe.placeId}>
              <button
                type="button"
                className="add-cafe__suggestion"
                onClick={() => {
                  setSelectedCafe(cafe);
                  setSaveError("");
                }}
              >
                <strong>{cafe.name}</strong>
                <p>{cafe.city}</p>
                <p>{cafe.address}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
      {selectedCafe && (
        <div className="add-cafe__selected">
          <span className="add-cafe__selected-label">Selected Café</span>

          <h2 className="add-cafe__selected-name">{selectedCafe.name}</h2>

          <p>{selectedCafe.city}</p>
          <p>{selectedCafe.address}</p>
          <div className="add-cafe__actions">
            <button
              className="add-cafe__change-button"
              type="button"
              disabled={isSaving}
              onClick={() => {
                setSelectedCafe(null);
                setSaveError("");
              }}
            >
              Change Café
            </button>
            <button
              className="add-cafe__confirm-button"
              type="button"
              disabled={isSaving}
              onClick={handleAddCafe}
            >
              {isSaving ? "Adding Café..." : "Add This Café"}
            </button>
          </div>
          {saveError && (
            <p className="add-cafe__error" role="alert">
              {saveError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default AddCafe;
