const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const authenticateUser = require("../middlewares/auth");
const isAdmin = require("../middlewares/isAdmin");

// Authenticated User Routes
// router.post("/", authenticateUser, bookingController.createBooking);
router.get("/my", authenticateUser, bookingController.getUserBookings);
router.patch("/cancel/:id", authenticateUser, bookingController.cancelBooking);

// Check if user has an active booking for a hotel
router.get("/check/:hotelId", authenticateUser, bookingController.checkUserBooking);

// routes/booking.js
// Add these before module.exports
router.get('/hotels/:id/check-availability', bookingController.checkAvailability);
router.post('/', authenticateUser, bookingController.createBooking);
router.post('/mutiblebookings', authenticateUser, bookingController.createMultipleBookings);//for dummy data

// Admin Routes
router.get("/", authenticateUser, isAdmin, bookingController.getAllBookings);
router.patch("/:id", authenticateUser, isAdmin, bookingController.updateBookingStatus);
router.get('/stats', authenticateUser, isAdmin, bookingController.getStats);

module.exports = router;
