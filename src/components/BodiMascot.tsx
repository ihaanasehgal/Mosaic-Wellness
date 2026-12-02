import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BodiExpression } from '../types';

const BODI_SPRITES: Record<BodiExpression, { src: string; alt: string }> = {
  welcome: { src: '/assets/bodi/welcome.png', alt: 'Bodi waving hello' },
  happy: { src: '/assets/bodi/happy.png', alt: 'Bodi smiling happily' },
  excited: { src: '/assets/bodi/excited.png', alt: 'Bodi excited and cheering' },
  curious: { src: '/assets/bodi/curious.png', alt: 'Bodi looking curious with a question mark' },
  sleepy: { src: '/assets/bodi/sleepy.png', alt: 'Bodi resting with a purple pillow' },
  encouraging: { src: '/assets/bodi/encouraging.png', alt: 'Bodi winking with a thumbs up' },
  celebrating: { src: '/assets/bodi/celebrating.png', alt: 'Bodi celebrating with confetti' },
  action_bottle: { src: '/assets/bodi/action_bottle.png', alt: 'Bodi holding a Be Bodywise bottle' },
  action_calendar: { src: '/assets/bodi/action_calendar.png', alt: 'Bodi holding a routine checklist' },
  action_trophy: { src: '/assets/bodi/action_trophy.png', alt: 'Bodi holding a milestone trophy' }
};

export type BodiMotionPreset = 'idle' | 'jump' | 'dance' | 'wiggle';

interface BodiMascotProps {
  expression: BodiExpression;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animateFloat?: boolean;
  motionPreset?: BodiMotionPreset;
  celebrationKey?: number;
  showMiniConfetti?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BodiMascotProps['size']>, string> = {
  xs: 'w-11 h-11',
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-36 h-36 sm:w-40 sm:h-40',
  xl: 'w-44 h-44 sm:w-52 sm:h-52'
};

const MINI_CONFETTI_SPECS = [
  { x: -34, y: -34, rotate: -40, color: '#359F91', shape: 'dot' },
  { x: -16, y: -44, rotate: 28, color: '#F39A2F', shape: 'pill' },
  { x: 14, y: -46, rotate: -22, color: '#E96369', shape: 'dot' },
  { x: 36, y: -32, rotate: 46, color: '#76628C', shape: 'pill' },
  { x: -42, y: -6, rotate: -60, color: '#6299BA', shape: 'pill' },
  { x: 42, y: -8, rotate: 55, color: '#F39A2F', shape: 'dot' },
  { x: -28, y: 22, rotate: 35, color: '#E96369', shape: 'dot' },
  { x: 30, y: 20, rotate: -35, color: '#359F91', shape: 'pill' }
] as const;

export const BodiMascot: React.FC<BodiMascotProps> = ({
  expression,
  size = 'md',
  animateFloat = true,
  motionPreset = 'idle',
  celebrationKey = 0,
  showMiniConfetti = false,
  className = ''
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const sprite = BODI_SPRITES[expression] || BODI_SPRITES.happy;

  // Lottie-style squash-and-stretch physics per motionPreset
  const getAnimateProps = () => {
    if (prefersReducedMotion) {
      return { opacity: 1, scale: 1 };
    }

    if (motionPreset === 'dance') {
      return {
        opacity: 1,
        y: [0, 5, -18, 2, -12, 0],
        scaleX: [1, 1.14, 0.9, 1.09, 0.94, 1],
        scaleY: [1, 0.86, 1.15, 0.91, 1.08, 1],
        rotate: [0, -6, 8, -7, 5, 0]
      };
    }

    if (motionPreset === 'jump') {
      return {
        opacity: 1,
        y: [0, 4, -14, 1, -5, 0],
        scaleX: [1, 1.12, 0.91, 1.06, 0.97, 1],
        scaleY: [1, 0.88, 1.13, 0.94, 1.04, 1],
        rotate: [0, -5, 6, -3, 0, 0]
      };
    }

    if (motionPreset === 'wiggle') {
      return {
        opacity: 1,
        scale: [0.95, 1.07, 1],
        rotate: [0, -9, 9, -5, 4, 0]
      };
    }

    if (animateFloat) {
      return {
        opacity: 1,
        scale: 1,
        y: [0, -4, 0]
      };
    }

    return { opacity: 1, scale: 1 };
  };

  const getTransitionProps = () => {
    if (prefersReducedMotion) {
      return { duration: 0.18 };
    }

    if (motionPreset === 'dance') {
      return {
        duration: 1.05,
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
        repeat: 1,
        repeatDelay: 0.12
      };
    }

    if (motionPreset === 'jump') {
      return {
        duration: 0.72,
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number]
      };
    }

    if (motionPreset === 'wiggle') {
      return {
        duration: 0.56,
        ease: 'easeInOut' as const
      };
    }

    if (animateFloat) {
      return {
        opacity: { duration: 0.2 },
        scale: { type: 'spring' as const, stiffness: 280, damping: 22 },
        y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const }
      };
    }

    return { duration: 0.2 };
  };

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Optional Lottie-style radial glow & orbiting mini confetti burst around Bodi */}
      <AnimatePresence>
        {showMiniConfetti && celebrationKey > 0 && !prefersReducedMotion && (
          <div
            key={`burst-${celebrationKey}`}
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
            aria-hidden="true"
          >
            <motion.span
              initial={{ scale: 0.55, opacity: 0.75 }}
              animate={{ scale: 1.55, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 rounded-full border-2 border-[#359F91]/60"
            />
            {MINI_CONFETTI_SPECS.map((piece, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0.3, x: 0, y: 0, rotate: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0.4, 1.15, 0.9, 0.4],
                  x: piece.x,
                  y: piece.y,
                  rotate: piece.rotate
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.78,
                  delay: idx * 0.018,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className={
                  piece.shape === 'dot'
                    ? 'absolute w-2 h-2 rounded-full'
                    : 'absolute w-2.5 h-1.5 rounded-full'
                }
                style={{ backgroundColor: piece.color }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Main animated Bodi character */}
      <motion.div
        key={`${expression}-${motionPreset}-${celebrationKey}`}
        initial={{ opacity: 0.85, scale: 0.92 }}
        animate={getAnimateProps()}
        transition={getTransitionProps()}
        style={{ transformOrigin: '50% 85%' }}
        className="w-full h-full flex items-center justify-center"
      >
        {!imgFailed ? (
          <img
            src={sprite.src}
            alt={sprite.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(53,159,145,0.18)]"
            draggable={false}
          />
        ) : (
          /* Resilient SVG fallback matching Bodi's exact silhouette */
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={sprite.alt}>
            <defs>
              <radialGradient id="bodiTeal" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#5CD1C2" />
                <stop offset="65%" stopColor="#359F91" />
                <stop offset="100%" stopColor="#267D71" />
              </radialGradient>
            </defs>
            <path
              d="M60 14 C75 34 98 52 98 76 C98 98 81 110 60 110 C39 110 22 98 22 76 C22 52 45 34 60 14 Z"
              fill="url(#bodiTeal)"
            />
            <ellipse cx="75" cy="21" rx="6" ry="11" transform="rotate(24 75 21)" fill="#76628C" />
            <circle cx="46" cy="68" r="9" fill="#FFFFFF" />
            <circle cx="74" cy="68" r="9" fill="#FFFFFF" />
            <circle cx="48" cy="68" r="5" fill="#111111" />
            <circle cx="72" cy="68" r="5" fill="#111111" />
            <path d="M54 81 Q60 88 66 81" stroke="#111111" strokeWidth="3" strokeLinecap="round" fill="none" />
          </svg>
        )}
      </motion.div>
    </div>
  );
};
