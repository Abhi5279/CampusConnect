import React from 'react';

const LoadingSpinner = ({ size = 'medium', text = 'Loading...' }) => {
  const sizeClasses = {
    small: 'w-5 h-5 border-2',
    medium: 'w-8 h-8 border-3',
    large: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3">
      <div
        className={`${sizeClasses[size]} border-[#7C3AED]/20 border-t-[#6D1A36] rounded-full animate-spin`}
      />
      {text && <p className="text-xs font-medium text-[#6B6470] animate-pulse">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
