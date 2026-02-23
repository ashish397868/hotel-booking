const { Review } = require("../models/index");
const { Hotel } = require("../models/index");

exports.createReview = async (req, res) => {
  try {
    const { hotelId, rating, comment } = req.body;
    const userId = req.user._id;

    // Check if user has already reviewed this hotel
    const existingReview = await Review.findOne({ user: userId, hotel: hotelId });
    if (existingReview) {
      // Update existing review
      existingReview.rating = rating;
      existingReview.comment = comment;
      await existingReview.save();

      // Update hotel average rating
      await updateHotelRating(hotelId);

      return res.json({ message: "Review updated!", review: existingReview });
    }

    // Create new review
    const review = new Review({
      user: userId,
      hotel: hotelId,
      rating,
      comment
    });

    await review.save();

    // Update hotel average rating
    await updateHotelRating(hotelId);

    res.status(201).json({ message: "Review added!", review });
  } catch (error) {
    console.error("Create Review Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

exports.getHotelReviews = async (req, res) => {
  try {
    const { hotelId } = req.params;
    const reviews = await Review.find({ hotel: hotelId })
      .populate("user", "name")
      .sort("-createdAt");

    res.json(reviews);
  } catch (error) {
    console.error("Get Reviews Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

exports.getUserReview = async (req, res) => {
  try {
    const { hotelId } = req.params;
    const review = await Review.findOne({ 
      hotel: hotelId,
      user: req.user._id
    });

    res.json(review);
  } catch (error) {
    console.error("Get User Review Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name')
      .populate('hotel', 'name')
      .sort('-createdAt');

    res.json(reviews);
  } catch (error) {
    console.error("Get All Reviews Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    await review.deleteOne();
    
    // Update hotel average rating
    await updateHotelRating(review.hotel);

    res.json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Delete Review Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

async function updateHotelRating(hotelId) {
  const reviews = await Review.find({ hotel: hotelId });
  if (reviews.length === 0) return;

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;

  await Hotel.findByIdAndUpdate(hotelId, { 
    rating: Number(averageRating.toFixed(1))
  });
}
