import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Check, ChevronDown, Copy, Globe, MapPin, Phone, RotateCcw } from 'lucide-react';
import { WEDDING_COPY } from '../i18n/weddingCopy';
import type { Language } from '../i18n/weddingCopy';
import { WeddingCountdowns } from './CountdownTimer';
import { EnvelopeWelcome } from './EnvelopeWelcome';
import {
  DesktopGoldenCursor,
  FloatingAmbience,
  GoldFiligreeDivider,
  MughalCornerAccent,
} from './OrnamentalMotifs';
import {
  CrystalChandelier,
  FestiveCanopyLights,
  FestivePleatedFan,
  MarigoldGarlandString,
  MehndiCelebrationIllustration,
  MughalArchFrame,
  MughalBrassLantern,
  RubyRoseCluster,
} from './PakistaniWeddingArt';

interface GuestInvitationData {
  token: string;
  name: string;
  displayGreetingEn: string;
  displayGreetingUr: string;
  isDemo: boolean;
}

interface InvitationExperienceProps {
  token: string | null;
  onNavigateAdmin: () => void;
  onNavigateHome: () => void;
}

const MEHNDI_BACKDROP_SRC = '/src/assets/images/mehndi_lantern_backdrop_1797509917254.jpg';
const BARAT_BACKDROP_SRC = '/src/assets/images/barat_royal_arch_1797509917389.jpg';

const MEHNDI_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Mohallah+Shamas+Abad+Street+6+Gujranwala+Pakistan';
const BARAT_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=The+Thistle+Hotel+%26+Banquet+Hall+Gujranwala+Pakistan';

function EngravedDateBlock({
  dayLabel,
  dateNumber,
  monthYear,
  timeLabel,
  fullDateFallbackUr,
  timeUr,
  isUrdu,
  variant,
}: {
  dayLabel: string;
  dateNumber: string;
  monthYear: string;
  timeLabel: string;
  fullDateFallbackUr: string;
  timeUr: string;
  isUrdu: boolean;
  variant: 'emerald' | 'ivory';
}) {
  const borderCol = variant === 'emerald' ? 'border-[#D6B36A]/55' : 'border-[#B68F40]/45';
  const primaryText = variant === 'emerald' ? 'text-[#FBF4E6]' : 'text-[#480A18]';
  const accentText = variant === 'emerald' ? 'text-[#F3D98B]' : 'text-[#7A5D36]';

  if (isUrdu) {
    return (
      <div className={`my-5 sm:my-6 py-3.5 sm:py-4 border-y ${borderCol} text-center`}>
        <p className={`font-urdu text-xl sm:text-2xl font-semibold ${primaryText}`}>{fullDateFallbackUr}</p>
        <p className={`font-urdu text-base sm:text-lg mt-1 ${accentText}`}>{timeUr}</p>
      </div>
    );
  }

  return (
    <div className={`my-5 sm:my-6 py-3 sm:py-4 border-y ${borderCol} max-w-md mx-auto`}>
      <div className="grid grid-cols-3 items-center text-center gap-1 sm:gap-2">
        <div className={`font-display text-[10px] sm:text-sm tracking-[0.08em] sm:tracking-[0.2em] uppercase ${accentText} font-semibold`}>
          {dayLabel}
        </div>
        <div className={`border-x ${borderCol} px-1.5 sm:px-3 py-1 min-w-0`}>
          <span className={`block font-display text-3xl sm:text-5xl font-semibold leading-none ${primaryText}`}>
            {dateNumber}
          </span>
          <span className={`block font-display text-[9px] sm:text-xs tracking-[0.06em] sm:tracking-[0.18em] uppercase mt-1 sm:mt-1.5 ${accentText} font-semibold`}>
            {monthYear}
          </span>
        </div>
        <div className={`font-display text-[10px] sm:text-sm tracking-[0.06em] sm:tracking-[0.16em] uppercase ${accentText} font-semibold`}>
          {timeLabel}
        </div>
      </div>
    </div>
  );
}

export function InvitationExperience({
  token,
  onNavigateAdmin,
  onNavigateHome,
}: InvitationExperienceProps) {
  const [language, setLanguage] = useState<Language>('en');
  const [isOpened, setIsOpened] = useState(false);
  const [loading, setLoading] = useState(Boolean(token));
  const [notFound, setNotFound] = useState(false);
  const [guestData, setGuestData] = useState<GuestInvitationData | null>(null);

  const trackedTokenRef = useRef<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const copy = WEDDING_COPY[language];
  const isUrdu = language === 'ur';

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!token) {
      setGuestData(null);
      setNotFound(false);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    fetch(`/api/public/invite/${encodeURIComponent(token)}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Not found');
        }
        return (await res.json()) as GuestInvitationData;
      })
      .then((data) => {
        if (cancelled) return;
        setGuestData(data);
        setLoading(false);

        if (trackedTokenRef.current !== token) {
          trackedTokenRef.current = token;
          void fetch(`/api/public/invite/${encodeURIComponent(token)}/open`, {
            method: 'POST',
          }).catch(() => {});
        }
      })
      .catch(() => {
        if (cancelled) return;
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleReplay = () => {
    setIsOpened(false);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const resolvedGreeting = guestData
    ? isUrdu
      ? guestData.displayGreetingUr
      : guestData.displayGreetingEn
    : copy.generalGuestGreeting;

  const languageToggleHeader = (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-end">
        <div className="pointer-events-auto">
          <button
            type="button"
            onClick={() => setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'))}
            aria-label="Toggle language between English and Urdu"
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E5C168]/80 bg-[#1B0309]/85 backdrop-blur-md text-[#FBF4E6] hover:bg-[#3A0814]/95 transition-colors duration-200 flex items-center gap-2 shadow-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Globe className="h-4 w-4 text-[#E8C87A]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium">
              {language === 'en' ? 'English | اردو' : 'اردو | English'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B2A1E] px-6 text-center">
        {languageToggleHeader}
        <div className="w-16 h-16 rounded-full border border-[#D6B36A] flex items-center justify-center mb-5 animate-pulse">
          <span className="font-display text-2xl text-[#E8C87A]">M&amp;H</span>
        </div>
        <p className={`${isUrdu ? 'font-urdu text-lg' : 'font-display text-2xl italic'} text-[#FBF4E6]`}>
          {copy.loadingText}
        </p>
      </div>
    );
  }

  if (notFound) {
    return (
      <div
        dir={isUrdu ? 'rtl' : 'ltr'}
        className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#3A0713] to-[#220309] px-4 py-20 text-center relative"
      >
        {languageToggleHeader}
        <div className="max-w-lg w-full relative rounded-2xl border-2 border-[#D6B36A]/75 parchment-luxury p-8 sm:p-12 text-[#3F2E21]">
          <MughalCornerAccent position="tl" />
          <MughalCornerAccent position="tr" />
          <MughalCornerAccent position="bl" />
          <MughalCornerAccent position="br" />
          <h1
            className={`${
              isUrdu ? 'font-urdu text-3xl' : 'font-display text-3xl sm:text-4xl'
            } font-semibold text-[#480A18]`}
          >
            {copy.notFoundTitle}
          </h1>
          <GoldFiligreeDivider className="my-5" />
          <p
            className={`${
              isUrdu ? 'font-urdu text-base' : 'font-display text-lg leading-relaxed'
            } text-[#3F2E21]/85`}
          >
            {copy.notFoundBody}
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-8 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#480A18] text-[#FBF4E6] hover:bg-[#350611] transition-colors text-sm font-medium cursor-pointer whitespace-nowrap"
          >
            <span className={isUrdu ? 'font-urdu text-base' : 'font-display tracking-wider uppercase'}>
              {copy.notFoundButton}
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (!isOpened) {
    return (
      <main className="min-h-screen bg-[#0B2A1E] text-[#FBF4E6]">
        <DesktopGoldenCursor />
        <FloatingAmbience />
        {languageToggleHeader}
        <EnvelopeWelcome
          guestGreeting={resolvedGreeting}
          language={language}
          copy={copy}
          onOpenComplete={() => {
            setIsOpened(true);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      </main>
    );
  }

  return (
    <OpenedInvitationStory
      language={language}
      onToggleLanguage={() => setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'))}
      resolvedGreeting={resolvedGreeting}
      isDemo={Boolean(guestData?.isDemo)}
      onReplay={handleReplay}
      onNavigateAdmin={onNavigateAdmin}
    />
  );
}

interface OpenedInvitationStoryProps {
  language: Language;
  onToggleLanguage: () => void;
  resolvedGreeting: string;
  isDemo: boolean;
  onReplay: () => void;
  onNavigateAdmin: () => void;
}

function OpenedInvitationStory({
  language,
  onToggleLanguage,
  resolvedGreeting,
  isDemo,
  onReplay,
  onNavigateAdmin,
}: OpenedInvitationStoryProps) {
  const [mehndiImgErr, setMehndiImgErr] = useState(false);
  const [baratImgErr, setBaratImgErr] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const mehndiSectionRef = useRef<HTMLElement | null>(null);
  const baratSectionRef = useRef<HTMLElement | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const copy = WEDDING_COPY[language];
  const isUrdu = language === 'ur';

  const { scrollYProgress } = useScroll({
    target: storyContainerRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  const { scrollYProgress: mehndiProgress } = useScroll({
    target: mehndiSectionRef,
    offset: ['start end', 'end start'],
  });
  const mehndiLeftParallax = useTransform(
    mehndiProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [26, -28]
  );
  const mehndiRightParallax = useTransform(
    mehndiProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-24, 28]
  );

  const { scrollYProgress: baratProgress } = useScroll({
    target: baratSectionRef,
    offset: ['start end', 'end start'],
  });
  const baratLanternParallax = useTransform(
    baratProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [22, -22]
  );
  const baratRoseScale = useTransform(
    baratProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.94, 1.04, 0.98]
  );

  const fadeUp = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div
      ref={storyContainerRef}
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="min-h-screen text-[#FBF4E6] relative overflow-x-hidden"
    >
      <DesktopGoldenCursor />
      <FloatingAmbience subtle />
      <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress, transformOrigin: isUrdu ? 'right' : 'left' }}
          className="h-[2.5px] w-full bg-gradient-to-r from-[#D6B36A] via-[#FFF1B8] to-[#D6B36A]"
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-end">
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label="Toggle language between English and Urdu"
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E5C168]/80 bg-[#1B0309]/85 backdrop-blur-md text-[#FBF4E6] hover:bg-[#3A0814]/95 transition-colors duration-200 flex items-center gap-2 shadow-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="h-4 w-4 text-[#E8C87A]" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-medium">
                {language === 'en' ? 'English | اردو' : 'اردو | English'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* SCENE 3: MAIN WEDDING INVITATION — ROYAL BURGUNDY & IVORY MUGHAL ARCH */}
      {/* ===================================================================== */}
      <section className="relative min-h-screen flex flex-col justify-center pt-20 pb-16 sm:pt-24 sm:pb-24 px-3 sm:px-8 bg-gradient-to-b from-[#3A0713] via-[#510C1D] to-[#26030B] bg-damask-glow overflow-hidden">
        {!baratImgErr && (
          <img
            src={BARAT_BACKDROP_SRC}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBaratImgErr(true)}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-18 mix-blend-luminosity"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(232,200,122,0.22)_0%,transparent_62%)]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 sm:inset-6 border border-[#D6B36A]/60"
        >
          <div className="absolute inset-1.5 border border-[#D6B36A]/30" />
        </div>

        {/* Chandelier & Brass Lanterns */}
        <div className="pointer-events-none relative z-20 max-w-4xl w-full mx-auto flex items-start justify-between px-1 sm:px-6 -mb-8 sm:-mb-12">
          <MughalBrassLantern className="mt-5 sm:mt-4 opacity-95 scale-[0.72] sm:scale-100 origin-top-left" />
          <CrystalChandelier className="-mt-4 opacity-95 scale-[0.8] sm:scale-100 origin-top" />
          <MughalBrassLantern className="mt-5 sm:mt-4 opacity-95 scale-[0.72] sm:scale-100 origin-top-right" />
        </div>

        {/* Scalloped Mughal Arch Ivory Invitation Panel */}
        <motion.div
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-3xl w-full mx-auto"
        >
          <RubyRoseCluster className="hidden sm:block absolute -top-6 -left-10 z-20 opacity-95" />
          <RubyRoseCluster flip className="hidden sm:block absolute -top-6 -right-10 z-20 opacity-95" />

          <MughalArchFrame variant="ivory">
            <div className="text-center text-[#3F2E21] py-2 sm:py-4">
              {isDemo && (
                <p className="font-display italic text-xs text-[#8C152B] mb-2">{copy.demoPreviewNotice}</p>
              )}

              <motion.p
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="font-urdu text-2xl sm:text-3xl text-[#8C152B]"
              >
                {copy.bismillah}
              </motion.p>

              <motion.p
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.6, delay: 0.16 }}
                className={`${
                  isUrdu ? 'font-urdu text-sm mt-1' : 'font-display text-xs sm:text-sm tracking-[0.2em] mt-1.5 uppercase font-semibold'
                } text-[#7A5D36]`}
              >
                {copy.bismillahTranslation}
              </motion.p>

              <GoldFiligreeDivider className="my-5" />

              <motion.p
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.65, delay: 0.24 }}
                className={`${
                  isUrdu ? 'font-urdu text-xl sm:text-2xl' : 'font-display text-2xl sm:text-3xl italic tracking-wide'
                } font-semibold text-[#480A18]`}
              >
                {resolvedGreeting}
              </motion.p>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.65, delay: 0.32 }}
                className="mt-4 space-y-1.5 max-w-lg mx-auto"
              >
                <p
                  className={
                    isUrdu
                      ? 'font-urdu text-base sm:text-lg'
                      : 'font-display text-base sm:text-lg tracking-[0.08em] uppercase text-[#5A422B]'
                  }
                >
                  {copy.mainBlessing}
                </p>
                <p
                  className={
                    isUrdu
                      ? 'font-urdu text-base sm:text-lg'
                      : 'font-display text-base sm:text-lg tracking-[0.08em] uppercase text-[#5A422B]'
                  }
                >
                  {copy.mainInvitationLine}
                </p>
              </motion.div>

              {/* Ornate Calligraphic Couple Names */}
              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.8, delay: 0.42 }}
                className="my-6 sm:my-10"
              >
                {isUrdu ? (
                  <h1
                    className="font-urdu text-3xl sm:text-5xl md:text-6xl font-semibold text-[#480A18] leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    <span className="block">{copy.mishal}</span>
                    <span className="block text-xl sm:text-3xl text-[#B68F40] my-1 font-normal">
                      {copy.ampersand}
                    </span>
                    <span className="block">{copy.hassan}</span>
                  </h1>
                ) : (
                  <h1 className="font-calligraphy text-[2.75rem] min-[375px]:text-5xl sm:text-7xl md:text-8xl text-burgundy-royal leading-none py-2">
                    <span className="block">Mishal</span>
                    <span className="block font-display italic text-2xl sm:text-4xl text-[#B68F40] my-1 font-normal">
                      &amp;
                    </span>
                    <span className="block">Hassan</span>
                  </h1>
                )}

                <p className="font-urdu text-base sm:text-xl text-[#8C152B] mt-3">
                  وَجَعَلْنَاكُمْ أَزْوَاجًا
                </p>
              </motion.div>

              <GoldFiligreeDivider className="my-5" />

              <motion.p
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.65, delay: 0.52 }}
                className={`${
                  isUrdu ? 'font-urdu text-base sm:text-lg' : 'font-display text-lg sm:text-2xl italic'
                } text-[#3F2E21]/90 max-w-lg mx-auto`}
              >
                {copy.mainHonoredLine}
              </motion.p>
            </div>
          </MughalArchFrame>

          <RubyRoseCluster className="absolute -bottom-5 left-0 sm:-bottom-8 sm:-left-10 z-20 scale-[0.46] min-[375px]:scale-[0.55] sm:scale-90 md:scale-100 origin-bottom-left" />
          <RubyRoseCluster flip className="absolute -bottom-5 right-0 sm:-bottom-8 sm:-right-10 z-20 scale-[0.46] min-[375px]:scale-[0.55] sm:scale-90 md:scale-100 origin-bottom-right" />
        </motion.div>

        {/* Scroll Cue */}
        <div className="relative z-20 mt-10 flex flex-col items-center justify-center text-center">
          <a
            href="#mehndi"
            className="inline-flex flex-col items-center gap-1.5 text-[#E8C87A] hover:text-[#FBF4E6] transition-colors py-2 px-4"
          >
            <span className={isUrdu ? 'font-urdu text-sm' : 'font-display text-xs tracking-[0.22em] uppercase'}>
              {copy.scrollHint}
            </span>
            <ChevronDown className="h-5 w-5 animate-bounce" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CINEMATIC TRANSITION 1: GOLDEN MUGHAL PORTAL INTO MEHNDI              */}
      {/* ===================================================================== */}
      <div
        aria-hidden="true"
        className="relative py-16 sm:py-24 bg-gradient-to-b from-[#26030B] via-[#8F5C24] via-50% to-[#F3DFB6] overflow-hidden flex items-center justify-center"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,232,163,0.28)_0%,transparent_65%)]" />
        <motion.div
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.88 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-col items-center"
        >
          <GoldFiligreeDivider className="my-0" />
        </motion.div>
      </div>

      {/* ===================================================================== */}
      {/* SCENE 4: MEHNDI INVITATION POSTER — EMERALD GREEN, MARIGOLD & DHOLKI  */}
      {/* ===================================================================== */}
      <section
        ref={mehndiSectionRef}
        id="mehndi"
        className="relative py-16 sm:py-24 px-3 sm:px-8 bg-gradient-to-b from-[#F3DFB6] via-[#F2D79B] to-[#E6C07C] text-[#3F2E21] overflow-hidden"
      >
        {!mehndiImgErr && (
          <img
            src={MEHNDI_BACKDROP_SRC}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setMehndiImgErr(true)}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-multiply"
          />
        )}

        <FestiveCanopyLights />

        <motion.div
          style={{ y: mehndiLeftParallax }}
          className="pointer-events-none hidden md:flex absolute top-8 left-3 lg:left-8 items-start gap-4 lg:gap-5 z-10"
        >
          <MarigoldGarlandString length={9} />
          <div className="flex flex-col gap-6 mt-10">
            <FestivePleatedFan color="#C83E4D" accent="#F9D56E" size={86} />
            <FestivePleatedFan color="#19593E" accent="#D6B36A" size={70} className="ml-4" />
            <FestivePleatedFan color="#274E82" accent="#F9D56E" size={78} />
          </div>
        </motion.div>

        <motion.div
          style={{ y: mehndiRightParallax }}
          className="pointer-events-none hidden md:flex absolute top-8 right-3 lg:right-8 items-start gap-4 lg:gap-5 z-10"
        >
          <div className="flex flex-col gap-6 mt-10 items-end">
            <FestivePleatedFan color="#E8831A" accent="#FFF9F0" size={84} />
            <FestivePleatedFan color="#8C152B" accent="#F9D56E" size={72} className="mr-4" />
            <FestivePleatedFan color="#19593E" accent="#F9D56E" size={80} />
          </div>
          <MarigoldGarlandString length={9} />
        </motion.div>

        <div className="md:hidden relative z-10 flex items-center justify-between max-w-md mx-auto pt-4 px-3 -mb-4 pointer-events-none">
          <FestivePleatedFan color="#C83E4D" accent="#F9D56E" size={50} />
          <FestivePleatedFan color="#19593E" accent="#F9D56E" size={44} />
          <FestivePleatedFan color="#E8831A" accent="#FFF9F0" size={50} />
        </div>

        {/* Emerald Mughal Arch Central Panel */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 28, scale: prefersReducedMotion ? 1 : 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 max-w-2xl mx-auto pt-4 sm:pt-10"
        >
          <MughalArchFrame variant="emerald">
            <div className="text-center text-[#FBF4E6] pb-6 sm:pb-12">
              <p
                className={`${
                  isUrdu ? 'font-urdu text-sm' : 'font-display text-[11px] sm:text-sm tracking-[0.14em] sm:tracking-[0.2em] uppercase'
                } text-[#E8C87A]`}
              >
                {copy.mehndiKicker}
              </p>

              <h2
                className={`${
                  isUrdu
                    ? 'font-urdu text-3xl sm:text-5xl mt-3 text-[#F6DF9F]'
                    : 'font-calligraphy text-5xl sm:text-7xl mt-2 text-gold-foil leading-tight py-1'
                }`}
              >
                {copy.mehndiTitle}
              </h2>

              <p
                className={`${
                  isUrdu ? 'font-urdu text-base mt-2' : 'font-display text-sm sm:text-lg italic mt-1'
                } text-[#D8E7DF]/95`}
              >
                {copy.mehndiSubtitle}
              </p>

              <GoldFiligreeDivider className="my-5" />

              {isUrdu ? (
                <p className="font-urdu text-xl sm:text-3xl font-semibold text-[#FBF4E6]">
                  {copy.mishal} <span className="text-[#E8C87A] font-normal">{copy.ampersand}</span> {copy.hassan}
                </p>
              ) : (
                <p className="font-calligraphy text-3xl sm:text-5xl text-[#FBF4E6]">
                  Mishal <span className="font-display italic text-xl sm:text-3xl text-[#E8C87A]">&amp;</span> Hassan
                </p>
              )}

              {/* Engraved 3-Column Date Block */}
              <EngravedDateBlock
                dayLabel="Thursday"
                dateNumber="21"
                monthYear="January 2027"
                timeLabel="At 8:00 PM"
                fullDateFallbackUr={copy.mehndiDate}
                timeUr={copy.mehndiTime}
                isUrdu={isUrdu}
                variant="emerald"
              />

              {/* Calligraphy Venue Header & Engraved Details */}
              <div className="mt-4">
                <p className={isUrdu ? 'font-urdu text-base text-[#E8C87A]' : 'font-calligraphy text-3xl text-[#E8C87A]'}>
                  {copy.mehndiVenueLabel}
                </p>
                <p
                  className={`${
                    isUrdu
                      ? 'font-urdu text-lg sm:text-xl mt-0.5'
                      : 'font-display text-lg sm:text-2xl tracking-[0.08em] sm:tracking-[0.12em] uppercase mt-1'
                  } font-semibold text-[#FBF4E6]`}
                >
                  {copy.mehndiVenueTitle}
                </p>
                {copy.mehndiAddressLines.map((line) => (
                  <p
                    key={line}
                    className={`${
                      isUrdu ? 'font-urdu text-sm' : 'font-display text-sm sm:text-base tracking-wide'
                    } text-[#D8E7DF]/90`}
                  >
                    {line}
                  </p>
                ))}
              </div>

              <div className="mt-7 sm:mt-8 flex justify-center">
                <a
                  href={MEHNDI_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] max-w-full inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-2.5 rounded-lg bg-gradient-to-r from-[#E8C87A] via-[#F7DF9C] to-[#E8C87A] text-[#0B2A1E] hover:brightness-105 transition-all duration-200 font-medium shadow-[0_10px_25px_rgba(0,0,0,0.35)] text-center"
                >
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className={isUrdu ? 'font-urdu text-base' : 'font-display text-sm sm:text-base tracking-wider uppercase font-bold'}>
                    {copy.directionsCta}
                  </span>
                </a>
              </div>
            </div>
          </MughalArchFrame>

          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="-mt-6 sm:-mt-14 relative z-30 px-1"
          >
            <MehndiCelebrationIllustration />
          </motion.div>
        </motion.div>
      </section>

      {/* ===================================================================== */}
      {/* CINEMATIC TRANSITION 2: EMERALD MEHNDI -> ROYAL BURGUNDY BARAT        */}
      {/* ===================================================================== */}
      <div
        aria-hidden="true"
        className="relative py-16 sm:py-24 bg-gradient-to-b from-[#E6C07C] via-[#134630] via-40% to-[#2D050F] overflow-hidden text-center"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(232,200,122,0.22)_0%,transparent_68%)]" />
        <motion.div
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-lg mx-auto px-4 flex flex-col items-center"
        >
          <div className="flex items-center justify-center gap-6 sm:gap-10">
            <MughalBrassLantern className="scale-75 sm:scale-90 opacity-90" />
            <GoldFiligreeDivider className="my-0" />
            <MughalBrassLantern className="scale-75 sm:scale-90 opacity-90" />
          </div>
        </motion.div>
      </div>

      {/* ===================================================================== */}
      {/* SCENE 5: BARAT INVITATION POSTER — ROYAL BURGUNDY, RUBY ROSES & GOLD  */}
      {/* ===================================================================== */}
      <section
        ref={baratSectionRef}
        id="barat"
        className="relative py-16 sm:py-24 px-3 sm:px-8 bg-gradient-to-b from-[#2D050F] via-[#4D0A1B] to-[#26030B] bg-damask-glow text-[#FBF4E6] overflow-hidden"
      >
        {!baratImgErr && (
          <img
            src={BARAT_BACKDROP_SRC}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBaratImgErr(true)}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(232,200,122,0.22)_0%,transparent_62%)]"
        />

        <motion.div
          style={{ y: baratLanternParallax }}
          className="pointer-events-none relative z-20 max-w-4xl mx-auto flex items-start justify-between px-1 sm:px-8 -mb-8 sm:-mb-12"
        >
          <MughalBrassLantern className="mt-4 opacity-95 scale-[0.72] sm:scale-100 origin-top-left" />
          <CrystalChandelier className="-mt-6 opacity-95 scale-[0.8] sm:scale-100 origin-top" />
          <MughalBrassLantern className="mt-4 opacity-95 scale-[0.72] sm:scale-100 origin-top-right" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 28, scale: prefersReducedMotion ? 1 : 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-2xl mx-auto"
        >
          <motion.div style={{ scale: baratRoseScale }} className="hidden sm:block">
            <RubyRoseCluster className="absolute -top-4 -left-12 z-20" />
            <RubyRoseCluster flip className="absolute -top-4 -right-12 z-20" />
          </motion.div>

          <MughalArchFrame variant="ivory">
            <div className="text-center text-[#3F2E21] py-2 sm:py-4">
              <p
                className={`${
                  isUrdu ? 'font-urdu text-sm' : 'font-display text-[11px] sm:text-sm tracking-[0.14em] sm:tracking-[0.2em] uppercase font-semibold'
                } text-[#7A5D36]`}
              >
                {copy.baratKicker}
              </p>

              {/* Ornate Calligraphic Couple Names */}
              <div className="mt-4">
                {isUrdu ? (
                  <p className="font-urdu text-2xl sm:text-4xl font-semibold text-[#480A18]">
                    {copy.mishal} <span className="text-[#B68F40] font-normal">{copy.ampersand}</span> {copy.hassan}
                  </p>
                ) : (
                  <p className="font-calligraphy text-4xl sm:text-6xl text-burgundy-royal leading-tight py-1">
                    Mishal <span className="font-display italic text-2xl sm:text-3xl text-[#B68F40]">&amp;</span> Hassan
                  </p>
                )}
              </div>

              {/* Royal Burgundy Ribbon Crest for BARAT */}
              <div className="mt-4 relative inline-block px-6 sm:px-10 py-1.5 sm:py-2 bg-gradient-to-r from-[#5A0B1B] via-[#8C152B] to-[#5A0B1B] border-2 border-[#E5C168] rounded-md shadow-lg overflow-hidden">
                {!prefersReducedMotion && (
                  <div className="pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFF4C4]/25 to-transparent animate-gold-sheen" />
                )}
                <h2
                  className={`${
                    isUrdu
                      ? 'font-urdu text-2xl sm:text-4xl text-[#FBF4E6]'
                      : 'font-display text-2xl sm:text-4xl tracking-[0.18em] sm:tracking-[0.22em] uppercase text-gold-foil'
                  } relative z-10 font-semibold`}
                >
                  {copy.baratTitle}
                </h2>
              </div>

              <p
                className={`${
                  isUrdu ? 'font-urdu text-base mt-3' : 'font-display text-base sm:text-xl italic mt-3'
                } text-[#7A5D36]`}
              >
                {copy.baratSubtitle}
              </p>

              {/* Engraved 3-Column Date Block */}
              <EngravedDateBlock
                dayLabel="Friday"
                dateNumber="22"
                monthYear="January 2027"
                timeLabel="At 7:00 PM"
                fullDateFallbackUr={copy.baratDate}
                timeUr={copy.baratTime}
                isUrdu={isUrdu}
                variant="ivory"
              />

              {/* Calligraphy Venue Header & Engraved Details */}
              <div className="mt-4">
                <p className={isUrdu ? 'font-urdu text-base text-[#8C152B]' : 'font-calligraphy text-3xl sm:text-4xl text-[#8C152B]'}>
                  {copy.baratVenueLabel}
                </p>
                <p
                  className={`${
                    isUrdu
                      ? 'font-urdu text-lg sm:text-xl mt-0.5'
                      : 'font-display text-lg sm:text-2xl tracking-[0.06em] sm:tracking-[0.1em] uppercase mt-1'
                  } font-semibold text-[#480A18]`}
                >
                  {copy.baratVenueTitle}
                </p>
                {copy.baratAddressLines.map((line) => (
                  <p
                    key={line}
                    className={`${
                      isUrdu ? 'font-urdu text-sm' : 'font-display text-xs sm:text-base tracking-wider sm:tracking-widest uppercase'
                    } text-[#7A5D36] mt-0.5`}
                  >
                    {line}
                  </p>
                ))}
              </div>

              <div className="mt-7 sm:mt-8 flex justify-center">
                <a
                  href={BARAT_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] max-w-full inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-2.5 rounded-lg bg-gradient-to-r from-[#480A18] via-[#660F24] to-[#480A18] text-[#FBF4E6] hover:brightness-110 border border-[#D6B36A]/75 transition-all duration-200 shadow-lg text-center"
                >
                  <MapPin className="h-4 w-4 text-[#E8C87A] shrink-0" aria-hidden="true" />
                  <span className={isUrdu ? 'font-urdu text-base' : 'font-display text-sm sm:text-base tracking-wider uppercase font-semibold'}>
                    {copy.directionsCta}
                  </span>
                </a>
              </div>
            </div>
          </MughalArchFrame>

          <RubyRoseCluster className="absolute -bottom-5 left-0 sm:-bottom-8 sm:-left-12 z-20 scale-[0.46] min-[375px]:scale-[0.55] sm:scale-90 md:scale-100 origin-bottom-left" />
          <RubyRoseCluster flip className="absolute -bottom-5 right-0 sm:-bottom-8 sm:-right-12 z-20 scale-[0.46] min-[375px]:scale-[0.55] sm:scale-90 md:scale-100 origin-bottom-right" />
        </motion.div>
      </section>

      {/* ===================================================================== */}
      {/* SCENE 6 & 7: COUNTDOWNS & ROYAL CLOSING SCREEN                        */}
      {/* ===================================================================== */}
      <div className="bg-gradient-to-b from-[#26030B] via-[#1C0208] to-[#120105] bg-mughal-jaali">
        <WeddingCountdowns language={language} copy={copy} />

        <section className="pb-16 pt-4 sm:pb-24 px-4 sm:px-8 max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7 }}
            className="relative rounded-2xl border-2 border-[#D6B36A]/75 burgundy-velvet-luxury p-6 sm:p-14 overflow-hidden"
          >
            <MughalCornerAccent position="tl" />
            <MughalCornerAccent position="tr" />
            <MughalCornerAccent position="bl" />
            <MughalCornerAccent position="br" />

            <motion.div
              animate={prefersReducedMotion ? undefined : { scale: [1, 1.06, 1] }}
              transition={prefersReducedMotion ? undefined : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="mx-auto w-14 h-14 rounded-full border border-[#D6B36A]/80 flex items-center justify-center mb-6 bg-[#1D0208]/60"
              aria-hidden="true"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3C13.8 7 17 10.2 21 12C17 13.8 13.8 17 12 21C10.2 17 7 13.8 3 12C7 10.2 10.2 7 12 3Z"
                  stroke="#E8C87A"
                  strokeWidth="1.4"
                  fill="#D6B36A"
                  fillOpacity="0.35"
                />
              </svg>
            </motion.div>

            <p
              className={`${
                isUrdu ? 'font-urdu text-xl sm:text-3xl' : 'font-display text-xl sm:text-4xl italic'
              } text-[#FBF4E6] leading-snug max-w-xl mx-auto`}
              style={{ textWrap: 'balance' }}
            >
              {copy.closingMessage}
            </p>

            <GoldFiligreeDivider className="my-6 sm:my-7" />

            <div className="space-y-1.5">
              <p className={`${isUrdu ? 'font-urdu text-base' : 'font-display text-base sm:text-lg italic'} text-[#EAD8B5]/85`}>
                {copy.closingRegards}
              </p>
              <p
                className={`${
                  isUrdu
                    ? 'font-urdu text-2xl sm:text-3xl pt-1 text-[#E8C87A]'
                    : 'font-calligraphy text-4xl sm:text-6xl pt-1 text-gold-foil leading-tight'
                }`}
              >
                {copy.closingCouple}
              </p>
              <p className={`${isUrdu ? 'font-urdu text-base' : 'font-display text-sm sm:text-lg tracking-wider uppercase'} text-[#EAD8B5]/80`}>
                {copy.closingFamilies}
              </p>
            </div>

            <div className="mt-8 sm:mt-10 flex justify-center">
              <button
                type="button"
                onClick={onReplay}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-2.5 rounded-lg border border-[#D6B36A] bg-[#1C0208]/75 text-[#FBF4E6] hover:bg-[#3A0713] transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 text-[#E8C87A]" aria-hidden="true" />
                <span className={isUrdu ? 'font-urdu text-base' : 'font-display text-sm tracking-wider uppercase font-semibold'}>
                  {copy.replayButton}
                </span>
              </button>
            </div>
          </motion.div>

          {/* Family Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="mt-6 sm:mt-8 relative rounded-2xl border border-[#D6B36A]/65 bg-gradient-to-b from-[#2A040E]/95 to-[#170207]/95 px-5 py-7 sm:p-10 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          >
            <MughalCornerAccent position="tl" />
            <MughalCornerAccent position="tr" />
            <MughalCornerAccent position="bl" />
            <MughalCornerAccent position="br" />

            <h2
              className={`${
                isUrdu
                  ? 'font-urdu text-2xl sm:text-3xl text-[#F3D98B]'
                  : 'font-calligraphy text-4xl sm:text-5xl text-gold-foil leading-tight py-0.5'
              }`}
            >
              {copy.contactHeading}
            </h2>
            <p
              className={`${
                isUrdu ? 'font-urdu text-sm sm:text-base mt-1.5' : 'font-display text-sm sm:text-base italic mt-1.5'
              } text-[#EAD8B5]/85 max-w-md mx-auto`}
            >
              {copy.contactSubheading}
            </p>

            <GoldFiligreeDivider className="my-5" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-lg mx-auto">
              {['03454144508', '03351607132'].map((phone) => (
                <div
                  key={phone}
                  dir="ltr"
                  className="flex items-stretch rounded-lg border border-[#D6B36A]/75 bg-[#3A0713]/75 shadow-md overflow-hidden"
                >
                  <a
                    href={`tel:${phone}`}
                    className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2.5 px-4 py-3 hover:bg-[#520B1C] text-[#FBF4E6] transition-colors duration-200"
                  >
                    <Phone className="h-4 w-4 text-[#E8C87A] shrink-0" aria-hidden="true" />
                    <span className="font-display text-lg sm:text-xl tracking-wider font-semibold tabular-nums">
                      {phone}
                    </span>
                  </a>
                  <button
                    type="button"
                    aria-label={copiedPhone === phone ? `Copied ${phone}` : `Copy ${phone}`}
                    onClick={() => {
                      navigator.clipboard?.writeText(phone).then(() => {
                        setCopiedPhone(phone);
                        window.setTimeout(() => {
                          setCopiedPhone((prev) => (prev === phone ? null : prev));
                        }, 1800);
                      }).catch(() => {});
                    }}
                    className="min-h-[48px] min-w-[44px] inline-flex items-center justify-center border-l border-[#D6B36A]/45 bg-[#2A040E]/60 hover:bg-[#520B1C] text-[#E8C87A] transition-colors duration-200 cursor-pointer"
                  >
                    {copiedPhone === phone ? (
                      <Check className="h-4 w-4 text-[#9AE6B4]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </motion.div>

          <footer className="mt-10 sm:mt-12 pt-6 border-t border-[#D6B36A]/25 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-[#EAD8B5]/65">
            <span>Mishal &amp; Hassan</span>
            <span aria-hidden="true">·</span>
            <span>January 2027 · Gujranwala</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="min-h-[44px] px-2 hover:text-[#FBF4E6] underline-offset-4 hover:underline transition-colors cursor-pointer"
            >
              {copy.adminLinkLabel}
            </button>
          </footer>
        </section>
      </div>
    </div>
  );
}
