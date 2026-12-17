import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function MughalArchFrame({
  variant,
  children,
  className = '',
}: {
  variant: 'emerald' | 'ivory' | 'burgundy';
  children: ReactNode;
  className?: string;
}) {
  const palette =
    variant === 'emerald'
      ? {
          surface: 'emerald-velvet-luxury',
          outerBorder: '#E5C168',
          innerBorder: '#C49A45',
          watermarkStroke: '#E5C168',
        }
      : variant === 'ivory'
        ? {
            surface: 'parchment-luxury',
            outerBorder: '#C8A252',
            innerBorder: '#D6B36A',
            watermarkStroke: '#B68F40',
          }
        : {
            surface: 'burgundy-velvet-luxury',
            outerBorder: '#E5C168',
            innerBorder: '#C49A45',
            watermarkStroke: '#E5C168',
          };

  return (
    <div className={`relative mx-auto w-full ${className}`}>
      {/* Scalloped Mughal Crown Dome Top with Triple Gold Filigree */}
      <div className="relative w-full -mb-[1px] z-10 pointer-events-none" aria-hidden="true">
        <svg viewBox="0 0 600 144" preserveAspectRatio="none" className="w-full h-16 sm:h-28 md:h-36 block">
          <defs>
            <linearGradient id={`archGrad-${variant}`} x1="0" y1="0" x2="0" y2="1">
              {variant === 'emerald' ? (
                <>
                  <stop offset="0%" stopColor="#1D6446" />
                  <stop offset="100%" stopColor="#12422E" />
                </>
              ) : variant === 'ivory' ? (
                <>
                  <stop offset="0%" stopColor="#FFFDF8" />
                  <stop offset="100%" stopColor="#FAF0DC" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#651025" />
                  <stop offset="100%" stopColor="#480A18" />
                </>
              )}
            </linearGradient>
          </defs>

          {/* Outer Cusped Mughal Arch Silhouette */}
          <path
            d="M 16 144 L 16 124 Q 48 116 66 92 Q 94 96 116 72 Q 150 76 182 54 Q 222 56 258 32 Q 286 30 300 10 Q 314 30 342 32 Q 378 56 418 54 Q 450 76 484 72 Q 506 96 534 92 Q 552 116 584 124 L 584 144 Z"
            fill={`url(#archGrad-${variant})`}
            stroke={palette.outerBorder}
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* Second Ornate Gold Contour */}
          <path
            d="M 27 144 L 27 130 Q 56 122 73 100 Q 99 104 121 82 Q 154 84 186 64 Q 224 64 260 42 Q 286 40 300 22 Q 314 40 340 42 Q 376 64 414 64 Q 446 84 479 82 Q 501 104 527 100 Q 544 122 573 130 L 573 144"
            fill="none"
            stroke={palette.innerBorder}
            strokeWidth="1.6"
            strokeOpacity="0.9"
          />

          {/* Third Inner Delicate Dotted Filigree Line */}
          <path
            d="M 37 144 L 37 134 Q 64 126 80 107 Q 104 110 125 90 Q 157 91 189 72 Q 226 72 262 51 Q 287 49 300 33 Q 313 49 338 51 Q 374 72 411 72 Q 443 91 475 90 Q 496 110 520 107 Q 536 126 563 134 L 563 144"
            fill="none"
            stroke={palette.innerBorder}
            strokeWidth="1"
            strokeDasharray="3 4"
            strokeOpacity="0.7"
          />

          {/* Center Lotus Crown Crest */}
          <path
            d="M300 48 C306 56 314 60 324 62 C314 64 306 68 300 76 C294 68 286 64 276 62 C286 60 294 56 300 48 Z"
            fill={palette.outerBorder}
            fillOpacity="0.35"
            stroke={palette.outerBorder}
            strokeWidth="1.1"
          />
          <circle cx="300" cy="10" r="4.5" fill="#F6DF9F" stroke={palette.outerBorder} strokeWidth="1" />
          <circle cx="300" cy="62" r="2.5" fill={palette.outerBorder} />
        </svg>
      </div>

      {/* Arch Body Frame */}
      <div
        className={`relative mx-[2.66%] ${palette.surface} border-x-[3.5px] border-b-[3.5px] border-[#D6B36A] rounded-b-2xl px-4 sm:px-10 md:px-14 pb-8 sm:pb-14 pt-2 overflow-hidden`}
      >
        {/* Subtle Architectural Jaali Medallion Watermark inside Card */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 sm:w-96 sm:h-96 opacity-[0.06]"
        >
          <circle cx="120" cy="120" r="106" fill="none" stroke={palette.watermarkStroke} strokeWidth="1.2" />
          <circle cx="120" cy="120" r="82" fill="none" stroke={palette.watermarkStroke} strokeWidth="1" strokeDasharray="4 4" />
          <polygon
            points="120,24 146,94 216,120 146,146 120,216 94,146 24,120 94,94"
            fill="none"
            stroke={palette.watermarkStroke}
            strokeWidth="1.2"
          />
          <polygon
            points="120,44 138,102 196,120 138,138 120,196 102,138 44,120 102,102"
            fill="none"
            stroke={palette.watermarkStroke}
            strokeWidth="1"
          />
        </svg>

        {/* Inner Double Hairline Gold Border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 bottom-3 border-x border-b border-[#D6B36A]/65 rounded-b-xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4.5 top-0 bottom-4.5 border-x border-b border-[#D6B36A]/25 rounded-b-lg"
        />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

export function FestiveCanopyLights() {
  const prefersReducedMotion = useReducedMotion();
  const bulbs = Array.from({ length: 17 }, (_, i) => i);
  const tasselColors = ['#D6B36A', '#C83E4D', '#2D7D59', '#E69F24', '#3D5A99'];

  return (
    <div className="pointer-events-none absolute top-0 inset-x-0 z-20 overflow-hidden" aria-hidden="true">
      {/* Festive Multi-Colored Gota Tassel Fringe */}
      <div className="flex items-start justify-between gap-0.5 sm:gap-1 px-1 opacity-90">
        {Array.from({ length: 28 }, (_, idx) => (
          <div
            key={idx}
            className="flex-1 max-w-[14px] h-5 sm:h-7 rounded-b-full"
            style={{
              background: `linear-gradient(to bottom, ${tasselColors[idx % tasselColors.length]}, #F5D78E)`,
              opacity: idx % 2 === 0 ? 0.92 : 0.72,
            }}
          />
        ))}
      </div>

      {/* Warm Glowing String Lights */}
      <svg viewBox="0 0 1200 48" preserveAspectRatio="none" className="w-full h-10 -mt-3">
        <path
          d="M0,4 Q150,36 300,10 Q450,36 600,10 Q750,36 900,10 Q1050,36 1200,4"
          fill="none"
          stroke="#B68F40"
          strokeWidth="1.5"
        />
        {bulbs.map((i) => {
          const x = (i + 0.5) * (1200 / bulbs.length);
          const y = 14 + Math.sin(i * 1.15) * 10;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="9" fill="#FFCF66" fillOpacity="0.22" />
              <motion.circle
                cx={x}
                cy={y}
                r="4"
                fill="#FFE599"
                animate={prefersReducedMotion ? undefined : { opacity: [0.65, 1, 0.65] }}
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 2.2 + (i % 3) * 0.5, repeat: Infinity, delay: i * 0.12 }
                }
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function MarigoldGarlandString({
  className = '',
  length = 7,
}: {
  className?: string;
  length?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const blossoms = Array.from({ length }, (_, idx) => idx);

  return (
    <motion.div
      aria-hidden="true"
      animate={prefersReducedMotion ? undefined : { rotate: [-1.2, 1.2, -1.2] }}
      transition={prefersReducedMotion ? undefined : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: 'top center' }}
      className={`pointer-events-none flex flex-col items-center ${className}`}
    >
      <div className="w-[1.5px] h-5 bg-[#B68F40]/70" />
      {blossoms.map((idx) => (
        <div key={idx} className="flex flex-col items-center -my-0.5">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="12"
              r="9.5"
              fill={idx % 2 === 0 ? '#E8831A' : '#F4AF2A'}
              stroke="#B8530E"
              strokeWidth="0.8"
            />
            <circle cx="12" cy="12" r="5.5" fill={idx % 2 === 0 ? '#F9BD38' : '#E8831A'} />
            <circle cx="12" cy="12" r="2.2" fill="#FFF3C4" />
          </svg>
          {idx < length - 1 && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="-my-1">
              <circle cx="5" cy="5" r="3" fill="#FFF9F0" />
              <circle cx="5" cy="5" r="1.2" fill="#6B8E4E" />
            </svg>
          )}
        </div>
      ))}
      {/* Brass bell tassel at bottom */}
      <svg width="18" height="22" viewBox="0 0 18 22" fill="none" className="mt-0.5">
        <path d="M9 1L14 13H4L9 1Z" fill="#D6B36A" stroke="#9B752B" strokeWidth="0.9" />
        <circle cx="9" cy="16" r="2.2" fill="#C83E4D" />
      </svg>
    </motion.div>
  );
}

export function FestivePleatedFan({
  color,
  accent,
  size = 76,
  className = '',
}: {
  color: string;
  accent: string;
  size?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const spokes = Array.from({ length: 18 }, (_, i) => i * 20);

  return (
    <motion.div
      aria-hidden="true"
      animate={prefersReducedMotion ? undefined : { rotate: 360 }}
      transition={prefersReducedMotion ? undefined : { duration: 48, repeat: Infinity, ease: 'linear' }}
      style={{ width: size, height: size }}
      className={`pointer-events-none ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
        <circle cx="50" cy="50" r="46" fill={color} stroke="#D6B36A" strokeWidth="2" />
        {spokes.map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="50"
            x2={50 + 45 * Math.cos((deg * Math.PI) / 180)}
            y2={50 + 45 * Math.sin((deg * Math.PI) / 180)}
            stroke={accent}
            strokeWidth="1.3"
            strokeOpacity="0.65"
          />
        ))}
        <circle cx="50" cy="50" r="28" fill="none" stroke="#FFF9F0" strokeOpacity="0.4" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="10" fill="#D6B36A" stroke="#FFF9F0" strokeWidth="1.5" />
      </svg>
    </motion.div>
  );
}

export function CrystalChandelier({ className = '' }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      animate={prefersReducedMotion ? undefined : { rotate: [-0.8, 0.8, -0.8] }}
      transition={prefersReducedMotion ? undefined : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: 'top center' }}
      className={`pointer-events-none ${className}`}
    >
      <svg width="110" height="120" viewBox="0 0 110 120" fill="none">
        <circle cx="55" cy="58" r="44" fill="#F8D27A" fillOpacity="0.14" />
        <line x1="55" y1="0" x2="55" y2="26" stroke="#D6B36A" strokeWidth="1.8" />
        <path d="M36 26H74L84 42H26L36 26Z" stroke="#D6B36A" strokeWidth="1.4" fill="#F6DF9F" fillOpacity="0.24" />
        <path d="M20 42H90L76 66H34L20 42Z" stroke="#D6B36A" strokeWidth="1.4" fill="#FFF9F0" fillOpacity="0.18" />
        <path d="M34 66H76L55 96L34 66Z" stroke="#D6B36A" strokeWidth="1.3" fill="#F6DF9F" fillOpacity="0.2" />
        {/* Warm Candle Bulbs */}
        {[28, 42, 55, 68, 82].map((cx, i) => (
          <g key={cx}>
            <circle cx={cx} cy={i % 2 === 0 ? 38 : 34} r="5" fill="#FFE69D" fillOpacity="0.45" />
            <circle cx={cx} cy={i % 2 === 0 ? 38 : 34} r="2.2" fill="#FFF8DC" />
          </g>
        ))}
        {[38, 49, 61, 72].map((cx) => (
          <line key={cx} x1={cx} y1="66" x2={cx} y2="79" stroke="#F6DF9F" strokeWidth="1.2" />
        ))}
        <circle cx="55" cy="100" r="3" fill="#D6B36A" />
      </svg>
    </motion.div>
  );
}

export function MughalBrassLantern({ className = '' }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      animate={prefersReducedMotion ? undefined : { y: [0, -3, 0] }}
      transition={prefersReducedMotion ? undefined : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      className={`pointer-events-none ${className}`}
    >
      <svg width="56" height="96" viewBox="0 0 56 96" fill="none">
        <circle cx="28" cy="52" r="24" fill="#FFCA63" fillOpacity="0.22" />
        <line x1="28" y1="0" x2="28" y2="18" stroke="#D6B36A" strokeWidth="1.4" />
        <path d="M20 18H36L41 28H15L20 18Z" stroke="#D6B36A" strokeWidth="1.4" fill="#B68F40" fillOpacity="0.4" />
        <path
          d="M15 28H41L46 46L39 74H17L10 46L15 28Z"
          stroke="#D6B36A"
          strokeWidth="1.6"
          fill="#2D0710"
          fillOpacity="0.72"
        />
        <path
          d="M28 35C32 41 35 47 35 53C35 57.5 32 61 28 61C24 61 21 57.5 21 53C21 47 24 41 28 35Z"
          fill="#FFD97D"
          fillOpacity="0.88"
        />
        <circle cx="28" cy="52" r="3" fill="#FFFDF4" />
        <path d="M17 74H39L28 88L17 74Z" stroke="#D6B36A" strokeWidth="1.4" fill="#B68F40" fillOpacity="0.45" />
        <circle cx="28" cy="91" r="2.2" fill="#D6B36A" />
      </svg>
    </motion.div>
  );
}

export function RubyRoseCluster({
  flip = false,
  className = '',
}: {
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      width="170"
      height="130"
      viewBox="0 0 170 130"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none ${flip ? '-scale-x-100' : ''} ${className}`}
    >
      {/* Champagne-gold leaves */}
      <path d="M18 96C36 74 64 68 88 78C64 94 38 102 18 96Z" fill="#B68F40" fillOpacity="0.45" stroke="#D6B36A" />
      <path d="M72 34C96 22 126 32 140 54C112 58 88 52 72 34Z" fill="#234A38" fillOpacity="0.55" stroke="#D6B36A" strokeWidth="0.9" />
      <path d="M40 118C68 104 102 104 128 116C98 126 64 126 40 118Z" fill="#B68F40" fillOpacity="0.38" stroke="#D6B36A" />

      {/* Main Ruby Rose */}
      <g transform="translate(56 64)">
        <circle cx="0" cy="0" r="28" fill="#6E0E21" />
        <path d="M-22,-8 C-14,-28 16,-28 24,-6 C26,12 12,24 -4,24 C-22,22 -28,6 -22,-8 Z" fill="#94162E" />
        <path d="M-14,-6 C-8,-18 12,-18 16,-4 C18,8 6,16 -4,14 C-14,12 -18,2 -14,-6 Z" fill="#B5213C" />
        <path d="M-6,-2 C-2,-10 8,-8 8,0 C8,6 0,8 -4,6 C-8,4 -8,0 -6,-2 Z" fill="#D94B64" />
      </g>

      {/* Secondary Rose */}
      <g transform="translate(108 82)">
        <circle cx="0" cy="0" r="20" fill="#5A0B1B" />
        <path d="M-15,-5 C-8,-20 12,-18 16,-2 C16,10 6,18 -4,16 C-14,14 -18,4 -15,-5 Z" fill="#8C152B" />
        <path d="M-7,-2 C-2,-10 8,-8 9,0 C8,6 0,9 -5,6 Z" fill="#C42B47" />
      </g>

      {/* Ivory Blossom Bud */}
      <g transform="translate(112 36)">
        <circle cx="0" cy="0" r="12" fill="#E9D6B5" />
        <circle cx="0" cy="0" r="6.5" fill="#FFF7E8" />
        <circle cx="0" cy="0" r="2.2" fill="#D6B36A" />
      </g>
    </svg>
  );
}

export function MehndiCelebrationIllustration({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full max-w-2xl mx-auto select-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 640 240" className="w-full h-auto drop-shadow-[0_14px_28px_rgba(0,0,0,0.35)]">
        <defs>
          <linearGradient id="carpetGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C1D24" />
            <stop offset="50%" stopColor="#9C262F" />
            <stop offset="100%" stopColor="#7C1D24" />
          </linearGradient>
          <linearGradient id="dholGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E69F24" />
            <stop offset="50%" stopColor="#B85D14" />
            <stop offset="100%" stopColor="#733409" />
          </linearGradient>
        </defs>

        {/* Festive Embroidered Floor Masnad & Cushions */}
        <ellipse cx="320" cy="212" rx="285" ry="24" fill="url(#carpetGrad)" stroke="#D6B36A" strokeWidth="2" />
        <ellipse cx="320" cy="212" rx="260" ry="17" fill="none" stroke="#F4CF78" strokeOpacity="0.45" strokeDasharray="6 4" />

        {/* Bolster Cushions (Gao Takia) */}
        <rect x="76" y="164" width="64" height="26" rx="13" fill="#18543B" stroke="#D6B36A" strokeWidth="1.5" />
        <rect x="498" y="164" width="64" height="26" rx="13" fill="#18543B" stroke="#D6B36A" strokeWidth="1.5" />

        {/* Seated Woman 1 (Far Left — Blush & Gold Gharara) */}
        <g transform="translate(128, 72)">
          {/* Dupatta drape */}
          <path d="M18 28 Q-8 55 4 108 L44 108 Q48 64 36 28 Z" fill="#E89CA8" stroke="#D6B36A" strokeWidth="1.2" />
          {/* Kurta & Gharara */}
          <path d="M16 34 L42 34 L54 114 L4 114 Z" fill="#F2B84B" stroke="#B68F40" strokeWidth="1.2" />
          <path d="M6 114 L54 114" stroke="#D6B36A" strokeWidth="3" />
          {/* Head & Hair */}
          <circle cx="29" cy="20" r="11" fill="#E5B28A" />
          <path d="M18 20 Q20 6 32 7 Q42 8 41 26 Q34 18 28 14 Q21 16 18 20 Z" fill="#2A1B14" />
          {/* Raised clapping hands */}
          <path d="M40 44 Q58 34 62 24" stroke="#E5B28A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <circle cx="62" cy="23" r="3" fill="#D6B36A" />
        </g>

        {/* Seated Woman 2 (Left Center — Emerald Green Lehnga) */}
        <g transform="translate(198, 92)">
          <path d="M14 26 L46 26 L68 106 L-6 106 Z" fill="#14583D" stroke="#D6B36A" strokeWidth="1.4" />
          <path d="M-2 100 L64 100" stroke="#F4CF78" strokeWidth="3" />
          {/* Sheer embroidered dupatta */}
          <path d="M8 22 Q-10 48 -4 96 L18 96 Q20 50 18 24 Z" fill="#217855" fillOpacity="0.85" stroke="#D6B36A" />
          <circle cx="30" cy="14" r="10.5" fill="#E8B994" />
          <path d="M19 14 Q22 1 34 2 Q43 4 42 22 Q34 13 28 10 Z" fill="#231712" />
          {/* Hand playing dholki */}
          <path d="M44 42 Q66 56 76 62" stroke="#E8B994" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Center Bride / Celebrate Figure (Saffron Marigold & Gold Bridal Dupatta) */}
        <g transform="translate(284, 54)">
          {/* Flowing Bridal Chadar */}
          <path d="M8 22 Q-16 64 -20 132 L86 132 Q82 64 58 22 Z" fill="#E59824" stroke="#F9DF8B" strokeWidth="1.8" />
          <path d="M16 32 L50 32 L64 130 L2 130 Z" fill="#F2B830" stroke="#D6B36A" strokeWidth="1.4" />
          <path d="M4 124 L62 124" stroke="#8C152B" strokeWidth="4" />
          {/* Head + Maang Tikka */}
          <circle cx="33" cy="18" r="11" fill="#ECC09C" />
          <path d="M22 18 Q24 5 33 5 Q42 5 44 18 Q39 10 33 10 Q27 10 22 18 Z" fill="#231712" />
          <circle cx="33" cy="12" r="2.2" fill="#FFF3C4" stroke="#B8530E" strokeWidth="0.8" />
          {/* Brass Mehndi Thali held in lap */}
          <ellipse cx="33" cy="90" rx="22" ry="7" fill="#D6B36A" stroke="#8F6B24" strokeWidth="1.2" />
          <circle cx="27" cy="88" r="4" fill="#234A38" />
          <circle cx="39" cy="88" r="4" fill="#E8831A" />
        </g>

        {/* Seated Woman 4 (Right Center — Deep Crimson & Orange Lehnga) */}
        <g transform="translate(382, 86)">
          <path d="M16 26 L48 26 L72 112 L-6 112 Z" fill="#D95D24" stroke="#F4CF78" strokeWidth="1.4" />
          <path d="M36 20 Q58 52 68 106 L44 106 Q42 58 32 24 Z" fill="#9E1B32" stroke="#D6B36A" strokeWidth="1.2" />
          <circle cx="30" cy="14" r="10.5" fill="#E5B28A" />
          <path d="M19 14 Q21 2 32 2 Q42 3 41 20 Q34 12 26 10 Z" fill="#231712" />
          <path d="M14 44 Q-6 58 -16 64" stroke="#E5B28A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Standing / Seated Woman 5 (Far Right — Royal Peacock Teal Anarkali) */}
        <g transform="translate(462, 66)">
          <path d="M18 30 L46 30 L64 120 L2 120 Z" fill="#185C73" stroke="#D6B36A" strokeWidth="1.3" />
          <path d="M12 26 Q-4 54 2 104 L22 104 Q22 58 22 28 Z" fill="#237A96" stroke="#F4CF78" />
          <circle cx="32" cy="18" r="11" fill="#E8B994" />
          <path d="M21 18 Q23 5 33 5 Q43 6 43 24 Q35 14 27 12 Z" fill="#231712" />
          {/* Hand holding brass diya */}
          <path d="M14 46 Q-2 36 -6 28" stroke="#E8B994" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <circle cx="-8" cy="25" r="4" fill="#FFCF66" />
        </g>

        {/* Traditional Pakistani Dholki Centerpiece */}
        <g transform="translate(274, 174)">
          <rect x="0" y="6" width="92" height="44" rx="14" fill="url(#dholGrad)" stroke="#F4CF78" strokeWidth="1.6" />
          {/* Dholki Drum Heads */}
          <ellipse cx="4" cy="28" rx="7" ry="21" fill="#FBF2DF" stroke="#8F6B24" strokeWidth="1.5" />
          <ellipse cx="88" cy="28" rx="7" ry="21" fill="#FBF2DF" stroke="#8F6B24" strokeWidth="1.5" />
          {/* Decorative Colored Stripes & Rope Lacing */}
          <path d="M16 7 L24 49 L34 7 L44 49 L54 7 L64 49 L74 7" stroke="#234A38" strokeWidth="2.2" fill="none" />
          <path d="M24 7 L34 49 L44 7 L54 49 L64 7 L74 49" stroke="#C83E4D" strokeWidth="1.6" fill="none" />
          <circle cx="46" cy="28" r="4" fill="#FFE599" />
        </g>

        {/* Marigold Baskets & Brass Diyas */}
        <g transform="translate(56, 186)">
          <ellipse cx="22" cy="18" rx="22" ry="10" fill="#B68F40" stroke="#F4CF78" strokeWidth="1.2" />
          <circle cx="14" cy="12" r="6" fill="#E8831A" />
          <circle cx="24" cy="10" r="6.5" fill="#F4AF2A" />
          <circle cx="32" cy="13" r="5.5" fill="#E8831A" />
        </g>
        <g transform="translate(534, 186)">
          <ellipse cx="22" cy="18" rx="22" ry="10" fill="#B68F40" stroke="#F4CF78" strokeWidth="1.2" />
          <circle cx="14" cy="12" r="6" fill="#F4AF2A" />
          <circle cx="24" cy="10" r="6.5" fill="#E8831A" />
          <circle cx="32" cy="13" r="5.5" fill="#F4AF2A" />
        </g>
      </svg>
    </div>
  );
}
