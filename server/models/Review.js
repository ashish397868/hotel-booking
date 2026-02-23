const { Schema, model } = require("mongoose");

const reviewSchema = new Schema({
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
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: false
  }
}, { timestamps: true });

// Prevent multiple reviews from same user for same hotel
reviewSchema.index({ user: 1, hotel: 1 }, { unique: true });

module.exports = model("Review", reviewSchema);
