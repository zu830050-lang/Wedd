import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function GoldFiligreeDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-6 ${className}`} aria-hidden="true">
      <div className="h-[1px] w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#D6B36A]" />
      <svg
        width="36"
        height="20"
        viewBox="0 0 36 20"
        fill="none"
        className="text-[#B89652] shrink-0"
      >
        <path
          d="M18 2C20.5 6.5 24 8.5 29 10C24 11.5 20.5 13.5 18 18C15.5 13.5 12 11.5 7 10C12 8.5 15.5 6.5 18 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#D6B36A"
          fillOpacity="0.22"
        />
        <circle cx="18" cy="10" r="2" fill="currentColor" />
        <circle cx="3" cy="10" r="1.2" fill="currentColor" opacity="0.65" />
        <circle cx="33" cy="10" r="1.2" fill="currentColor" opacity="0.65" />
      </svg>
      <div className="h-[1px] w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#D6B36A]" />
    </div>
  );
}

export function MughalCornerAccent({
  position,
  tone = 'gold',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  tone?: 'gold' | 'emerald';
}) {
  const rotation =
    position === 'tl'
      ? 'rotate-0'
      : position === 'tr'
        ? 'rotate-90'
        : position === 'br'
          ? 'rotate-180'
          : '-rotate-90';
  const placement =
    position === 'tl'
      ? 'top-2 left-2 sm:top-3 sm:left-3'
      : position === 'tr'
        ? 'top-2 right-2 sm:top-3 sm:right-3'
        : position === 'br'
          ? 'bottom-2 right-2 sm:bottom-3 sm:right-3'
          : 'bottom-2 left-2 sm:bottom-3 sm:left-3';
  const strokeColor = tone === 'emerald' ? '#234A38' : '#B89652';

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute w-7 h-7 sm:w-11 sm:h-11 ${placement} ${rotation} opacity-75`}
    >
      <path d="M2 2H26C16 2 10 8 10 18V26" stroke={strokeColor} strokeWidth="1.15" />
      <path d="M2 2V26" stroke={strokeColor} strokeWidth="1.15" />
      <path
        d="M6 6C12 6 16 10 16 16C10 16 6 12 6 6Z"
        stroke={strokeColor}
        strokeWidth="1"
        fill={strokeColor}
        fillOpacity="0.14"
      />
      <circle cx="29" cy="4" r="1.4" fill={strokeColor} />
      <circle cx="4" cy="29" r="1.4" fill={strokeColor} />
    </svg>
  );
}

export function MughalLanternOrnament({ className = '' }: { className?: string }) {
  return (
    <svg
      width="40"
      height="68"
      viewBox="0 0 40 68"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <line x1="20" y1="0" x2="20" y2="14" stroke="#B89652" strokeWidth="1.2" />
      <path
        d="M14 14H26L29 21H11L14 14Z"
        stroke="#B89652"
        strokeWidth="1.2"
        fill="#D6B36A"
        fillOpacity="0.2"
      />
      <path
        d="M11 21H29L32 34L27 52H13L8 34L11 21Z"
        stroke="#B89652"
        strokeWidth="1.3"
        fill="#FFF9F0"
        fillOpacity="0.85"
      />
      <path
        d="M20 25C22.5 29 24.5 33 24.5 37C24.5 40 22.5 42.5 20 42.5C17.5 42.5 15.5 40 15.5 37C15.5 33 17.5 29 20 25Z"
        fill="#D6B36A"
        fillOpacity="0.55"
      />
      <path d="M13 52H27L20 62L13 52Z" stroke="#B89652" strokeWidth="1.2" fill="#D6B36A" fillOpacity="0.25" />
      <circle cx="20" cy="65" r="1.5" fill="#B89652" />
    </svg>
  );
}

const PETALS = [
  { id: 1, left: '8%', delay: 0, duration: 13, size: 11, drift: 26 },
  { id: 2, left: '22%', delay: 2.5, duration: 16, size: 9, drift: -20 },
  { id: 3, left: '38%', delay: 5, duration: 14, size: 12, drift: 22 },
  { id: 4, left: '54%', delay: 1.2, duration: 15, size: 10, drift: -28 },
  { id: 5, left: '72%', delay: 4, duration: 12, size: 11, drift: 18 },
  { id: 6, left: '89%', delay: 6.2, duration: 16, size: 9, drift: -16 },
];

const PARTICLES = [
  { id: 'p1', left: '14%', top: '20%', delay: 0.4, duration: 5.5 },
  { id: 'p2', left: '82%', top: '18%', delay: 1.8, duration: 6.2 },
  { id: 'p3', left: '28%', top: '65%', delay: 0.9, duration: 5.8 },
  { id: 'p4', left: '74%', top: '72%', delay: 2.4, duration: 6.5 },
  { id: 'p5', left: '48%', top: '34%', delay: 1.1, duration: 5.0 },
  { id: 'p6', left: '62%', top: '52%', delay: 2.8, duration: 6.0 },
];

export function FloatingAmbience({ subtle = false }: { subtle?: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-10" aria-hidden="true">
      {PETALS.slice(0, subtle ? 4 : 6).map((petal) => (
        <motion.div
          key={petal.id}
          initial={{ y: -30, x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: ['0vh', '105vh'],
            x: [0, petal.drift, -petal.drift * 0.5, petal.drift * 0.4],
            opacity: [0, 0.45, 0.4, 0],
            rotate: [0, 140, 280],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ left: petal.left }}
          className="absolute top-0"
        >
          <svg width={petal.size} height={petal.size * 1.35} viewBox="0 0 12 16" fill="none">
            <path
              d="M6 0C9.5 4 11.5 8 10 12.5C8.8 15.2 3.2 15.2 2 12.5C0.5 8 2.5 4 6 0Z"
              fill="#D6B36A"
              fillOpacity={subtle ? 0.28 : 0.42}
            />
          </svg>
        </motion.div>
      ))}

      {PARTICLES.map((particle) => (
        <motion.div
          key={particle.id}
          initial={{ opacity: 0.15, scale: 0.8 }}
          animate={{
            opacity: [0.15, 0.65, 0.15],
            scale: [0.85, 1.25, 0.85],
            y: [0, -14, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ left: particle.left, top: particle.top }}
          className="absolute h-1.5 w-1.5 rounded-full bg-[#D6B36A]"
        />
      ))}
    </div>
  );
}

export function DesktopGoldenCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [pos, setPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: -100,
    y: -100,
    visible: false,
  });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const handleMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY, visible: true });
    };
    const handleLeave = () => setPos((prev) => ({ ...prev, visible: false }));

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion || !pos.visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 h-6 w-6 rounded-full border border-[#D6B36A]/45 bg-[#D6B36A]/10 transition-transform duration-150 ease-out hidden lg:block"
      style={{
        transform: `translate3d(${pos.x - 12}px, ${pos.y - 12}px, 0)`,
      }}
    />
  );
}
