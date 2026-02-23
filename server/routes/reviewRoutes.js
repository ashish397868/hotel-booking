const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const authenticateUser = require("../middlewares/auth");
const isAdmin = require("../middlewares/isadmin");

// Create or update a review
router.post("/", authenticateUser, reviewController.createReview);

// Get all reviews for a hotel
router.get("/hotel/:hotelId", reviewController.getHotelReviews);

// Get user's review for a specific hotel
router.get("/hotel/:hotelId/user", authenticateUser, reviewController.getUserReview);

// Admin routes
router.get("/all", authenticateUser, isAdmin, reviewController.getAllReviews);
router.delete("/:id", authenticateUser, isAdmin, reviewController.deleteReview);

module.exports = router;
