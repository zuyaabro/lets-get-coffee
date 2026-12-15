import { useParams, Link } from "react-router";
import { useState, useEffect } from "react";
import type { Cafe } from "../../types/Cafe";
import type { Review } from "../../types/Review";
import ReviewForm from "../../components/ReviewForm/ReviewForm";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContextValue";
import ReviewCard from "../../components/ReviewCard/ReviewCard";
import "./CafeDetail.scss";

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
  const [showReviewForm, setShowReviewForm] = useState(false);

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
  const handleReviewDeleted = (reviewId: number) => {
    setReviews((prevReviews) =>
      prevReviews.filter((review) => review.id !== reviewId),
    );
  };
  return (
    <div>
      <h1>{cafe.name}</h1>
      <div className="cafe-detail__meta">
        <p>{cafe.city}</p>

        <span className="cafe-detail__separator">|</span>

        <p>{cafe.address ?? "Address not available"}</p>

        <span className="cafe-detail__separator">|</span>

        {authLoading ? (
          <p>Checking login status...</p>
        ) : isLoggedIn ? (
          <p>Share your experience</p>
        ) : (
          <p>
            Please <Link to="/login">log in</Link> to write a review.
          </p>
        )}
      </div>
      {!authLoading && isLoggedIn && (
        <div className="cafe-detail__review-section">
          <button
            type="button"
            className="cafe-detail__share-button"
            onClick={() => setShowReviewForm((previous) => !previous)}
            aria-expanded={showReviewForm}
          >
            {showReviewForm ? "Cancel" : "Share Review"}
          </button>

          {showReviewForm && (
            <ReviewForm
              cafeId={cafe.id}
              onReviewPublished={() => {
                setReviewsRefreshKey((previous) => previous + 1);
                setShowReviewForm(false);
              }}
            />
          )}
        </div>
      )}
      <section>
        <h2 className="reviews-title">Reviews</h2>
        {reviewsLoading ? (
          <p>Loading reviews...</p>
        ) : reviewsError ? (
          <p>{reviewsError}</p>
        ) : reviews.length === 0 ? (
          <p>No reviews yet. Be the first to write one!</p>
        ) : (
          <div className="reviews-grid">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onReviewDeleted={handleReviewDeleted}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default CafeDetail;
