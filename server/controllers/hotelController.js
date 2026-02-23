const {Hotel} = require("../models/index");

// Add new hotel (admin only)
// exports.addHotel = async (req, res) => {
//   try {
//     const hotel = new Hotel(req.body);
//     await hotel.save();
//     res.status(201).json({ message: "Hotel added successfully!", hotel });
//   } catch (error) {
//     console.error("Add Hotel Error:", error);
//     res.status(500).json({ message: "Server Error!" });
//   }
// };

// exports.addManyHotels = async (req, res) => {
//   try {
//     const hotels = await Hotel.insertMany(req.body); // expects an array of hotel objects
//     res.status(201).json({ message: "Hotels added successfully!", hotels });
//   } catch (error) {
//     console.error("Add Many Hotels Error:", error);
//     res.status(500).json({ message: "Server Error!" });
//   }
// };
exports.addHotel = async (req, res) => {
  try {
    if (Array.isArray(req.body)) {
      // Multiple hotels
      const hotels = await Hotel.insertMany(req.body);
      res.status(201).json({ message: "Multiple hotels added!", hotels });
    } else {
      // Single hotel
      const hotel = new Hotel(req.body);
      await hotel.save();
      res.status(201).json({ message: "Hotel added successfully!", hotel });
    }
  } catch (error) {
    console.error("Add Hotel Error:", error);
    res.status(500).json({ message: "Server Error!", error });
  }
};



// Get all hotels (with optional filters)
exports.getAllHotels = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, rating } = req.query;

    let filter = {};

    if (location) filter.location = { $regex: location, $options: "i" };
    if (rating) filter.rating = { $gte: Number(rating) };
    if (minPrice || maxPrice) {
      filter["rooms.price"] = {};
      if (minPrice) filter["rooms.price"].$gte = Number(minPrice);
      if (maxPrice) filter["rooms.price"].$lte = Number(maxPrice);
    }

    const hotels = await Hotel.find(filter);
    res.status(200).json(hotels);
  } catch (error) {
    console.error("Fetch Hotels Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

// Get single hotel by ID
exports.getHotelById = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });
    res.json(hotel);
  } catch (error) {
    console.error("Hotel Fetch Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

// Update hotel (admin only)
exports.updateHotel = async (req, res) => {
  try {
    const updatedHotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Hotel updated!", hotel: updatedHotel });
  } catch (error) {
    console.error("Update Hotel Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

// Delete hotel (admin only)
exports.deleteHotel = async (req, res) => {
  try {
    await Hotel.findByIdAndDelete(req.params.id);
    res.json({ message: "Hotel deleted successfully." });
  } catch (error) {
    console.error("Delete Hotel Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

// Add this to hotelController.js
exports.checkAvailability = async (req, res) => {
  try {
    const { roomType, checkIn, checkOut } = req.query;
    
    // Find the hotel
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }

    // Find the specific room type
    const room = hotel.rooms.find(r => r.type === roomType);
    if (!room) {
      return res.status(404).json({ message: "Room type not found" });
    }

    // Convert dates to Date objects
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    // Check for overlapping bookings
    const isAvailable = !room.bookedDates.some(bookedRange => {
      const bookedStart = new Date(bookedRange[0]);
      const bookedEnd = new Date(bookedRange[1]);
      
      return (
        (checkInDate >= bookedStart && checkInDate < bookedEnd) ||
        (checkOutDate > bookedStart && checkOutDate <= bookedEnd) ||
        (checkInDate <= bookedStart && checkOutDate >= bookedEnd)
      );
    });

    res.json({ available: isAvailable });
  } catch (error) {
    console.error("Availability Check Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};