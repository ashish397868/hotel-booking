import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiStar, FiMapPin, FiWifi, FiCoffee, FiTv, FiDroplet, FiCalendar, FiUsers, FiArrowLeft, FiAlertTriangle } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Reviews from '../components/Reviews';
import SavedContactInfo from '../components/SavedContactInfo';
import { Carousel } from 'react-responsive-carousel';
import "react-responsive-carousel/lib/styles/carousel.min.css";
import '../styles/carousel-custom.css';
import showToast from "../utils/toastUtils";


const HotelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkInDate, setCheckInDate] = useState(new Date());
  const [checkOutDate, setCheckOutDate] = useState(new Date(Date.now() + 86400000)); // Tomorrow  const { auth } = useAuth();
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guests, setGuests] = useState(1);
  const auth=useAuth()
  const [bookingDetails, setBookingDetails] = useState({
    name: auth.user?.name || '',
    email: auth.user?.email || '',
    phone: auth.user?.phone || '',
    address: auth.user?.address || '',
    specialRequests: ''
  });
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [existingBooking, setExistingBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    const fetchHotel = async () => {
      try {        const response = await axios.get(`http://localhost:5000/api/hotels/${id}`);
        setHotel(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch hotel details');
        setLoading(false);
      }
    };

    const checkExistingBooking = async () => {
      if (localStorage.getItem('token')) {
        try {
          const response = await axios.get(`http://localhost:5000/api/bookings/check/${id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          if (response.data.hasBooking) {
            setExistingBooking(response.data.booking);
          }
        } catch (error) {
          console.error('Error checking existing booking:', error);
        }
      }
    };

    fetchHotel();
    checkExistingBooking();
  }, [id]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };
  const handleBookNow = () => {
    // Check if user is logged in
    if (!localStorage.getItem('token')) {
      // alert('Please login to book this hotel');
      showToast("Please login to book this hotel", "error");
      navigate('/login', { 
        state: { 
          from: location.pathname,
          bookingData: {
            hotelId: id,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            roomType: selectedRoom?.type
          }
        } 
      });
      return;
    }

    if (!selectedRoom) {
      // alert('Please select a room type');
      showToast("Please select a room type", "error");
      return;
    }
    setShowBookingModal(true);
  };
  const handlePayment = async () => {
    if (!bookingDetails.phone) {
      // alert('Please provide your contact number');
      showToast("Please provide your contact number", "error");
      return;
    }

    setPaymentProcessing(true);
    
    try {
      // Calculate total price
      const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const totalPrice = selectedRoom.price * nights;

      // Create order on backend
      const orderResponse = await axios.post(
        'http://localhost:5000/api/payments/create-order',
        {
          amount: totalPrice * 100, // Razorpay expects amount in paise
          currency: 'INR',
          receipt: `booking_${Date.now()}`
        },
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      const orderId = orderResponse.data.id;
      if (!orderId) throw new Error('Failed to create payment order');

      // Load Razorpay script
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) throw new Error('Failed to load Razorpay SDK');

      // Initialize Razorpay
      const options = {
        key: "rzp_test_rcDlQK0nZIkMpa",
        amount: orderResponse.data.amount,
        currency: orderResponse.data.currency,
        name: hotel.name,
        description: `${selectedRoom.type} Room Booking (${nights} nights)`,
        image: hotel.images[0] || '',
        order_id: orderId,
        handler: async function(response) {
          try {
            // Verify payment on backend
            const verifyResponse = await axios.post(
              'http://localhost:5000/api/payments/verify',
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                bookingData: {
                  hotelId: id,
                  roomType: selectedRoom.type,
                  checkIn: checkInDate,
                  checkOut: checkOutDate,
                  guests,
                  totalPrice,
                  guestInfo: bookingDetails
                }
              },
              {
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
              }
            );

            if (verifyResponse.data.success) {
              // alert('Booking successful! Confirmation will be sent to your email.');
              showToast("Booking successful! Confirmation will be sent to your email", "success");
              navigate('/my-bookings');
            } else {
              // alert('Payment verification failed. Please contact support.');
              showToast("Payment verification failed. Please contact support.", "error");
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            // alert('There was an error processing your payment. Please contact support.');
            showToast("There was an error processing your payment. Please contact support.", "error");
          }
        },
        prefill: {
          name: bookingDetails.name,
          email: bookingDetails.email,
          contact: bookingDetails.phone
        },
        theme: {
          color: '#3399cc'
        },
        modal: {
          ondismiss: function() {
            // alert('Payment window was closed. If money was deducted, it will be refunded within 7 days.');
            showToast("Payment window was closed. If money was deducted, it will be refunded within 7 days.", "error");
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      
    } catch (error) {
      console.error('Payment error:', error);
      // alert(error.response?.data?.message || error.message || 'Payment failed. Please try again.');
      const message = error.response?.data?.message || error.message || 'Payment failed. Please try again.';
      showToast(message, 'error');

    } finally {
      setPaymentProcessing(false);
      setShowBookingModal(false);
    }
  };

  const handleCancelBooking = async () => {
    try {
      await axios.patch(
        `http://localhost:5000/api/bookings/cancel/${existingBooking._id}`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      setExistingBooking(null);
      setShowCancelModal(false);
      // alert('Booking cancelled successfully');
      showToast("Booking cancelled successfully", "success");
    } catch (error) {
      console.error('Error cancelling booking:', error);
      // alert('Failed to cancel booking. Please try again.');
      showToast("Failed to cancel booking. Please try again", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
        <button 
          onClick={() => navigate('/')}
          className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition"
        >
          Back to Hotels
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-cyan-600 hover:text-cyan-800 mb-6"
      >
        <FiArrowLeft className="mr-2" /> Back to results
      </button>      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Hotel Gallery */}
        <div className="relative h-96">          {hotel.images && hotel.images.length > 0 ? (
            <Carousel
              showArrows={true}
              showStatus={false}
              showThumbs={true}
              infiniteLoop={true}
              useKeyboardArrows={true}
              autoPlay={true}
              interval={5000}
              stopOnHover={true}
              swipeable={true}
              dynamicHeight={false}
              emulateTouch={true}
              thumbWidth={100}
              showIndicators={true}
              transitionTime={300}
              swipeScrollTolerance={5}
              className="rounded-lg overflow-hidden"
              renderArrowPrev={(onClickHandler, hasPrev, label) => (
                <button
                  type="button"
                  onClick={onClickHandler}
                  title={label}
                  className="absolute left-0 z-10 top-1/2 -translate-y-1/2 bg-black bg-opacity-30 hover:bg-opacity-60 text-white p-4 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              )}
              renderArrowNext={(onClickHandler, hasNext, label) => (
                <button
                  type="button"
                  onClick={onClickHandler}
                  title={label}
                  className="absolute right-0 z-10 top-1/2 -translate-y-1/2 bg-black bg-opacity-30 hover:bg-opacity-60 text-white p-4 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
              renderThumbs={(children) => 
                children.map((item, index) => (
                  <img
                    key={index}
                    src={hotel.images[index]}
                    alt={`${hotel.name} thumbnail ${index + 1}`}
                    className="object-cover h-full w-full"
                  />
                ))
              }
            >
              {hotel.images.map((image, index) => (
                <div key={index} className="h-96">
                  <img 
                    src={image} 
                    alt={`${hotel.name} ${index + 1}`} 
                    className="object-cover h-full w-full"
                  />
                </div>
              ))}
            </Carousel>
          ) : (
            <div className="h-96 bg-gray-100 flex items-center justify-center">
              <span className="text-gray-500">No images available</span>
            </div>
          )}
        </div>

        {/* Hotel Info */}
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
            {/* Left Column */}
            <div className="md:w-2/3">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{hotel.name}</h1>
              
              <div className="flex items-center text-gray-600 mb-4">
                <FiMapPin className="mr-1" />
                <span>{hotel.location}</span>
              </div>

              <div className="flex items-center mb-6">
                <div className="flex items-center bg-cyan-100 text-cyan-800 px-3 py-1 rounded-full text-sm mr-4">
                  <FiStar className="mr-1" />
                  {hotel.rating?.toFixed(1)}
                </div>
              </div>

              <div className="prose max-w-none mb-8">
                <p className="text-gray-700">{hotel.description}</p>
              </div>

              {/* Amenities */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {hotel.amenities?.includes('wifi') && (
                    <div className="flex items-center">
                      <FiWifi className="text-cyan-600 mr-2" />
                      <span>Free WiFi</span>
                    </div>
                  )}
                  {hotel.amenities?.includes('breakfast') && (
                    <div className="flex items-center">
                      <FiCoffee className="text-cyan-600 mr-2" />
                      <span>Breakfast</span>
                    </div>
                  )}
                  {hotel.amenities?.includes('tv') && (
                    <div className="flex items-center">
                      <FiTv className="text-cyan-600 mr-2" />
                      <span>TV</span>
                    </div>
                  )}
                  {hotel.amenities?.includes('pool') && (
                    <div className="flex items-center">
                      <FiDroplet className="text-cyan-600 mr-2" />
                      <span>Swimming Pool</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Room Types */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Room Types</h2>
                <div className="space-y-4">
                  {hotel.rooms?.map((room) => (
                    <div 
                      key={room.type}
                      className={`border rounded-lg p-4 transition cursor-pointer ${
                        selectedRoom?.type === room.type 
                          ? 'border-cyan-500 bg-cyan-50' 
                          : 'border-gray-200 hover:border-cyan-300'
                      }`}
                      onClick={() => setSelectedRoom(room)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium text-gray-800">{room.type}</h3>
                          <p className="text-gray-600 text-sm">Max guests: {room.maxGuests || 2}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-cyan-600">₹{room.price}</p>
                          <p className="text-gray-500 text-sm">per night</p>
                        </div>
                      </div>
                      {room.description && (
                        <p className="text-gray-600 mt-2 text-sm">{room.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Booking Widget */}
            <div className="md:w-1/3">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 sticky top-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Book Your Stay</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check-in</label>
                    <DatePicker
                      selected={checkInDate}
                      onChange={(date) => setCheckInDate(date)}
                      minDate={new Date()}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check-out</label>
                    <DatePicker
                      selected={checkOutDate}
                      onChange={(date) => setCheckOutDate(date)}
                      minDate={checkInDate}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Guests</label>
                    <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                      <button 
                        onClick={() => setGuests(prev => Math.max(1, prev - 1))}
                        className="px-3 py-2 bg-gray-200 text-gray-700 hover:bg-gray-300"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center px-3 py-2">{guests}</span>
                      <button 
                        onClick={() => setGuests(prev => prev + 1)}
                        className="px-3 py-2 bg-gray-200 text-gray-700 hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {selectedRoom && (
                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">{selectedRoom.type} Room</span>
                        <span className="font-medium">₹{selectedRoom.price}</span>
                      </div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">Nights</span>
                        <span className="font-medium">
                          {Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))}
                        </span>
                      </div>
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Total</span>
                        <span>
                          ₹{selectedRoom.price * Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))}
                        </span>
                      </div>
                    </div>
                  )}

                  {existingBooking ? (
                    <button
                      onClick={() => setShowCancelModal(true)}
                      className="w-full py-3 px-4 rounded-md font-medium text-white bg-red-600 hover:bg-red-700"
                    >
                      Cancel Booking
                    </button>
                  ) : (
                    <button
                      onClick={handleBookNow}
                      disabled={!selectedRoom}
                      className={`w-full py-3 px-4 rounded-md font-medium text-white ${
                        selectedRoom 
                          ? 'bg-cyan-600 hover:bg-cyan-700' 
                          : 'bg-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Book Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-8">
          <Reviews hotelId={id} />
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Complete Your Booking</h3>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                  disabled={paymentProcessing}
                >
                  &times;
                </button>
              </div>
              <div className="space-y-4 mb-6">
                <SavedContactInfo
                  onInfoSelect={(info) => setBookingDetails(prev => ({
                    ...prev,
                    phone: info.phone,
                    address: info.address
                  }))}
                  disabled={paymentProcessing}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
                  <textarea
                    rows={3}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    value={bookingDetails.specialRequests}
                    onChange={(e) => setBookingDetails({...bookingDetails, specialRequests: e.target.value})}
                    disabled={paymentProcessing}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  disabled={paymentProcessing}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePayment}
                  className={`px-4 py-2 text-white rounded-md flex items-center ${
                    paymentProcessing 
                      ? 'bg-gray-400' 
                      : 'bg-cyan-600 hover:bg-cyan-700'
                  }`}
                  disabled={paymentProcessing || !bookingDetails.phone}
                >
                  {paymentProcessing ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    'Proceed to Payment'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Booking Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Cancel Booking</h3>
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  &times;
                </button>
              </div>

              <div className="mb-6">
                <p className="mb-4 text-gray-600">
                  Are you sure you want to cancel your booking? This action cannot be undone.
                </p>
                <div className="bg-gray-50 p-4 rounded-md">
                  <p><strong>Check-in:</strong> {new Date(existingBooking.checkIn).toLocaleDateString()}</p>
                  <p><strong>Check-out:</strong> {new Date(existingBooking.checkOut).toLocaleDateString()}</p>
                  <p><strong>Room Type:</strong> {existingBooking.roomType}</p>
                  <p><strong>Total Price:</strong> ₹{existingBooking.totalPrice}</p>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancelBooking}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center"
                >
                  <FiAlertTriangle className="mr-2" /> Cancel Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelDetails;