const {Booking} = require("../models/index");
const {Hotel} = require("../models/index");

// Create a new booking
// exports.createBooking = async (req, res) => {
//   try {
//     const { hotel, roomType, checkIn, checkOut, totalPrice } = req.body;

//     if (!hotel || !roomType || !checkIn || !checkOut || !totalPrice) {
//       return res.status(400).json({ message: "All fields are required!" });
//     }

//     const booking = new Booking({
//       user: req.user._id,
//       hotel,
//       roomType,
//       checkIn,
//       checkOut,
//       totalPrice
//     });

//     await booking.save();
//     res.status(201).json({ message: "Booking created successfully", booking });
//   } catch (err) {
//     console.error("Booking Error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// In the getAllBookings function
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate({
        path: 'user',
        select: 'name email'
      })
      .populate({
        path: 'hotel',
        select: 'name location images'
      })
      .sort({ createdAt: -1 });
    
    // console.log(bookings[0].hotel); // Check what's actually being populated
    res.json(bookings);
  } catch (err) {
    console.error('Get All Bookings Error:', err);
    res.status(500).json({ message: 'Error fetching bookings' });
  }
};

// In the getUserBookings function
exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('hotel', 'name location images') // Populate hotel details
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    console.error('Get User Bookings Error:', err);
    res.status(500).json({ message: 'Error fetching your bookings' });
  }
};

// Cancel a booking (user only)
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: "cancelled" },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found or unauthorized" });
    }

    res.json({ message: "Booking cancelled", booking });
  } catch (err) {
    console.error("Cancel Booking Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update booking status (admin only)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, cancellationReason, cancelledBy } = req.body;
    const updateData = { status };
    
    if (status === 'cancelled') {
      updateData.cancellationReason = cancellationReason;
      updateData.cancelledBy = cancelledBy;
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    res.json({ message: "Booking updated!", booking: updatedBooking });
  } catch (error) {
    console.error("Update Booking Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};
// controllers/bookingController.js

// Check room availability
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

// Create new booking
exports.createBooking = async (req, res) => {
  try {
    const { hotelId, roomType, checkIn, checkOut, guestInfo } = req.body;
    
    // First check availability
    const hotel = await Hotel.findById(hotelId);
    const room = hotel.rooms.find(r => r.type === roomType);
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    // Verify availability
    const isAvailable = !room.bookedDates.some(bookedRange => {
      const bookedStart = new Date(bookedRange[0]);
      const bookedEnd = new Date(bookedRange[1]);
      return (
        (checkInDate >= bookedStart && checkInDate < bookedEnd) ||
        (checkOutDate > bookedStart && checkOutDate <= bookedEnd) ||
        (checkInDate <= bookedStart && checkOutDate >= bookedEnd)
      );
    });

    if (!isAvailable) {
      return res.status(400).json({ message: "Room not available for selected dates" });
    }

    // Calculate total price
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalPrice = room.price * nights;

    // Create booking
    const booking = new Booking({
      user: req.user._id, // from auth middleware
      hotel: hotelId,
      roomType,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalPrice,
      paymentStatus: "paid", // or implement payment flow
      guestInfo
    });

    await booking.save();

    // Update hotel's booked dates
    room.bookedDates.push([checkInDate, checkOutDate]);
    await hotel.save();

    res.status(201).json({
      message: "Booking created successfully!",
      booking
    });
  } catch (error) {
    console.error("Create Booking Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

// Add to bookingController.js
exports.createMultipleBookings = async (req, res) => {
  try {
    const { bookings } = req.body;
    
    if (!Array.isArray(bookings)) {
      return res.status(400).json({ message: "Bookings must be an array" });
    }

    // Validate each booking
    const validatedBookings = [];
    for (const booking of bookings) {
      // Basic validation
      if (!booking.user || !booking.hotel || !booking.roomType || 
          !booking.checkIn || !booking.checkOut || !booking.totalPrice) {
        throw new Error(`Missing required fields in booking: ${JSON.stringify(booking)}`);
      }

      // Add to validated array
      validatedBookings.push({
        user: booking.user,
        hotel: booking.hotel,
        roomType: booking.roomType,
        checkIn: new Date(booking.checkIn),
        checkOut: new Date(booking.checkOut),
        totalPrice: booking.totalPrice,
        paymentStatus: booking.paymentStatus || "paid",
        status: booking.status || "confirmed"
      });
    }

    // Create all bookings
    const createdBookings = await Booking.insertMany(validatedBookings);

    res.status(201).json({
      message: `${createdBookings.length} bookings created successfully!`,
      bookings: createdBookings
    });
  } catch (error) {
    console.error("Create Multiple Bookings Error:", error);
    res.status(500).json({ 
      message: error.message || "Server Error!",
      error: error.message 
    });
  }
};

// Check if user has an active booking for a hotel
exports.checkUserBooking = async (req, res) => {
  try {
    const hotelId = req.params.hotelId;
    const userId = req.user._id;

    const booking = await Booking.findOne({
      user: userId,
      hotel: hotelId,
      status: 'confirmed'
    });

    res.json({
      hasBooking: !!booking,
      booking: booking
    });
  } catch (error) {
    console.error("Check User Booking Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

// Get admin dashboard statistics
exports.getStats = async (req, res) => {
  try {
    const [totalBookings, cancelledBookings, totalHotels, bookedRooms] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'cancelled' }),
      Hotel.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' })
    ]);

    // Calculate total sales and profit
    const bookings = await Booking.find({ status: { $ne: 'cancelled' } });
    const totalSales = bookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
    // Assuming 20% profit margin
    const totalProfit = totalSales * 0.2;

    res.json({
      totalSales,
      totalProfit,
      totalBookings,
      cancelledBookings,
      totalHotels,
      bookedRooms
    });
  } catch (err) {
    console.error('Stats Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};