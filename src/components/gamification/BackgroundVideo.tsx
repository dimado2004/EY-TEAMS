import React from 'react';

const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      {/* Overlay gradient pour améliorer la visibilité du contenu */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/40 dark:from-black/40 dark:to-black/60 z-10" />
      
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute min-w-full min-h-full object-cover opacity-20 dark:opacity-10 scale-105"
        style={{ filter: 'blur(2px)' }}
      >
        <source src="https://cdn.pixabay.com/video/2023/01/06/145578-787481766_large.mp4" type="video/mp4" />
      </video>
    </div>
  );
};

export default BackgroundVideo;