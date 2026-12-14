import type { Review } from "../../types/Review";
import "./ReviewCard.scss";

type ReviewCardProps = {
  review: Review;
};

function ReviewCard({ review }: ReviewCardProps) {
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
    </article>
  );
}

export default ReviewCard;
