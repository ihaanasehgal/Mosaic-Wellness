import React, { useState } from 'react';

interface BrandLogoProps {
  className?: string;
  heightClass?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  heightClass = 'h-7'
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={`font-bold tracking-tight text-[#111111] whitespace-nowrap shrink-0 ${className}`}>
        <span className="text-xs font-semibold align-top mr-0.5">BE</span>
        <span className="text-xl font-serif">Bodywise</span>
      </span>
    );
  }

  return (
    <img
      src="/assets/bodi/be_bodywise_logo.png"
      alt="Be Bodywise"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${heightClass} w-auto object-contain select-none ${className}`}
      draggable={false}
    />
  );
};
