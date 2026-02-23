import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';


const AddEditHotel = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState({
    name: '',
    location: '',
    description: '',
    rating: 0,
    amenities: [],
    rooms: [{
      type: 'Single',
      price: 0,
      totalRooms: 0,
      bookedDates: []
    }],
    images: []
  });
  const [newAmenity, setNewAmenity] = useState('');
  const [newImage, setNewImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    if (id) {
      const fetchHotel = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/api/hotels/${id}`);
          setHotel(response.data);
        } catch (error) {
          console.error('Error fetching hotel:', error);
          setMessage({ text: 'Failed to load hotel data', type: 'error' });
        }
      };
      fetchHotel();
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setHotel(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRoomChange = (index, field, value) => {
    const updatedRooms = [...hotel.rooms];
    updatedRooms[index][field] = field === 'price' || field === 'totalRooms' ? Number(value) : value;
    setHotel(prev => ({
      ...prev,
      rooms: updatedRooms
    }));
  };

  const addRoom = () => {
    setHotel(prev => ({
      ...prev,
      rooms: [
        ...prev.rooms,
        { type: 'Single', price: 0, totalRooms: 0, bookedDates: [] }
      ]
    }));
  };

  const removeRoom = (index) => {
    if (hotel.rooms.length > 1) {
      const updatedRooms = [...hotel.rooms];
      updatedRooms.splice(index, 1);
      setHotel(prev => ({
        ...prev,
        rooms: updatedRooms
      }));
    }
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !hotel.amenities.includes(newAmenity.trim())) {
      setHotel(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity) => {
    setHotel(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }));
  };

  const addImage = () => {
    if (newImage.trim()) {
      setHotel(prev => ({
        ...prev,
        images: [...prev.images, newImage.trim()]
      }));
      setNewImage('');
    }
  };

  const removeImage = (image) => {
    setHotel(prev => ({
      ...prev,
      images: prev.images.filter(img => img !== image)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
  
    // Validate required fields
    if (!hotel.name.trim() || !hotel.location.trim()) {
      setMessage({ text: 'Hotel name and location are required', type: 'error' });
      setLoading(false);
      return;
    }
  
    // Validate rooms
    const invalidRoom = hotel.rooms.find(room => 
      !room.type || 
      isNaN(room.price) || room.price < 0 ||
      isNaN(room.totalRooms) || room.totalRooms < 1
    );
  
    if (invalidRoom) {
      setMessage({ 
        text: `Room ${invalidRoom.type || ''} has invalid data. Please check price and quantity`, 
        type: 'error' 
      });
      setLoading(false);
      return;
    }
  
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };
  
      // Prepare the data to match schema
      const hotelData = {
        ...hotel,
        rating: Number(hotel.rating),
        rooms: hotel.rooms.map(room => ({
          ...room,
          price: Number(room.price),
          totalRooms: Number(room.totalRooms),
          bookedDates: room.bookedDates || [] // Ensure bookedDates exists
        }))
      };
  
      if (id) {
        await axios.put(`http://localhost:5000/api/hotels/${id}`, hotelData, config);
        setMessage({ text: 'Hotel updated successfully!', type: 'success' });
      } else {
        await axios.post('http://localhost:5000/api/hotels', hotelData, config);
        setMessage({ text: 'Hotel added successfully!', type: 'success' });
        setTimeout(() => navigate('/admin/hotels'), 1500);
      }
    } catch (error) {
      console.error('Full error:', {
        message: error.message,
        response: error.response?.data,
        config: error.config
      });
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error?.message ||
                          'Failed to save hotel. Please check your data.';
      
      setMessage({ text: errorMessage, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">
        {id ? 'Edit Hotel' : 'Add New Hotel'}
      </h2>

      {message.text && (
        <div className={`mb-4 p-3 rounded-md ${
          message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Name</label>
            <input
              type="text"
              name="name"
              value={hotel.name}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              type="text"
              name="location"
              value={hotel.location}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={hotel.description}
              onChange={handleInputChange}
              rows="3"
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rating (0-5)</label>
            <select
              name="rating"
              value={hotel.rating}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              {[0, 1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amenities</label>
            <div className="flex">
              <input
                type="text"
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                placeholder="Add amenity"
                className="flex-1 p-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="button"
                onClick={addAmenity}
                className="px-4 bg-cyan-600 text-white rounded-r-md hover:bg-cyan-700"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {hotel.amenities.map((amenity, index) => (
                <span key={index} className="inline-flex items-center px-2 py-1 bg-gray-100 rounded-full text-sm">
                  {amenity}
                  <button
                    type="button"
                    onClick={() => removeAmenity(amenity)}
                    className="ml-1 text-gray-500 hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>
          <div className="flex mb-2">
            <input
              type="text"
              value={newImage}
              onChange={(e) => setNewImage(e.target.value)}
              placeholder="Image URL"
              className="flex-1 p-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              type="button"
              onClick={addImage}
              className="px-4 bg-cyan-600 text-white rounded-r-md hover:bg-cyan-700"
            >
              Add
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {hotel.images.map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={image}
                  alt={`Hotel ${index + 1}`}
                  className="w-full h-32 object-cover rounded-md"
                />
                <button
                  type="button"
                  onClick={() => removeImage(image)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-800">Room Types</h3>
            <button
              type="button"
              onClick={addRoom}
              className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
            >
              Add Room Type
            </button>
          </div>

          {hotel.rooms.map((room, index) => (
            <div key={index} className="border rounded-md p-4 mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Room Type</label>
                  <select
                    value={room.type}
                    onChange={(e) => handleRoomChange(index, 'type', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Twin">Twin</option>
                    <option value="Suite">Suite</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Family">Family</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price per Night</label>
                  <input
                    type="number"
                    value={room.price}
                    onChange={(e) => handleRoomChange(index, 'price', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Rooms</label>
                  <input
                    type="number"
                    value={room.totalRooms}
                    onChange={(e) => handleRoomChange(index, 'totalRooms', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    min="0"
                  />
                </div>
              </div>

              {hotel.rooms.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRoom(index)}
                  className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                >
                  Remove Room Type
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/admin/hotels')}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 ${
              loading ? 'opacity-75 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {id ? 'Updating...' : 'Adding...'}
              </>
            ) : (
              id ? 'Update Hotel' : 'Add Hotel'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEditHotel;