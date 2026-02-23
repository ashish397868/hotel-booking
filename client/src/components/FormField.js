import React from 'react';

const FormField = ({ label, id, type = 'text', disabled, ...props }) => {
  const isTextarea = type === 'textarea';
  const Component = isTextarea ? 'textarea' : 'input';

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <Component
        type={!isTextarea ? type : undefined}
        id={id}
        disabled={disabled}
        className={`mt-1 block w-full rounded-md shadow-sm
          ${disabled ? 'bg-gray-100' : 'bg-white'}
          ${isTextarea ? 'min-h-[80px]' : ''}
          border-gray-300 focus:border-cyan-500 focus:ring-cyan-500`}
        {...props}
      />
    </div>
  );
};

export default FormField;
