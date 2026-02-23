import React, { useState, useEffect } from "react";
import axios from "axios";

const HotelForm = ({ hotelId = null, onSave }) => {
  const [hotelData, setHotelData] = useState({
    name: "",
    location: "",
    description: "",
    rating: 0,
    amenities: "",
    images: ""
  });

  useEffect(() => {
    if (hotelId) {
      // Fetch hotel data for editing
      axios
        .get(`/api/hotels/${hotelId}`)
        .then((response) => setHotelData(response.data))
        .catch((error) => console.error(error));
    }
  }, [hotelId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHotelData({
      ...hotelData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (hotelId) {
        // Edit hotel
        await axios.put(`/api/hotels/${hotelId}`, hotelData);
      } else {
        // Add new hotel
        await axios.post("/api/hotels", hotelData);
      }
      onSave();
    } catch (error) {
      console.error("Error saving hotel", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-md">
      <h2 className="text-2xl font-semibold mb-4">{hotelId ? "Edit Hotel" : "Add Hotel"}</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Hotel Name</label>
            <input
              type="text"
              name="name"
              value={hotelData.name}
              onChange={handleChange}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Location</label>
            <input
              type="text"
              name="location"
              value={hotelData.location}
              onChange={handleChange}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              value={hotelData.description}
              onChange={handleChange}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md"
              rows="3"
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Rating (0-5)</label>
            <input
              type="number"
              name="rating"
              value={hotelData.rating}
              onChange={handleChange}
              min="0"
              max="5"
              className="w-full mt-1 p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Amenities (comma separated)</label>
            <input
              type="text"
              name="amenities"
              value={hotelData.amenities}
              onChange={handleChange}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Image URLs (comma separated)</label>
            <input
              type="text"
              name="images"
              value={hotelData.images}
              onChange={handleChange}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-md"
          >
            {hotelId ? "Update Hotel" : "Add Hotel"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HotelForm;
