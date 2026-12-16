import { API_URL } from "../../config/api";
import type { Review } from "../../types/Review";
import { useAuth } from "../../context/useAuth";
import { useState } from "react";
import "./ReviewCard.scss";

type ReviewCardProps = {
  review: Review;
  onReviewDeleted: (reviewId: number) => void;
};

function ReviewCard({ review, onReviewDeleted }: ReviewCardProps) {
  const { isLoggedIn, userId } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isOwner = isLoggedIn && userId === review.user_id;
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review? This action cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    setDeleteError("");
    setIsDeleting(true);

    try {
      const response = await fetch(`${API_URL}/api/reviews/${review.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to delete review");
      }
      onReviewDeleted(review.id);
    } catch (error) {
      console.error("Error deleting review:", error);
      setDeleteError("Unable to delete review. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };
  return (
    <article className="review-card">
      <p className="review-card__author">{review.username}</p>
      <p className="review-card__rating">★ {review.rating}/10</p>
      <p className="review-card__content">{review.content}</p>
      {review.photos?.map((photo) => (
        <img
          key={photo.id}
          src={photo.image_url}
          alt="Photo from a café review"
          className="review-card__image"
        />
      ))}
      <div className="review-card__dates">
        <p className="review-card__date">
          Visited: {review.visited_at.slice(0, 10)}
        </p>
        <p className="review-card__date">
          Published: {new Date(review.created_at).toLocaleDateString()}
        </p>
      </div>
      {isOwner && (
        <button
          type="button"
          className="review-card__delete-button"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          {isDeleting ? "Deleting..." : "Delete Review"}
        </button>
      )}
      {deleteError && (
        <p className="review-card__error" role="alert">
          {deleteError}
        </p>
      )}
    </article>
  );
}

export default ReviewCard;
