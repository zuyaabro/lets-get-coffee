import { useParams } from "react-router";
import { useState, useEffect } from "react";
import type { Cafe } from "../types/Cafe";

function CafeDetail() {
  const { id } = useParams();
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCafe = async () => {
      setLoading(true);
      setError(null);
      setCafe(null);

      try {
        const response = await fetch(`http://localhost:3000/api/cafes/${id}`, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          setCafe(null);
          return;
        }
        if (!response.ok) {
          throw new Error("Failed to fetch cafe");
        }
        const data: Cafe = await response.json();
        setCafe(data);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        console.error("Error fetching cafe:", error);
        setError("Something went wrong. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    fetchCafe();
    return () => {
      controller.abort();
    };
  }, [id]);

  if (loading) {
    return <p>Loading cafe...</p>;
  }
  if (error) {
    return <p>{error}</p>;
  }
  if (!cafe) {
    return <p>Cafe not found!</p>;
  }
  return (
    <div>
      <h1>About Cafe: {cafe.name}</h1>
      <p>{cafe.city}</p>
      <p> Address: {cafe.address ?? "Not available"}</p>
      <p>Reviews coming soon!</p>
    </div>
  );
}

export default CafeDetail;
