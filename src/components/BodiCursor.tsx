import React, { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'interactive' | 'clicking' | 'text';

const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], [role="checkbox"], [role="tab"], [role="switch"], select, label[for], summary';
const TEXT_SELECTOR = 'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, [contenteditable="true"]';

export const BodiCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const dotRef = useRef<HTMLDivElement | null>(null);
  const bodiRef = useRef<HTMLDivElement | null>(null);

  const pointerPos = useRef({ x: -100, y: -100 });
  const bodiPos = useRef({ x: -100, y: -100 });
  const isClickingRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updateEnabled = () => setEnabled(finePointer.matches);
    updateEnabled();
    finePointer.addEventListener('change', updateEnabled);
    return () => finePointer.removeEventListener('change', updateEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('bodi-cursor-enabled');
      return;
    }

    document.documentElement.classList.add('bodi-cursor-enabled');

    const resolveHoverMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest(TEXT_SELECTOR)) return 'text';
      if (target.closest(INTERACTIVE_SELECTOR)) return 'interactive';
      return 'default';
    };

    const handleMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      if (pointerPos.current.x < 0) {
        bodiPos.current = { x: clientX, y: clientY };
      }
      pointerPos.current = { x: clientX, y: clientY };

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
      }

      setVisible(true);
      if (!isClickingRef.current) {
        setMode(resolveHoverMode(e.target));
      }
    };

    const handleDown = (e: MouseEvent) => {
      isClickingRef.current = true;
      setMode('clicking');
      pointerPos.current = { x: e.clientX, y: e.clientY };
    };

    const handleUp = (e: MouseEvent) => {
      isClickingRef.current = false;
      setMode(resolveHoverMode(e.target));
    };

    const handleLeave = () => {
      setVisible(false);
    };

    const handleEnter = () => {
      setVisible(true);
    };

    const animate = () => {
      // Smooth spring-like follow for Bodi right beside the exact click tip
      bodiPos.current.x += (pointerPos.current.x - bodiPos.current.x) * 0.28;
      bodiPos.current.y += (pointerPos.current.y - bodiPos.current.y) * 0.28;

      if (bodiRef.current) {
        bodiRef.current.style.transform = `translate3d(${bodiPos.current.x}px, ${bodiPos.current.y}px, 0)`;
      }
      rafRef.current = window.requestAnimationFrame(animate);
    };

    rafRef.current = window.requestAnimationFrame(animate);
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      document.documentElement.classList.remove('bodi-cursor-enabled');
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const spriteSrc =
    mode === 'clicking'
      ? '/assets/bodi/celebrating.png'
      : mode === 'interactive'
      ? '/assets/bodi/excited.png'
      : '/assets/bodi/happy.png';

  const bodiScaleClass =
    mode === 'clicking'
      ? 'scale-90 -rotate-6'
      : mode === 'interactive'
      ? 'scale-115 rotate-6'
      : 'scale-100 rotate-0';

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* Crisp pinpoint click hotspot dot (hidden over text inputs so native I-beam stays clean) */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        {mode !== 'text' && (
          <span
            className={`block -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 ${
              mode === 'clicking'
                ? 'w-3 h-3 bg-[#359F91] ring-4 ring-[#359F91]/25'
                : mode === 'interactive'
                ? 'w-2.5 h-2.5 bg-[#76628C] ring-4 ring-[#76628C]/20'
                : 'w-2 h-2 bg-[#76628C] ring-2 ring-white shadow-xs'
            }`}
          />
        )}
      </div>

      {/* Bodi mascot companion following smoothly beside the exact pointer tip */}
      <div
        ref={bodiRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div
          className={`translate-x-2.5 translate-y-2.5 w-8 h-8 transition-transform duration-150 ease-out ${bodiScaleClass}`}
        >
          <img
            src={spriteSrc}
            alt=""
            draggable={false}
            className="w-full h-full object-contain drop-shadow-[0_3px_6px_rgba(53,159,145,0.28)]"
          />
        </div>
      </div>
    </div>
  );
};
