import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { format } from 'date-fns';
import { FiCalendar, FiX, FiCheck, FiInfo } from 'react-icons/fi';
import showToast from "../utils/toastUtils";

const RoomAvailabilityCalendar = ({ hotelId, roomType }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDates, setSelectedDates] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDetails, setBookingDetails] = useState({
    name: '',
    email: '',
    phone: '',
    specialRequests: ''
  });
  const calendarRef = useRef(null);

  // Fetch booked dates for this room type
  useEffect(() => {
    const fetchBookedDates = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/hotels/${hotelId}`);
        const hotel = response.data;
        
        // Find the specific room type
        const room = hotel.rooms.find(r => r.type === roomType);
        if (!room) return;

        // Convert booked dates to FullCalendar events
        const bookedEvents = room.bookedDates.map((dateRange, index) => ({
          id: `booked-${index}`,
          title: 'Booked',
          start: new Date(dateRange[0]),
          end: new Date(dateRange[1]),
          color: '#ef4444', // red
          display: 'background',
          textColor: 'white'
        }));

        setEvents(bookedEvents);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching booked dates:', error);
        setLoading(false);
      }
    };

    fetchBookedDates();
  }, [hotelId, roomType]);

  const handleDateSelect = (selectInfo) => {
    // Don't allow selection if dates are already booked
    const isOverlapping = events.some(event => (
      (selectInfo.start >= event.start && selectInfo.start < event.end) ||
      (selectInfo.end > event.start && selectInfo.end <= event.end) ||
      (selectInfo.start <= event.start && selectInfo.end >= event.end)
    ));

    if (isOverlapping) {
      // alert('These dates are already booked. Please select different dates.');
      showToast('These dates are already booked. Please select different dates.', "error");
      return;
    }

    setSelectedDates({
      start: selectInfo.start,
      end: selectInfo.end,
      startStr: selectInfo.startStr,
      endStr: selectInfo.endStr
    });

    // Clear any previous selection
    const calendarApi = selectInfo.view.calendar;
    calendarApi.unselect();
    
    // Add temporary selection event
    calendarApi.addEvent({
      id: 'temp-selection',
      title: 'Your Selection',
      start: selectInfo.start,
      end: selectInfo.end,
      color: '#10b981', // green
      display: 'background'
    });
  };

  const handleEventClick = (clickInfo) => {
    // Don't allow interaction with booked dates
    if (clickInfo.event.id.startsWith('booked-')) {
      // alert('These dates are already booked.');
      showToast('These dates are already booked.', "error");
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      // First check availability again (in case someone else booked)
      const checkResponse = await axios.get(`http://localhost:5000/api/hotels/${hotelId}/check-availability`, {
        params: {
          roomType,
          checkIn: selectedDates.startStr,
          checkOut: selectedDates.endStr
        }
      });

      if (!checkResponse.data.available) {
        // alert('Sorry, this room is no longer available for the selected dates.');
        showToast('Sorry, this room is no longer available for the selected dates.', "error");
        return;
      }

      // Proceed with booking
      const bookingData = {
        hotelId,
        roomType,
        checkIn: selectedDates.startStr,
        checkOut: selectedDates.endStr,
        guestInfo: bookingDetails
      };

      const response = await axios.post('http://localhost:5000/api/bookings', bookingData);
      // alert('Booking successful!');
      showToast('TBooking successful!', "success");
      setShowBookingModal(false);
      
      // Refresh calendar with new booking
      const newEvent = {
        id: `booked-${Date.now()}`,
        title: 'Booked',
        start: selectedDates.start,
        end: selectedDates.end,
        color: '#ef4444',
        display: 'background'
      };
      setEvents([...events, newEvent]);
      
      // Clear selection
      setSelectedDates(null);
      calendarRef.current.getApi().getEventById('temp-selection')?.remove();

    } catch (error) {
      console.error('Booking error:', error);
      // alert('Booking failed. Please try again.');
      showToast('Booking failed. Please try again.', "error");
    }
  };

  const clearSelection = () => {
    if (selectedDates) {
      calendarRef.current.getApi().getEventById('temp-selection')?.remove();
      setSelectedDates(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">
          {roomType} Room Availability
        </h2>
        {selectedDates && (
          <div className="flex items-center space-x-4">
            <span className="text-gray-700">
              Selected: {format(selectedDates.start, 'MMM d, yyyy')} - {format(selectedDates.end, 'MMM d, yyyy')}
            </span>
            <button
              onClick={() => setShowBookingModal(true)}
              className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition"
            >
              Book Now
            </button>
            <button
              onClick={clearSelection}
              className="text-gray-500 hover:text-gray-700"
            >
              <FiX size={20} />
            </button>
          </div>
        )}
      </div>

      <div className="mb-4 p-4 bg-blue-50 rounded-lg flex items-start">
        <FiInfo className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
        <div>
          <p className="text-blue-800">
            Select your desired check-in and check-out dates on the calendar below.
            Green indicates available dates, while red shows already booked periods.
          </p>
        </div>
      </div>

      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek'
        }}
        selectable={true}
        select={handleDateSelect}
        eventClick={handleEventClick}
        events={events}
        height="auto"
        selectOverlap={false}
        selectConstraint={{
          start: new Date().toISOString().split('T')[0]
        }}
        validRange={{
          start: new Date()
        }}
      />

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Confirm Booking</h3>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">Booking Details</h4>
                <p className="text-gray-600">
                  <span className="font-medium">Room Type:</span> {roomType}
                </p>
                <p className="text-gray-600">
                  <span className="font-medium">Dates:</span> {format(selectedDates.start, 'MMM d, yyyy')} - {format(selectedDates.end, 'MMM d, yyyy')}
                </p>
                <p className="text-gray-600">
                  <span className="font-medium">Nights:</span> {Math.ceil((selectedDates.end - selectedDates.start) / (1000 * 60 * 60 * 24))}
                </p>
              </div>

              <form onSubmit={handleBookingSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      value={bookingDetails.name}
                      onChange={(e) => setBookingDetails({...bookingDetails, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      value={bookingDetails.email}
                      onChange={(e) => setBookingDetails({...bookingDetails, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      value={bookingDetails.phone}
                      onChange={(e) => setBookingDetails({...bookingDetails, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests (Optional)</label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      value={bookingDetails.specialRequests}
                      onChange={(e) => setBookingDetails({...bookingDetails, specialRequests: e.target.value})}
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 flex items-center"
                  >
                    <FiCheck className="mr-2" />
                    Confirm Booking
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomAvailabilityCalendar;