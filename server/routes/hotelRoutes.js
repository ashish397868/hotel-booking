const express = require("express");
const router = express.Router();
const hotelController = require("../controllers/hotelController");
const authenticateUser = require("../middlewares/auth");
const isAdmin = require("../middlewares/isAdmin");

// Public Routes
router.get("/", hotelController.getAllHotels);
router.get("/:id", hotelController.getHotelById);

// Admin Protected Routes
router.post("/", authenticateUser, isAdmin, hotelController.addHotel);
router.put("/:id", authenticateUser, isAdmin, hotelController.updateHotel);
router.delete("/:id", authenticateUser, isAdmin, hotelController.deleteHotel);
// router.delete("/:id",  hotelController.deleteHotel);


// Add this route
router.get('/:id/check-availability', hotelController.checkAvailability);

module.exports = router;
