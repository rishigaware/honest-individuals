import React from 'react';

/** Card with a soft accent light that follows the mouse (.spotlight-card in index.css). */
export default function SpotlightCard({ children, className = '', ...props }) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div onMouseMove={handleMouseMove} className={`card spotlight-card ${className}`} {...props}>
      {children}
    </div>
  );
}
