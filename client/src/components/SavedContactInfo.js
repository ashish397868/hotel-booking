import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const SavedContactInfo = ({ onInfoSelect }) => {
  const { auth } = useAuth();
  const [useNewInfo, setUseNewInfo] = useState(true);
  const [newInfo, setNewInfo] = useState({
    phone: '',
    address: ''
  });
  const [errors, setErrors] = useState({});

  const hasSavedInfo = auth.user?.phone || auth.user?.address;
  const validateForm = () => {
    const newErrors = {};
    if (useNewInfo) {
      if (!newInfo.phone) {
        newErrors.phone = 'Phone number is required';
      } else if (!/^\+?[\d\s-]{10,}$/.test(newInfo.phone)) {
        newErrors.phone = 'Please enter a valid phone number';
      }
      if (!newInfo.address) {
        newErrors.address = 'Address is required';
      }
    } else if (!auth.user?.phone) {
      newErrors.phone = 'No saved phone number found. Please enter new contact information.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onInfoSelect(useNewInfo ? newInfo : {
        phone: auth.user.phone,
        address: auth.user.address
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewInfo(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleUseSaved = () => {
    setUseNewInfo(false);
    if (auth.user?.phone && auth.user?.address) {
      onInfoSelect({ phone: auth.user.phone, address: auth.user.address });
    }
  };

  const handleUseNew = () => {
    setUseNewInfo(true);
    // Optionally, clear info or call onInfoSelect with empty/newInfo
  };

  return (
    <div className="space-y-4">
      {hasSavedInfo && (
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <input
              type="radio"
              id="useSaved"
              name="contactInfo"
              checked={!useNewInfo}
              onChange={handleUseSaved}
              className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-300"
            />
            <label htmlFor="useSaved" className="text-sm font-medium text-gray-700">
              Use saved contact information
            </label>
          </div>
          
          {!useNewInfo && (
            <div className="ml-7 space-y-3">
              <div className="text-sm text-gray-600">
                <span className="font-medium">Phone:</span> {auth.user.phone}
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Address:</span> {auth.user.address}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <input
            type="radio"
            id="useNew"
            name="contactInfo"
            checked={useNewInfo}
            onChange={handleUseNew}
            className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-300"
          />
          <label htmlFor="useNew" className="text-sm font-medium text-gray-700">
            {hasSavedInfo ? 'Use different contact information' : 'Enter contact information'}
          </label>
        </div>
        
        {useNewInfo && (
          <div className="ml-7 space-y-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={newInfo.phone}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 sm:text-sm"
                placeholder="+1 (555) 123-4567"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
              )}
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                Address
              </label>
              <textarea
                id="address"
                name="address"
                rows="3"
                value={newInfo.address}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 sm:text-sm"
                placeholder="Enter your full address"
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-600">{errors.address}</p>
              )}
            </div>

            <div className="flex items-center">              <input
                type="checkbox"
                id="saveInfo"
                name="saveInfo"
                className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-300 rounded"
              />
              <label htmlFor="saveInfo" className="ml-2 block text-sm text-gray-700">
                Save this information for future bookings
              </label>
            </div>
            
            <div className="mt-4">
              <button
                onClick={handleSubmit}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
              >
                Save Contact Info
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedContactInfo;
