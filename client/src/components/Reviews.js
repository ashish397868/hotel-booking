import React, { useState, useEffect } from 'react';
import { FiStar } from 'react-icons/fi';
import axios from 'axios';
import ReviewForm from './ReviewForm';

const Reviews = ({ hotelId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/reviews/hotel/${hotelId}`
      );
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [hotelId]);

  if (loading) {
    return <div className="text-center">Loading reviews...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Reviews</h2>
      
      {/* Review Form */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium text-gray-800 mb-4">
          Write a Review
        </h3>
        <ReviewForm hotelId={hotelId} onReviewSubmitted={fetchReviews} />
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review._id} className="border-b pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium text-gray-800">
                    {review.user.name}
                  </div>
                  <div className="flex items-center mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FiStar
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </div>
              </div>
              {review.comment && (
                <p className="mt-2 text-gray-600">{review.comment}</p>
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-gray-600">
            No reviews yet. Be the first to review!
          </div>
        )}
      </div>
    </div>
  );
};

export default Reviews;
