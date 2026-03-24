import React, { useState, useEffect } from "react";
import "./Reviews.css";

const STORAGE_KEY = "nexted_ai_reviews";

const defaultConfig = {
  section_label: "User Insights",
  section_title: "Trusted by Students and Educators Nationwide",
  section_description:
    "Real feedback from learners and instructors using NextEd AI's integrated platform for AI-powered study assistance, voice-based tutoring, automated assessments, and intelligent classroom management.",
  form_title: "Share Your Experience",
  name_label: "Full Name",
  review_label: "Your Feedback",
  rating_label: "Rate Your Experience",
  submit_button_text: "Submit Feedback",
  empty_state_text:
    "No feedback submitted yet. Be the first to share your experience with NextEd AI.",
};

function Reviews() {
  // 🔹 Remove config state
  // const [config, setConfig] = useState(defaultConfig);

  const [formData, setFormData] = useState({
    name: "",
    review: "",
    rating: 0,
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const loadReviews = () => {
      try {
        const storedReviews = localStorage.getItem(STORAGE_KEY);
        if (storedReviews) {
          const parsed = JSON.parse(storedReviews);
          const sorted = parsed.sort((a, b) => b.timestamp - a.timestamp);
          setReviews(sorted);
        }
      } catch (error) {
        console.error("Error loading reviews:", error);
      }
    };
    loadReviews();
  }, []);

  const saveReviews = (reviewsList) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewsList));
    } catch (error) {
      console.error("Error saving reviews:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.review.trim() || formData.rating === 0) {
      return;
    }

    const newReview = {
      id: Date.now().toString(),
      name: formData.name.trim(),
      text: formData.review.trim(),
      rating: formData.rating,
      timestamp: Date.now(),
    };

    const updatedReviews = [newReview, ...reviews];
    setReviews(updatedReviews);
    saveReviews(updatedReviews);

    setFormData({
      name: "",
      review: "",
      rating: 0,
    });

    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const renderStars = (count) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i}>{i < count ? "★" : "☆"}</span>
    ));
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const options = { year: "numeric", month: "long", day: "numeric" };
    return date.toLocaleDateString("en-US", options);
  };

  // 🔹 You can completely delete this effect if not using elementSdk
  useEffect(() => {
    if (window.elementSdk) {
      window.elementSdk.init({
        defaultConfig,
        onConfigChange: async () => {
          // No-op since config state was removed
        },
        mapToCapabilities: () => ({
          recolorables: [],
          borderables: [],
          fontEditable: undefined,
          fontSizeable: undefined,
        }),
        mapToEditPanelValues: () =>
          new Map([
            ["section_label", defaultConfig.section_label],
            ["section_title", defaultConfig.section_title],
            ["section_description", defaultConfig.section_description],
            ["form_title", defaultConfig.form_title],
            ["name_label", defaultConfig.name_label],
            ["review_label", defaultConfig.review_label],
            ["rating_label", defaultConfig.rating_label],
            ["submit_button_text", defaultConfig.submit_button_text],
            ["empty_state_text", defaultConfig.empty_state_text],
          ]),
      });
    }
  }, []);

  const isFormValid =
    formData.name.trim() && formData.review.trim() && formData.rating > 0;

  return (
    <div className="review-section-wrapper">
      {showToast && (
        <div className="toast-notification">
          <span>✓</span>
          <span>Feedback submitted successfully</span>
        </div>
      )}

      <div className="review-container" style={{ margin: '0 auto', maxWidth: '1200px', padding: '0 20px', width: '100%' }}>
        <header className="section-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div className="section-label section-label--highlighted" style={{ display: 'inline-block' }}>
            {defaultConfig.section_label}
          </div>
          <h1 className="section-title" style={{ marginTop: '1rem' }}>{defaultConfig.section_title}</h1>
          <p className="section-description" style={{ maxWidth: '700px', margin: '1rem auto' }}>
            {defaultConfig.section_description}
          </p>
        </header>

        <div className="form-card" style={{ maxWidth: '800px', margin: '0 auto 4rem auto' }}>
          <h2 className="form-title" style={{ textAlign: 'center' }}>{defaultConfig.form_title}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                {defaultConfig.name_label}
              </label>
              <input
                type="text"
                id="name"
                className="form-input"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="review" className="form-label">
                {defaultConfig.review_label}
              </label>
              <textarea
                id="review"
                className="form-textarea"
                value={formData.review}
                onChange={(e) => handleInputChange("review", e.target.value)}
                placeholder="Share your experience with NextEd AI's learning platform..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                {defaultConfig.rating_label}
              </label>
              <div className="star-rating-container" style={{ justifyContent: 'flex-start' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-button ${
                      star <= (hoverRating || formData.rating) ? "filled" : ""
                    }`}
                    onClick={() => handleInputChange("rating", star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`Rate ${star} stars`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="submit-button"
              disabled={!isFormValid}
              style={{ display: 'block', margin: '0 auto', width: '100%', maxWidth: '300px' }}
            >
              {defaultConfig.submit_button_text}
            </button>
          </form>
        </div>

        {reviews.length === 0 ? (
          <div className="empty-state" style={{ textAlign: 'center' }}>
            <div className="empty-icon">💬</div>
            <h3 className="empty-title">No Feedback Yet</h3>
            <p className="empty-text">{defaultConfig.empty_state_text}</p>
          </div>
        ) : (
          <div className="reviews-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '2rem',
            justifyItems: 'center'
          }}>
            {reviews.map((review, index) => (
              <article
                key={review.id}
                className="review-card"
                style={{ 
                  animationDelay: `${index * 0.1}s`,
                  width: '100%',
                  maxWidth: '400px'
                }}
              >
                <div className="review-header">
                  <div className="reviewer-info">
                    <h3 className="reviewer-name">{review.name}</h3>
                    <time className="review-date">
                      {formatDate(review.timestamp)}
                    </time>
                  </div>
                  <div
                    className="review-rating"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {renderStars(review.rating)}
                  </div>
                </div>
                <p className="review-text">{review.text}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Reviews;