const mongoose = require('mongoose');
const { Booking, User, Hotel } = require('../models/index'); // Adjust if needed
const { faker } = require('@faker-js/faker');
require("dotenv").config();

// Connect to MongoDB
mongoose.connect("mongodb+srv://ashish-mern:ashish123@cluster0.s343uje.mongodb.net/hotelDatabase?retryWrites=true&w=majority&appName=Cluster0", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const ROOM_TYPES = ["Single", "Double", "Twin", "Suite", "Deluxe", "Family"];
const PAYMENT_STATUSES = ["pending", "paid", "failed"];
const BOOKING_STATUSES = ["confirmed", "cancelled", "rescheduled"];

const generateDummyBookings = async (count = 50) => {
  try {
    const users = await User.find({});
    const hotels = await Hotel.find({});

    if (users.length === 0 || hotels.length === 0) {
      console.log("Need some users and hotels in DB to create bookings!");
      return;
    }

    const bookings = [];

    for (let i = 0; i < count; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const randomHotel = hotels[Math.floor(Math.random() * hotels.length)];

      const checkIn = faker.date.soon({ days: 30 });
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkIn.getDate() + Math.floor(Math.random() * 10) + 1);

      bookings.push({
        user: randomUser._id,
        hotel: randomHotel._id,
        roomType: ROOM_TYPES[Math.floor(Math.random() * ROOM_TYPES.length)],
        checkIn,
        checkOut,
        totalPrice: Math.floor(Math.random() * 1000) + 50,
        paymentStatus: PAYMENT_STATUSES[Math.floor(Math.random() * PAYMENT_STATUSES.length)],
        status: BOOKING_STATUSES[Math.floor(Math.random() * BOOKING_STATUSES.length)],
      });
    }

    const result = await Booking.insertMany(bookings);
    console.log(`✅ Successfully created ${result.length} dummy bookings!`);
  } catch (error) {
    console.error("❌ Error creating dummy bookings:", error);
  } finally {
    await mongoose.connection.close();
    console.log("✅ MongoDB connection closed.");
  }
};

// Generate 50 dummy bookings or based on CLI argument
generateDummyBookings(parseInt(process.argv[2]) || 50);
