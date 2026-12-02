import React, { useState } from 'react';
import { ProductVisualType } from '../types';

export const PRODUCT_IMAGE_BY_TYPE: Partial<Record<ProductVisualType, string>> = {
  'gummies-30': '/assets/aistudio/image_f37b02e7.png',
  'gummies-60': '/assets/aistudio/image_27916080.png',
  'hair-serum': '/assets/aistudio/image_cb8f95ff.png',
  'body-wash': '/assets/aistudio/image_62d2e21e.png',
  'face-wash': '/assets/aistudio/image_ef40ab5a.png',
  'roll-on': '/assets/products/roll_on_clean.jpg',
  sunscreen: '/assets/products/sunscreen_spf50.png',
  shampoo: '/assets/products/zpto_shampoo.jpg',
  'rosemary-serum': '/assets/products/folli_serum.jpg',
  'face-serum': '/assets/products/sunscreen_spf50.png'
};

interface ProductVisualProps {
  type: ProductVisualType;
  imageUrl?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const CONTAINER_SIZES = {
  sm: 'w-12 h-12 rounded-xl',
  md: 'w-16 h-16 rounded-2xl',
  lg: 'w-full h-48 rounded-2xl'
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  type,
  imageUrl,
  alt = 'Be Bodywise product',
  size = 'md',
  className = ''
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = imageUrl || PRODUCT_IMAGE_BY_TYPE[type];

  if (resolvedSrc && !imgFailed) {
    const isLarge = size === 'lg';
    return (
      <div
        className={`overflow-hidden shrink-0 flex items-center justify-center bg-[#F8F7FA] border border-black/[0.06] ${CONTAINER_SIZES[size]} ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`w-full h-full ${
            isLarge ? 'object-contain bg-white p-2' : 'object-cover'
          }`}
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden shrink-0 flex items-center justify-center ${CONTAINER_SIZES[size]} ${className}`}
    >
      <svg viewBox="0 0 96 96" className="w-full h-full p-2" aria-hidden="true">
        <rect x="0" y="0" width="96" height="96" rx="18" fill="#F4F1F8" />
        <rect x="38" y="18" width="20" height="10" rx="3" fill="#76628C" />
        <rect
          x="30"
          y="28"
          width="36"
          height="50"
          rx="10"
          fill="#FFFFFF"
          stroke="#76628C"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />
        <circle cx="48" cy="52" r="9" fill="#359F91" fillOpacity="0.2" />
        <circle cx="48" cy="52" r="4" fill="#359F91" />
      </svg>
    </div>
  );
};
