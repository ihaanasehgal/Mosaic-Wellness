import React, { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BodiMascot } from './BodiMascot';

const BRAND_COLORS = ['#359F91', '#F39A2F', '#E96369', '#76628C', '#6299BA'] as const;

type ConfettiShape = 'ribbon' | 'dot' | 'diamond' | 'star';

interface ConfettiParticle {
  id: number;
  xEnd: number;
  yPeak: number;
  yEnd: number;
  rotate: number;
  scale: number;
  delay: number;
  duration: number;
  color: string;
  shape: ConfettiShape;
}

function buildConfettiParticles(count: number, spreadX: number, heightY: number): ConfettiParticle[] {
  const shapes: ConfettiShape[] = ['ribbon', 'dot', 'diamond', 'star'];
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.14;
    const radiusFactor = 0.55 + ((i * 37) % 100) / 145;
    const xEnd = Math.cos(angle) * spreadX * radiusFactor;
    const yPeak = -Math.abs(Math.sin(angle) * heightY * radiusFactor) - 36 - (i % 4) * 14;
    const yEnd = yPeak + 95 + (i % 5) * 26;
    const rotate = (i % 2 === 0 ? 1 : -1) * (160 + (i * 47) % 240);
    const scale = 0.78 + ((i * 19) % 45) / 100;
    const delay = (i % 6) * 0.032;
    const duration = 1.15 + ((i * 23) % 45) / 100;
    const color = BRAND_COLORS[i % BRAND_COLORS.length];
    const shape = shapes[i % shapes.length];
    return { id: i, xEnd, yPeak, yEnd, rotate, scale, delay, duration, color, shape };
  });
}

const ConfettiPieceVisual: React.FC<{ shape: ConfettiShape; color: string }> = ({ shape, color }) => {
  if (shape === 'star') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 0.8L9.95 5.45L15 5.95L11.2 9.25L12.35 14.2L8 11.6L3.65 14.2L4.8 9.25L1 5.95L6.05 5.45L8 0.8Z"
          fill={color}
        />
      </svg>
    );
  }
  if (shape === 'diamond') {
    return (
      <span
        className="block w-2.5 h-2.5 rotate-45 rounded-[2px]"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (shape === 'dot') {
    return (
      <span
        className="block w-2.5 h-2.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    );
  }
  return (
    <span
      className="block w-3.5 h-1.5 rounded-full"
      style={{ backgroundColor: color }}
    />
  );
};

export const BodiCelebrationOverlay: React.FC = () => {
  const { bodiCelebration, dismissBodiCelebration } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const stepConfetti = useMemo(() => buildConfettiParticles(16, 105, 80), []);
  const slotConfetti = useMemo(() => buildConfettiParticles(24, 150, 115), []);
  const grandConfetti = useMemo(() => buildConfettiParticles(38, 260, 195), []);

  if (!bodiCelebration) return null;

  const isGrand = bodiCelebration.mode === 'all_done';
  const isSlot = bodiCelebration.mode === 'slot';

  return (
    <AnimatePresence mode="wait">
      {isGrand ? (
        /* GRAND FULL-ROUTINE COMPLETION STAGE (Lottie-style Bodi dance + multi-shape brand confetti shower) */
        <motion.div
          key={`grand-${bodiCelebration.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={dismissBodiCelebration}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/25 backdrop-blur-[2px]"
        >
          {/* Confetti fountain radiating behind the stage */}
          {!prefersReducedMotion && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
              aria-hidden="true"
            >
              {grandConfetti.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ opacity: 0, x: 0, y: 12, scale: 0.25, rotate: 0 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    x: [0, p.xEnd * 0.7, p.xEnd],
                    y: [12, p.yPeak, p.yEnd],
                    scale: [0.3, p.scale * 1.15, p.scale * 0.85],
                    rotate: [0, p.rotate * 0.6, p.rotate]
                  }}
                  transition={{
                    duration: p.duration + 0.5,
                    delay: p.delay,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  className="absolute"
                >
                  <ConfettiPieceVisual shape={p.shape} color={p.color} />
                </motion.span>
              ))}
            </div>
          )}

          {/* Celebratory Bodi card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl bg-white border border-[#359F91]/30 shadow-[0_24px_60px_-15px_rgba(118,98,140,0.38)] overflow-hidden text-center"
          >
            <div className="h-1.5 w-full bw-brand-stripe" aria-hidden="true" />

            <button
              type="button"
              onClick={dismissBodiCelebration}
              aria-label="Close celebration"
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#F8F7FA] hover:bg-[#F4F1F8] text-[#5C5C66] hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="px-6 pt-7 pb-6 bg-gradient-to-b from-[#EDF7F5]/75 via-[#F4F1F8]/35 to-white flex flex-col items-center">
              {/* Pulsing Lottie-style celebration rings behind Bodi */}
              <div className="relative flex items-center justify-center mb-3">
                {!prefersReducedMotion && (
                  <>
                    <motion.span
                      initial={{ scale: 0.6, opacity: 0.7 }}
                      animate={{ scale: 1.55, opacity: 0 }}
                      transition={{ duration: 1.25, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute w-32 h-32 rounded-full border-2 border-[#359F91]/45"
                      aria-hidden="true"
                    />
                    <motion.span
                      initial={{ scale: 0.6, opacity: 0.65 }}
                      animate={{ scale: 1.4, opacity: 0 }}
                      transition={{ duration: 1.25, delay: 0.35, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute w-32 h-32 rounded-full border-2 border-[#F39A2F]/45"
                      aria-hidden="true"
                    />
                  </>
                )}

                <div className="relative z-10 rounded-full bg-white/90 p-2 shadow-sm border border-[#359F91]/20">
                  <BodiMascot
                    expression={bodiCelebration.expression}
                    size="lg"
                    motionPreset="dance"
                    celebrationKey={bodiCelebration.id}
                    showMiniConfetti
                  />
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-mono-editorial font-semibold text-[#359F91] mb-1">
                <Sparkles className="w-3.5 h-3.5 text-[#F39A2F]" />
                {bodiCelebration.completedCount}/{bodiCelebration.totalCount} completed today
              </div>

              <h3 className="text-xl font-bold text-[#76628C] tracking-tight">
                {bodiCelebration.headline}
              </h3>

              <p className="mt-1.5 text-sm text-[#5C5C66] leading-relaxed">
                “{bodiCelebration.message}”
              </p>

              <button
                type="button"
                onClick={dismissBodiCelebration}
                className="mt-5 h-10 px-6 rounded-xl bg-[#359F91] hover:bg-[#2B8579] active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
              >
                Yay, thanks Bodi!
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        /* NON-BLOCKING FLOATING BODI POP-UP CHEER FOR SINGLE STEP & SLOT COMPLETION */
        <div
          key={`mini-${bodiCelebration.id}`}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 lg:bottom-7 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-7 z-50 w-[calc(100%-2rem)] max-w-[330px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.86 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className={`pointer-events-auto relative rounded-2xl bg-white border shadow-[0_16px_40px_-14px_rgba(118,98,140,0.34)] px-3.5 py-3 flex items-center gap-3 overflow-visible ${
              isSlot ? 'border-[#F39A2F]/45' : 'border-[#359F91]/35'
            }`}
          >
            {/* Bursting confetti around Bodi's head */}
            {!prefersReducedMotion && (
              <div
                className="pointer-events-none absolute left-9 top-1/2 -translate-y-1/2 flex items-center justify-center overflow-visible"
                aria-hidden="true"
              >
                {(isSlot ? slotConfetti : stepConfetti).map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.2, rotate: 0 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      x: p.xEnd,
                      y: [0, p.yPeak, p.yPeak + 38],
                      scale: [0.3, p.scale, p.scale * 0.65],
                      rotate: p.rotate
                    }}
                    transition={{
                      duration: p.duration,
                      delay: p.delay,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    className="absolute"
                  >
                    <ConfettiPieceVisual shape={p.shape} color={p.color} />
                  </motion.span>
                ))}
              </div>
            )}

            {/* Bouncing Bodi avatar */}
            <div
              className={`relative rounded-xl p-1 shrink-0 border ${
                isSlot
                  ? 'bg-gradient-to-br from-[#FEF6EB] to-[#EDF7F5] border-[#F39A2F]/30'
                  : 'bg-gradient-to-br from-[#EDF7F5] to-[#F4F1F8] border-[#359F91]/25'
              }`}
            >
              <BodiMascot
                expression={bodiCelebration.expression}
                size="sm"
                motionPreset={isSlot ? 'dance' : 'jump'}
                celebrationKey={bodiCelebration.id}
              />
            </div>

            {/* Copy */}
            <div className="flex-1 min-w-0 pr-5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono-editorial font-semibold">
                <CheckCircle2
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: isSlot ? '#F39A2F' : '#359F91' }}
                />
                <span
                  className="truncate"
                  style={{ color: isSlot ? '#C97614' : '#257B6F' }}
                >
                  {bodiCelebration.headline}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#111111] leading-snug mt-0.5 line-clamp-2">
                {bodiCelebration.message}
              </p>
              <p className="text-[11px] font-mono-editorial text-[#5C5C66] tabular-nums mt-0.5">
                {bodiCelebration.completedCount}/{bodiCelebration.totalCount} steps done
              </p>
            </div>

            <button
              type="button"
              onClick={dismissBodiCelebration}
              aria-label="Dismiss Bodi celebration"
              className="absolute top-2 right-2 p-1 text-[#5C5C66] hover:text-[#111111] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
