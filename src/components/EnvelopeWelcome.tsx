import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import type { Language, WeddingCopy } from '../i18n/weddingCopy';
import { GoldFiligreeDivider, MughalCornerAccent } from './OrnamentalMotifs';
import { MarigoldGarlandString, MughalBrassLantern } from './PakistaniWeddingArt';

interface EnvelopeWelcomeProps {
  guestGreeting: string;
  language: Language;
  copy: WeddingCopy;
  onOpenComplete: () => void;
}

const WAX_SEAL_SRC = '/src/assets/images/gold_wax_crest_1797509917860.jpg';

const BURST_PARTICLES = [
  { id: 1, x: -120, y: -105, delay: 0.03, size: 8 },
  { id: 2, x: 118, y: -112, delay: 0.06, size: 9 },
  { id: 3, x: -148, y: -20, delay: 0.08, size: 7 },
  { id: 4, x: 145, y: -26, delay: 0.05, size: 8 },
  { id: 5, x: -82, y: -154, delay: 0.1, size: 10 },
  { id: 6, x: 84, y: -156, delay: 0.04, size: 9 },
  { id: 7, x: 0, y: -175, delay: 0.07, size: 11 },
  { id: 8, x: -64, y: 80, delay: 0.06, size: 7 },
  { id: 9, x: 66, y: 82, delay: 0.09, size: 7 },
  { id: 10, x: -30, y: -126, delay: 0.11, size: 6 },
  { id: 11, x: 34, y: -128, delay: 0.1, size: 6 },
  { id: 12, x: -105, y: 42, delay: 0.12, size: 7 },
  { id: 13, x: 108, y: 44, delay: 0.12, size: 7 },
  { id: 14, x: 0, y: 95, delay: 0.08, size: 8 },
];

export function EnvelopeWelcome({
  guestGreeting,
  language,
  copy,
  onOpenComplete,
}: EnvelopeWelcomeProps) {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'revealed' | 'curtain'>('sealed');
  const [sealBrokenImg, setSealBrokenImg] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const isUrdu = language === 'ur';

  const handleOpen = () => {
    if (stage !== 'sealed') return;

    if (prefersReducedMotion) {
      setStage('revealed');
      onOpenComplete();
      return;
    }

    setStage('opening');
    window.setTimeout(() => {
      setStage('revealed');
    }, 580);
    window.setTimeout(() => {
      setStage('curtain');
    }, 1350);
    window.setTimeout(() => {
      onOpenComplete();
    }, 2050);
  };

  return (
    <section
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-5 pt-24 pb-14 sm:px-8 sm:py-20 bg-gradient-to-b from-[#061C14] via-[#0D3827] to-[#072017] bg-mughal-jaali overflow-hidden"
    >
      {/* Animated Warm Candlelight Spotlight */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { opacity: [0.75, 1, 0.75], scale: [0.98, 1.04, 0.98] }
        }
        transition={prefersReducedMotion ? undefined : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,rgba(232,200,122,0.28)_0%,rgba(14,56,38,0.42)_52%,rgba(6,28,20,0.95)_100%)]"
      />

      {/* Hanging Marigolds & Brass Lanterns Framing Top Corners */}
      <div className="pointer-events-none fixed top-0 inset-x-0 flex justify-between px-3 sm:px-10 z-10">
        <div className="flex items-start gap-2 sm:gap-5">
          <MarigoldGarlandString length={6} className="hidden md:flex" />
          <MughalBrassLantern className="mt-1 opacity-90 scale-75 sm:scale-100 origin-top-left" />
        </div>
        <div className="flex items-start gap-2 sm:gap-5">
          <MughalBrassLantern className="mt-1 opacity-90 scale-75 sm:scale-100 origin-top-right" />
          <MarigoldGarlandString length={6} className="hidden md:flex" />
        </div>
      </div>

      {/* Ornate Double Antique-Gold Outer Frame */}
      <div
        className="pointer-events-none fixed inset-2 sm:inset-6 border border-[#D6B36A]/70 z-10"
        aria-hidden="true"
      >
        <div className="absolute inset-1 sm:inset-1.5 border border-[#D6B36A]/35" />
        <MughalCornerAccent position="tl" />
        <MughalCornerAccent position="tr" />
        <MughalCornerAccent position="bl" />
        <MughalCornerAccent position="br" />
      </div>

      <div className="relative z-20 w-full max-w-xl mx-auto flex flex-col items-center text-center">
        {/* Personalized Greeting Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="mb-7 sm:mb-9 max-w-lg"
        >
          <p
            className={`${
              isUrdu ? 'font-urdu text-2xl sm:text-3xl' : 'font-display text-2xl sm:text-4xl italic tracking-wide'
            } font-semibold text-[#FBF4E6] drop-shadow-sm px-2`}
            style={{ textWrap: 'balance' }}
          >
            {guestGreeting}
          </p>

          <GoldFiligreeDivider className="my-3.5 sm:my-4" />

          <p
            className={`${
              isUrdu
                ? 'font-urdu text-sm sm:text-lg'
                : 'font-display text-sm sm:text-lg tracking-[0.1em] sm:tracking-[0.12em] uppercase'
            } text-[#EAD8B5]/95 max-w-md mx-auto px-2`}
          >
            {copy.welcomeSubheading}
          </p>

          <h1
            className={`${
              isUrdu
                ? 'font-urdu text-3xl sm:text-4xl mt-3 text-[#E8C87A]'
                : 'font-calligraphy text-4xl sm:text-6xl mt-2 sm:mt-3 text-gold-foil leading-tight py-1'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {copy.coupleNames}
          </h1>
        </motion.div>

        {/* Interactive Deep Emerald & Gold Luxury Envelope */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={stage !== 'sealed'}
          aria-label={copy.tapToOpen}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={
            stage === 'sealed' && !prefersReducedMotion
              ? {
                  opacity: 1,
                  scale: 1,
                  y: [0, -8, 0],
                }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={
            stage === 'sealed' && !prefersReducedMotion
              ? {
                  opacity: { duration: 0.65 },
                  scale: { duration: 0.65 },
                  y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                }
              : { duration: 0.5 }
          }
          className="group relative w-full max-w-[264px] min-[360px]:max-w-[300px] sm:max-w-[420px] aspect-[4/3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C87A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B2A1E] cursor-pointer"
        >
          {/* Radiant Golden Halo Behind Envelope */}
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-3xl bg-[radial-gradient(circle_at_center,rgba(243,217,139,0.38)_0%,transparent_70%)] transition-opacity duration-500 group-hover:opacity-100 opacity-80"
          />

          {/* Radial Golden Stardust Burst */}
          <AnimatePresence>
            {stage !== 'sealed' && !prefersReducedMotion && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-40">
                {BURST_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      opacity: [0, 1, 0],
                      scale: [0.4, 1.4, 0.2],
                    }}
                    transition={{ duration: 1.35, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
                    style={{ width: p.size, height: p.size }}
                    className="absolute rounded-full bg-[#FFF0B8] shadow-[0_0_12px_#F3D98B]"
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Envelope Outer Shell (Deep Emerald Velvet & Gold Foil) */}
          <div
            className="relative w-full h-full rounded-xl bg-gradient-to-br from-[#16533A] via-[#0E3826] to-[#082418] border-2 border-[#E5C168]/90 shadow-[0_32px_75px_-14px_rgba(0,0,0,0.82)] overflow-visible"
            style={{ perspective: '1300px' }}
          >
            {/* Subtle Gold Sheen Sweep */}
            {!prefersReducedMotion && stage === 'sealed' && (
              <div className="pointer-events-none absolute inset-0 rounded-xl overflow-hidden z-30">
                <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-[#FFF4C4]/15 to-transparent animate-gold-sheen" />
              </div>
            )}

            {/* Inner Gold-Foil Lining */}
            <div className="absolute inset-2 rounded-lg bg-gradient-to-b from-[#D6B36A]/40 via-[#184B36] to-[#0B2A1E] border border-[#D6B36A]/60" />

            {/* Rising Ornate Burgundy & Ivory Mughal Invitation Card */}
            <motion.div
              initial={{ y: 10, opacity: 0.92 }}
              animate={
                stage === 'revealed' || stage === 'curtain'
                  ? { y: -96, opacity: 1, scale: 1.05 }
                  : stage === 'opening'
                    ? { y: -24, opacity: 1 }
                    : { y: 10, opacity: 0.92 }
              }
              transition={{ duration: 0.82, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-5 top-5 bottom-5 rounded-lg parchment-luxury border-2 border-[#D6B36A] flex flex-col items-center justify-center p-4 z-10"
            >
              <MughalCornerAccent position="tl" />
              <MughalCornerAccent position="tr" />
              <p className="font-urdu text-sm sm:text-base text-[#8C152B]">
                بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْم
              </p>
              <p
                className={`${
                  isUrdu ? 'font-urdu text-xl sm:text-2xl mt-2' : 'font-calligraphy text-3xl sm:text-4xl mt-1.5'
                } text-[#480A18]`}
              >
                {copy.coupleNames}
              </p>
              <span className="mt-1.5 h-[1px] w-20 bg-[#C8A252]" aria-hidden="true" />
            </motion.div>

            {/* Front Emerald Envelope Pocket */}
            <div className="absolute inset-0 rounded-xl overflow-hidden z-20 pointer-events-none">
              <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="w-full h-full">
                <defs>
                  <linearGradient id="emeraldPocketGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#165239" />
                    <stop offset="55%" stopColor="#0E3826" />
                    <stop offset="100%" stopColor="#09261A" />
                  </linearGradient>
                </defs>
                <polygon points="0,300 0,72 200,194 400,72 400,300" fill="url(#emeraldPocketGrad)" />
                <polyline
                  points="0,72 200,194 400,72"
                  fill="none"
                  stroke="#E5C168"
                  strokeOpacity="0.88"
                  strokeWidth="2"
                />
                <polyline
                  points="0,80 200,202 400,80"
                  fill="none"
                  stroke="#D6B36A"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
              </svg>
              <MughalCornerAccent position="bl" />
              <MughalCornerAccent position="br" />
            </div>

            {/* Animated 3D Emerald & Gold Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={stage === 'sealed' ? { rotateX: 0 } : { rotateX: -175 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
              className={`absolute inset-x-0 top-0 h-[63%] pointer-events-none ${
                stage === 'sealed' ? 'z-30' : 'z-0'
              }`}
            >
              <svg viewBox="0 0 400 190" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
                <defs>
                  <linearGradient id="emeraldFlapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1B6144" />
                    <stop offset="100%" stopColor="#0E3826" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 400,0 200,182" fill="url(#emeraldFlapGrad)" />
                <polyline
                  points="0,0 200,182 400,0"
                  fill="none"
                  stroke="#E5C168"
                  strokeOpacity="0.92"
                  strokeWidth="2.2"
                />
              </svg>
            </motion.div>

            {/* Luxury Wax Seal Crest */}
            <motion.div
              animate={
                stage === 'sealed'
                  ? { scale: 1, opacity: 1 }
                  : { scale: 0.55, opacity: 0, y: -30, rotate: 24 }
              }
              transition={{ duration: 0.45 }}
              className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-40"
            >
              <div className="relative h-16 w-16 min-[360px]:h-20 min-[360px]:w-20 sm:h-24 sm:w-24 rounded-full p-1 bg-gradient-to-br from-[#FFF1C1] via-[#D6B36A] to-[#987228] shadow-[0_14px_30px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform duration-200">
                {!sealBrokenImg ? (
                  <img
                    src={WAX_SEAL_SRC}
                    alt="Gold embossed Mughal wax seal"
                    referrerPolicy="no-referrer"
                    onError={() => setSealBrokenImg(true)}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full rounded-full bg-[#D6B36A] flex items-center justify-center border border-[#FFF9F0]/60">
                    <span className="font-display text-xl font-semibold text-[#3F2E21]">M &amp; H</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </motion.button>

        {/* Tap Instruction CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: stage === 'sealed' ? 1 : 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="mt-9"
        >
          <button
            type="button"
            onClick={handleOpen}
            disabled={stage !== 'sealed'}
            className="min-h-[44px] max-w-full px-5 sm:px-7 py-2.5 rounded-lg border border-[#E5C168]/85 bg-gradient-to-r from-[#12422E] via-[#19573D] to-[#12422E] text-[#FBF4E6] hover:brightness-110 transition-all duration-200 shadow-[0_8px_24px_rgba(0,0,0,0.4)] cursor-pointer text-center"
          >
            <span className={isUrdu ? 'font-urdu text-sm sm:text-base' : 'font-display text-xs sm:text-base font-semibold tracking-[0.09em] sm:tracking-[0.14em] uppercase'}>
              {copy.tapToOpen}
            </span>
          </button>
        </motion.div>
      </div>

      {/* Royal Split Velvet Curtain Reveal into Main Invitation */}
      <AnimatePresence>
        {stage === 'curtain' && !prefersReducedMotion && (
          <div className="fixed inset-0 z-50 pointer-events-none flex overflow-hidden">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="w-1/2 h-full bg-gradient-to-r from-[#26030B] via-[#4C0B1B] to-[#3A0713] border-r-2 border-[#D6B36A]/85 shadow-2xl"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: '0%' }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="w-1/2 h-full bg-gradient-to-l from-[#26030B] via-[#4C0B1B] to-[#3A0713] border-l-2 border-[#D6B36A]/85 shadow-2xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="absolute inset-0 flex items-center justify-center px-4 text-center"
            >
              <p className="font-urdu text-2xl sm:text-4xl text-[#F3D98B] drop-shadow-lg">
                بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْم
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
