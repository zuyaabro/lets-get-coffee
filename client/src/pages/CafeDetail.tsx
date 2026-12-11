import { useParams, Link } from "react-router";
import { useState, useEffect } from "react";
import type { Cafe } from "../types/Cafe";
import type { Review } from "../types/Review";
import ReviewForm from "../components/ReviewForm";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContextValue";

function CafeDetail() {
  const { id } = useParams();
  //const { isLoggedIn, authLoading } = useContext(AuthContext);
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [reviewsRefreshKey, setReviewsRefreshKey] = useState(0);
  //const [editingReviewId, setEditingReviewId] = useState<number | null>(null);

  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error("CafeDetail must be used within an AuthProvider");
  }

  const { isLoggedIn, authLoading } = auth;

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

  useEffect(() => {
    const controller = new AbortController();

    const fetchReviews = async () => {
      setReviewsLoading(true);
      setReviewsError(null);
      setReviews([]);

      try {
        const response = await fetch(
          `http://localhost:3000/api/cafes/${id}/reviews`,
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch reviews");
        }

        const data: Review[] = await response.json();

        if (!controller.signal.aborted) {
          setReviews(data);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Error fetching reviews:", error);
        setReviewsError("Unable to load reviews. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setReviewsLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      controller.abort();
    };
  }, [id, reviewsRefreshKey]);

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
      {authLoading ? (
        <p>Checking login status...</p>
      ) : isLoggedIn ? (
        <ReviewForm
          cafeId={cafe.id}
          onReviewPublished={() => {
            setReviewsRefreshKey((previous) => previous + 1);
          }}
        />
      ) : (
        <p>
          Please <Link to="/login">log in</Link> to write a review.
        </p>
      )}
      <section>
        <h2>Reviews</h2>

        {reviewsLoading ? (
          <p>Loading reviews...</p>
        ) : reviewsError ? (
          <p>{reviewsError}</p>
        ) : reviews.length === 0 ? (
          <p>No reviews yet. Be the first to write one!</p>
        ) : (
          <div>
            {reviews.map((review) => (
              <article key={review.id}>
                <h3>{review.username}</h3>
                <p>Rating: {review.rating}/10</p>
                <p>{review.content}</p>
                {review.photos.map((photo) => (
                  <img
                    key={photo.id}
                    src={photo.image_url}
                    alt="Photo from a café review"
                  />
                ))}
                <p>Visited: {review.visited_at.slice(0, 10)}</p>
                <p>
                  Published: {new Date(review.created_at).toLocaleDateString()}
                </p>
                {new Date(review.updated_at).getTime() >
                  new Date(review.created_at).getTime() && (
                  <p>
                    Last edited:{" "}
                    {new Date(review.updated_at).toLocaleDateString()}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default CafeDetail;
