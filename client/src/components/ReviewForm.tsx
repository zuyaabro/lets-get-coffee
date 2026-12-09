import { useState } from "react";
import type { FormEvent } from "react";

interface ReviewFormProps {
  cafeId: number;
  onReviewPublished: () => void;
}

function ReviewForm({ cafeId, onReviewPublished }: ReviewFormProps) {
  const [rating, setRating] = useState("");
  const [content, setContent] = useState("");
  const [visitedAt, setVisitedAt] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    const reviewData = {
      cafeId,
      rating: Number(rating),
      content: content.trim(),
      visitedAt,
    };

    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const response = await fetch("http://localhost:3000/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(reviewData),
      });

      if (!response.ok) {
        throw new Error("Failed to publish review");
      }
      setSubmitSuccess(true);
      onReviewPublished();
      setRating("");
      setContent("");
      setVisitedAt("");
    } catch (error) {
      console.error("Error publishing review:", error);
      setSubmitError("Unable to publish your review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <form onSubmit={handleSubmit}>
      <h3>Write a Review</h3>
      <label htmlFor="rating">Rating (1–10)</label>
      <input
        id="rating"
        type="number"
        min="1"
        max="10"
        step="0.5"
        required
        value={rating}
        onChange={(e) => setRating(e.target.value)}
      />
      <label htmlFor="content">Your Review</label>
      <textarea
        id="content"
        rows={5}
        placeholder="Tell us about your café experience..."
        required
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <label htmlFor="visitedAt">Date Visited</label>
      <input
        id="visitedAt"
        type="date"
        max={new Date().toLocaleDateString("en-CA")}
        required
        value={visitedAt}
        onChange={(e) => setVisitedAt(e.target.value)}
      />
      {submitError && <p role="alert">{submitError}</p>}
      {submitSuccess && (
        <p role="status">Your review was published successfully!</p>
      )}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Publishing..." : "Publish Review"}
      </button>
    </form>
  );
}

export default ReviewForm;
