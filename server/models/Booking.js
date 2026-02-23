const { Schema, model } = require("mongoose");

const bookingSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  hotel: {
    type: Schema.Types.ObjectId,
    ref: "Hotel",
    required: true
  },
  roomType: {
    type: String,
    enum: ["Single", "Double", "Twin", "Suite", "Deluxe", "Family"],
    required: true
  },
  checkIn: {
    type: Date,
    required: true
  },
  checkOut: {
    type: Date,
    required: true
  },
  totalPrice: {
    type: Number,
    required: true
  },
  contactInfo: {
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    }
  },
  paymentStatus: {
    type: String,
    enum: ["Pending", "Completed", "Failed", "Refunded"],
    default: "Pending"
  },
  status: {
    type: String,
    enum: ["Confirmed", "Cancelled", "Completed"],
    default: "Confirmed"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = model("Booking", bookingSchema);
