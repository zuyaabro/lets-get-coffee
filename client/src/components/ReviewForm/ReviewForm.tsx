import { API_URL } from "../../config/api";
import { useRef, useState, type SubmitEvent } from "react";
import "./ReviewForm.scss";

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
  const [photos, setPhotos] = useState<File[]>([]);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    const reviewData = {
      cafeId,
      rating: Number(rating),
      content: content.trim(),
      visitedAt,
    };

    let reviewCreated = false;
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const response = await fetch(`${API_URL}/api/reviews`, {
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

      const createdReview = await response.json();

      reviewCreated = true;

      if (photos.length > 0) {
        const formData = new FormData();

        photos.forEach((photo) => {
          formData.append("images", photo);
        });

        const photoResponse = await fetch(
          `${API_URL}/api/reviews/${createdReview.id}/photos`,
          {
            method: "POST",
            credentials: "include",
            body: formData,
          },
        );

        if (!photoResponse.ok) {
          throw new Error("Review created, but photo upload failed");
        }
      }

      setSubmitSuccess(true);
      onReviewPublished();
      setRating("");
      setContent("");
      setVisitedAt("");
      setPhotos([]);
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Error publishing review:", error);
      if (reviewCreated) {
        setSubmitError(
          "Your review was published, but the photos could not be uploaded.",
        );
        onReviewPublished();

        setRating("");
        setContent("");
        setVisitedAt("");
        setPhotos([]);
        if (photoInputRef.current) {
          photoInputRef.current.value = "";
        }
      } else {
        setSubmitError("Unable to publish your review. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <form className="review-form" onSubmit={handleSubmit}>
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
      <label htmlFor="photos">Add Photos (Optional, max 2)</label>
      <input
        id="photos"
        type="file"
        ref={photoInputRef}
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => {
          const selectedFiles = Array.from(e.target.files ?? []);
          if (selectedFiles.length > 2) {
            alert("You can only upload up to 2 photos.");
            e.target.value = "";
            setPhotos([]);
            return;
          }

          if (selectedFiles.some((file) => file.size > 5 * 1024 * 1024)) {
            alert("Each photo must be 5 MB or smaller.");
            e.target.value = "";
            setPhotos([]);
            return;
          }
          const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

          if (selectedFiles.some((file) => !allowedTypes.includes(file.type))) {
            alert("Only JPEG, PNG, and WebP images are allowed.");
            e.target.value = "";
            setPhotos([]);
            return;
          }
          setPhotos(selectedFiles);
        }}
      />
      {submitError && <p role="alert">{submitError}</p>}
      {submitSuccess && (
        <p role="status">Your review was published successfully!</p>
      )}
      <button
        className="review-form__button"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Publishing..." : "Publish Review"}
      </button>
    </form>
  );
}

export default ReviewForm;
