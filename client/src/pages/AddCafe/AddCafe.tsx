import { API_URL } from "../../config/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import type { SubmitEvent } from "react";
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
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualCity, setManualCity] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [isManualSaving, setIsManualSaving] = useState(false);
  const [manualError, setManualError] = useState("");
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
          `${API_URL}/api/cafes/search?q=${encodeURIComponent(searchTerm.trim())}&city=${encodeURIComponent(city.trim())}`,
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
      const response = await fetch(`${API_URL}/api/cafes`, {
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

  const handleManualSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!manualName.trim() || !manualCity.trim() || !manualAddress.trim()) {
      return;
    }
    setManualError("");
    setIsManualSaving(true);
    try {
      const response = await fetch(`${API_URL}/api/cafes/manual`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: manualName.trim(),
          city: manualCity.trim(),
          address: manualAddress.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add café");
      }

      navigate(`/cafes/${data.id}`);
    } catch (error) {
      console.error("Error adding manual café:", error);

      setManualError(
        error instanceof Error
          ? error.message
          : "Unable to add café. Please try again.",
      );
    } finally {
      setIsManualSaving(false);
    }
  };

  return (
    <div className="add-cafe">
      <h1 className="add-cafe__title">Add a Café</h1>
      <p className="add-cafe__description">
        Search for a café to add to our community.
      </p>
      {!showManualForm && (
        <>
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
        </>
      )}
      {!showManualForm && !selectedCafe && (
        <div className="add-cafe__manual-option">
          <p>Can't find the café you're looking for?</p>

          <button
            type="button"
            className="add-cafe__manual-button"
            onClick={() => setShowManualForm(true)}
          >
            Add Café Manually
          </button>
        </div>
      )}
      {showManualForm && (
        <form className="add-cafe__manual-form" onSubmit={handleManualSubmit}>
          <h2>Add a Café Manually</h2>

          <input
            type="text"
            placeholder="Café name"
            aria-label="Café name"
            value={manualName}
            onChange={(event) => setManualName(event.target.value)}
            maxLength={255}
            required
          />

          <input
            type="text"
            placeholder="City"
            aria-label="City"
            value={manualCity}
            onChange={(event) => setManualCity(event.target.value)}
            maxLength={255}
            required
          />

          <input
            type="text"
            placeholder="Full street address, including country"
            aria-label="Full street address"
            value={manualAddress}
            onChange={(event) => setManualAddress(event.target.value)}
            maxLength={255}
            required
          />
          <div className="add-cafe__actions">
            <button
              type="button"
              className="add-cafe__change-button"
              onClick={() => {
                setShowManualForm(false);
                setManualError("");
              }}
              disabled={isManualSaving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="add-cafe__confirm-button"
              disabled={isManualSaving}
            >
              {isManualSaving ? "Adding Café..." : "Add This Café"}
            </button>
          </div>

          {manualError && (
            <p className="add-cafe__error" role="alert">
              {manualError}
            </p>
          )}
        </form>
      )}
      {!showManualForm && !selectedCafe && (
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
      {!showManualForm && selectedCafe && (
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
