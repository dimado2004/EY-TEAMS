import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="relative">
        {/* Logo */}
        <img
          src="https://cdn1.vc4a.com/media/2017/06/eyone-logo.png"
          alt="Eyone Logo"
          className="w-24 h-24 object-contain"
        />
        
        {/* Anneau de chargement */}
        <div className="absolute inset-0 border-4 border-blue-200 border-t-eyone-blue rounded-full animate-spin" />
      </div>
      <p className="mt-4 text-eyone-gray-dark font-medium">Chargement...</p>
    </div>
  );
};

export default LoadingSpinner;