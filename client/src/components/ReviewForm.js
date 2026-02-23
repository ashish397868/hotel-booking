import React, { useState, useEffect } from 'react';
import { FiStar } from 'react-icons/fi';
import axios from 'axios';
import showToast from "../utils/toastUtils";

const ReviewForm = ({ hotelId, onReviewSubmitted }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [existingReview, setExistingReview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserReview = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/reviews/hotel/${hotelId}/user`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
        if (response.data) {
          setExistingReview(response.data);
          setRating(response.data.rating);
          setComment(response.data.comment || '');
        }
      } catch (error) {
        console.error('Error fetching user review:', error);
      } finally {
        setLoading(false);
      }
    };

    if (localStorage.getItem('token')) {
      fetchUserReview();
    } else {
      setLoading(false);
    }
  }, [hotelId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return;

    try {
      await axios.post(
        'http://localhost:5000/api/reviews',
        {
          hotelId,
          rating,
          comment
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      onReviewSubmitted();
      // alert(existingReview ? 'Review updated!' : 'Review submitted!');
      showToast(existingReview ? 'Review updated!' : 'Review submitted!', 'success');

    } catch (error) {
      console.error('Error submitting review:', error);
      showToast('Error submitting review. Please try again.', "error");
      // alert('Error submitting review. Please try again.');
    }
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  if (!localStorage.getItem('token')) {
    return (
      <div className="text-center text-gray-600">
        Please login to leave a review
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Rating
        </label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="focus:outline-none"
            >
              <FiStar
                className={`w-6 h-6 ${
                  star <= (hoveredRating || rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Comment (optional)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
          rows="3"
        />
      </div>

      <button
        type="submit"
        disabled={!rating}
        className={`w-full py-2 px-4 rounded-md text-white ${
          rating
            ? 'bg-cyan-600 hover:bg-cyan-700'
            : 'bg-gray-400 cursor-not-allowed'
        }`}
      >
        {existingReview ? 'Update Review' : 'Submit Review'}
      </button>
    </form>
  );
};

export default ReviewForm;
