import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSearch, FiStar, FiMapPin, FiWifi, FiCoffee, FiTv, FiDroplet, FiCalendar } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';

const HotelListings = () => {
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sortOption, setSortOption] = useState('rating-desc');
  const [checkInDate, setCheckInDate] = useState(null);
  const [checkOutDate, setCheckOutDate] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  // Available amenities for filtering
  const amenities = [
    { id: 'wifi', name: 'WiFi', icon: <FiWifi className="inline mr-1" /> },
    { id: 'breakfast', name: 'Breakfast', icon: <FiCoffee className="inline mr-1" /> },
    { id: 'tv', name: 'TV', icon: <FiTv className="inline mr-1" /> },
    { id: 'pool', name: 'Pool', icon: <FiDroplet className="inline mr-1" /> }
  ];

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/hotels');
        setHotels(response.data);
        setFilteredHotels(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching hotels:', error);
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  useEffect(() => {
    const filterHotels = async () => {
      let results = [...hotels];

      // Apply search filter
      if (searchTerm) {
        results = results.filter(hotel =>
          hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          hotel.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          hotel.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Apply price range filter
      results = results.filter(hotel => {
        // const minRoomPrice = Math.min(...hotel.rooms.map(room => room.price));
        const minRoomPrice = hotel?.rooms?.length
  ? Math.min(...hotel.rooms.map(room => room.price))
  : 0;

        return minRoomPrice >= priceRange[0] && minRoomPrice <= priceRange[1];
      });

      // Apply amenities filter
      if (selectedAmenities.length > 0) {
        results = results.filter(hotel =>
          selectedAmenities.every(amenity => hotel.amenities.includes(amenity))
        );
      }

      // Apply date availability filter if dates are selected
      if (checkInDate && checkOutDate) {
        setAvailabilityLoading(true);
        
        // Check availability for each hotel
        const availabilityChecks = await Promise.all(
          results.map(async hotel => {
            try {
              // For each room type in the hotel, check if any is available
              const availableRooms = await Promise.all(
                hotel.rooms.map(async room => {
                  const response = await axios.get(
                    `http://localhost:5000/api/hotels/${hotel._id}/check-availability`,
                    {
                      params: {
                        roomType: room.type,
                        checkIn: checkInDate.toISOString(),
                        checkOut: checkOutDate.toISOString()
                      }
                    }
                  );
                  return response.data.available ? room.type : null;
                })
              );
              
              return availableRooms.some(room => room !== null) ? hotel : null;
            } catch (error) {
              console.error('Error checking availability:', error);
              return null;
            }
          })
        );
        
        results = availabilityChecks.filter(hotel => hotel !== null);
        setAvailabilityLoading(false);
      }

      // Apply sorting
      results.sort((a, b) => {
        switch (sortOption) {
          case 'price-asc':
            return Math.min(...a.rooms.map(room => room.price)) - Math.min(...b.rooms.map(room => room.price));
          case 'price-desc':
            return Math.min(...b.rooms.map(room => room.price)) - Math.min(...a.rooms.map(room => room.price));
          case 'rating-desc':
            return b.rating - a.rating;
          case 'rating-asc':
            return a.rating - b.rating;
          default:
            return 0;
        }
      });

      setFilteredHotels(results);
    };

    filterHotels();
  }, [hotels, searchTerm, priceRange, selectedAmenities, sortOption, checkInDate, checkOutDate]);

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity)
        ? prev.filter(item => item !== amenity)
        : [...prev, amenity]
    );
  };

  const handlePriceChange = (e, index) => {
    const newPriceRange = [...priceRange];
    newPriceRange[index] = parseInt(e.target.value);
    setPriceRange(newPriceRange);
  };

  const clearDates = () => {
    setCheckInDate(null);
    setCheckOutDate(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search and Filters Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Find Your Perfect Stay</h1>
        
        {/* Search Bar */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by hotel name, location, or description..."
            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Date Range Picker */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Dates</label>
            <div className="flex flex-col space-y-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiCalendar className="text-gray-400" />
                </div>
                <DatePicker
                  selected={checkInDate}
                  onChange={(date) => setCheckInDate(date)}
                  selectsStart
                  startDate={checkInDate}
                  endDate={checkOutDate}
                  minDate={new Date()}
                  placeholderText="Check-in"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiCalendar className="text-gray-400" />
                </div>
                <DatePicker
                  selected={checkOutDate}
                  onChange={(date) => setCheckOutDate(date)}
                  selectsEnd
                  startDate={checkInDate}
                  endDate={checkOutDate}
                  minDate={checkInDate || new Date()}
                  placeholderText="Check-out"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
              {checkInDate && (
                <button
                  onClick={clearDates}
                  className="text-sm text-cyan-600 hover:text-cyan-800 text-right"
                >
                  Clear dates
                </button>
              )}
            </div>
          </div>

          {/* Price Range Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={priceRange[0]}
                onChange={(e) => handlePriceChange(e, 0)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={priceRange[1]}
                onChange={(e) => handlePriceChange(e, 1)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div className="flex justify-between mt-2 text-sm text-gray-600">
              <span>₹{priceRange[0]}</span>
              <span>₹{priceRange[1]}</span>
            </div>
          </div>

          {/* Amenities Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {amenities.map((amenity) => (
                <button
                  key={amenity.id}
                  onClick={() => toggleAmenity(amenity.id)}
                  className={`flex items-center px-3 py-1 rounded-full text-sm ${
                    selectedAmenities.includes(amenity.id)
                      ? 'bg-cyan-600 text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  {amenity.icon}
                  {amenity.name}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent sm:text-sm rounded-md"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="rating-desc">Rating (High to Low)</option>
              <option value="rating-asc">Rating (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
              <option value="price-asc">Price (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading indicator for availability check */}
      {availabilityLoading && (
        <div className="mb-4 flex items-center text-cyan-600">
          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-cyan-500 mr-2"></div>
          Checking room availability...
        </div>
      )}

      {/* Results Count */}
      <div className="mb-4 text-gray-600">
        Showing {filteredHotels.length} {filteredHotels.length === 1 ? 'hotel' : 'hotels'}
        {checkInDate && checkOutDate && (
          <span className="text-sm text-gray-500 ml-2">
            (Available for {format(checkInDate, 'MMM d')} - {format(checkOutDate, 'MMM d')})
          </span>
        )}
      </div>

      {/* Hotel Listings */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHotels.map((hotel) => {
const minPrice = hotel.rooms?.length ? Math.min(...hotel.rooms.map(room => room.price)) : 0;
const maxPrice = hotel.rooms?.length ? Math.max(...hotel.rooms.map(room => room.price)) : 0;

          
          return (
            <div key={hotel._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
              {/* Hotel Image */}
              <div className="h-48 overflow-hidden">
                <img
                  src={hotel.images[0] || 'https://via.placeholder.com/400x300'}
                  alt={hotel.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Hotel Info */}
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-xl font-semibold text-gray-800">{hotel.name}</h2>
                  <div className="flex items-center bg-cyan-100 text-cyan-800 px-2 py-1 rounded text-sm">
                    <FiStar className="mr-1" />
                    {hotel.rating.toFixed(1)}
                  </div>
                </div>

                <div className="flex items-center text-gray-600 mb-3">
                  <FiMapPin className="mr-1" />
                  <span>{hotel.location}</span>
                </div>

                <p className="text-gray-600 mb-4 line-clamp-2">{hotel.description}</p>

                {/* Amenities */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {hotel.amenities.slice(0, 4).map((amenity) => {
                    const amenityData = amenities.find(a => a.id === amenity);
                    return amenityData ? (
                      <span key={amenity} className="flex items-center text-sm text-gray-600">
                        {amenityData.icon}
                        {amenityData.name}
                      </span>
                    ) : null;
                  })}
                  {hotel.amenities.length > 4 && (
                    <span className="text-sm text-gray-500">+{hotel.amenities.length - 4} more</span>
                  )}
                </div>

                {/* Price and CTA */}
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-gray-500 text-sm">From</span>
                    <p className="text-xl font-bold text-cyan-600">
                      ₹{minPrice} {minPrice !== maxPrice && <span className="text-gray-500 text-sm">- ₹{maxPrice}</span>}
                    </p>
                    <span className="text-gray-500 text-sm">per night</span>
                  </div>
                  <Link 
                    to={{
                      pathname: `/hotels/${hotel._id}`,
                      state: { 
                        checkIn: checkInDate?.toISOString(), 
                        checkOut: checkOutDate?.toISOString() 
                      }
                    }}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    {checkInDate ? 'Book Now' : 'View Details'}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* No Results */}
      {filteredHotels.length === 0 && !availabilityLoading && (
        <div className="text-center py-12">
          <h3 className="text-xl font-medium text-gray-700 mb-2">No hotels found</h3>
          <p className="text-gray-500">Try adjusting your search filters or date range</p>
        </div>
      )}
    </div>
  );
};

export default HotelListings;