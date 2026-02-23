const Razorpay = require('razorpay');
const Booking = require('../models/Booking');
const sendEmail = require('../utils/sendEmail');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

exports.createOrder = async (req, res) => {
  try {
    const options = {
      amount: req.body.amount,
      currency: req.body.currency,
      receipt: req.body.receipt
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error('Create Order Error:', error);
    res.status(500).json({ message: 'Failed to create payment order' });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, bookingData } = req.body;

    // Verify payment signature
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Payment is valid, create booking
      const booking = new Booking({
        user: req.user._id, // Assuming you have user auth
        hotel: bookingData.hotelId,
        roomType: bookingData.roomType,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        guests: bookingData.guests,
        totalPrice: bookingData.totalPrice,
        contactInfo: {
          phone: bookingData.guestInfo.phone,
          address: bookingData.guestInfo.address
        },
        paymentStatus: 'Completed',
        paymentId: razorpay_payment_id,
        guestInfo: bookingData.guestInfo,
        status: 'Confirmed',
      });

      await booking.save();

      // Send confirmation email, but keep booking successful if email fails.
      await sendEmail({
        to: bookingData.guestInfo.email,
        subject: 'Booking Confirmation - Hotel Booking App',
        html: `
          <h2>Booking Confirmed!</h2>
          <p>Hi ${bookingData.guestInfo.name || 'Guest'},</p>
          <p>Your booking for <strong>${bookingData.roomType}</strong> room has been confirmed.</p>
          <ul>
            <li><strong>Hotel:</strong> ${bookingData.hotelName || 'Your Hotel'}</li>
            <li><strong>Check-in:</strong> ${new Date(bookingData.checkIn).toDateString()}</li>
            <li><strong>Check-out:</strong> ${new Date(bookingData.checkOut).toDateString()}</li>
            <li><strong>Total Price:</strong> ?${bookingData.totalPrice}</li>
            <li><strong>Guests:</strong> ${bookingData.guests}</li>
          </ul>
          <p>Thank you for booking with us!</p>
        `
      }).catch((emailError) => {
        console.error('Booking confirmation email failed:', emailError.message || emailError);
      });

      res.json({
        success: true,
        booking,
        message: 'Booking confirmed successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }
  } catch (error) {
    console.error('Verify Payment Error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
};

