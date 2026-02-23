const { Schema, model } = require("mongoose");

const hotelSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  description: String,
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numberOfReviews: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    min: 0,
    max: 5
  },
  amenities: [String], // e.g., ["WiFi", "Pool", "Parking"]
  rooms: [{
    type: {
      type: String, // E.g., "Standard", "Deluxe"
      required: true
    },
    price: {
      type: Number, // Price of the room
      required: true
    },
    totalRooms: {
      type: Number, // Total rooms available
      required: true
    },
    bookedDates: {
      type: [Date], // Array of dates when the room is booked
      required: true
    },
    maxGuests: {
      type: Number, // Maximum number of guests for the room
      required: true
    },
    description: {
      type: String, // Description of the room
      required: true
    }
  }],
  images: [String] // URLs or image filenames
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field for reviews
hotelSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'hotel'
});

// Update average rating when reviews change
hotelSchema.statics.calculateAverageRating = async function(hotelId) {
  const stats = await this.model('Review').aggregate([
    { $match: { hotel: hotelId } },
    {
      $group: {
        _id: '$hotel',
        averageRating: { $avg: '$rating' },
        numberOfReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await this.findByIdAndUpdate(hotelId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      numberOfReviews: stats[0].numberOfReviews
    });
  } else {
    await this.findByIdAndUpdate(hotelId, {
      averageRating: 0,
      numberOfReviews: 0
    });
  }
};

module.exports = model("Hotel", hotelSchema);
