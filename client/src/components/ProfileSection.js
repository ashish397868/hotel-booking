import React from 'react';

const ProfileSection = ({ title, children, isEditing, onEdit, onSave, onCancel }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          {onEdit && (
            <button
              onClick={isEditing ? onCancel : onEdit}
              className="text-sm text-cyan-600 hover:text-cyan-700"
            >
              {isEditing ? 'Cancel' : 'Edit'}
            </button>
          )}
        </div>
      </div>
      <div className="px-6 py-4">
        {children}
        {isEditing && onSave && (
          <div className="mt-4">
            <button
              onClick={onSave}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileSection;
