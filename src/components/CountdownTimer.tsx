import { useEffect, useState } from 'react';
import type { Language, WeddingCopy } from '../i18n/weddingCopy';
import { GoldFiligreeDivider, MughalCornerAccent } from './OrnamentalMotifs';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  completed: boolean;
}

// Pakistan Standard Time (Asia/Karachi) is permanently UTC+05:00
const MEHNDI_TARGET_MS = new Date('2027-01-21T20:00:00+05:00').getTime();
const BARAT_TARGET_MS = new Date('2027-01-22T19:00:00+05:00').getTime();

function computeTimeLeft(targetMs: number, nowMs: number): TimeLeft {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, completed: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, completed: false };
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}

interface CountdownBlockProps {
  title: string;
  dateSubtitle: string;
  timeLeft: TimeLeft;
  completedMessage: string;
  theme: 'emerald' | 'burgundy';
  language: Language;
  copy: WeddingCopy;
}

function CountdownBlock({
  title,
  dateSubtitle,
  timeLeft,
  completedMessage,
  theme,
  language,
  copy,
}: CountdownBlockProps) {
  const isUrdu = language === 'ur';
  const frameClass =
    theme === 'emerald'
      ? 'border-[#D6B36A]/70 emerald-velvet-luxury'
      : 'border-[#D6B36A]/75 burgundy-velvet-luxury';
  const unitCellClass =
    theme === 'emerald'
      ? 'border-[#D6B36A]/55 bg-[#061A12]/80 shadow-[inset_0_0_16px_rgba(214,179,106,0.12)]'
      : 'border-[#D6B36A]/55 bg-[#190207]/80 shadow-[inset_0_0_16px_rgba(214,179,106,0.12)]';

  const units = [
    { label: copy.days, value: String(timeLeft.days) },
    { label: copy.hours, value: padTwo(timeLeft.hours) },
    { label: copy.minutes, value: padTwo(timeLeft.minutes) },
    { label: copy.seconds, value: padTwo(timeLeft.seconds) },
  ];

  return (
    <div className={`relative rounded-xl border-2 ${frameClass} p-4 sm:p-8 text-center`}>
      <MughalCornerAccent position="tl" />
      <MughalCornerAccent position="tr" />
      <MughalCornerAccent position="bl" />
      <MughalCornerAccent position="br" />

      <h3
        className={`${
          isUrdu ? 'font-urdu text-2xl text-[#F3D98B]' : 'font-calligraphy text-4xl sm:text-5xl text-gold-foil'
        }`}
      >
        {title}
      </h3>
      <p
        className={`${
          isUrdu ? 'font-urdu text-sm mt-1' : 'font-display text-sm sm:text-base italic mt-1 tracking-wide'
        } text-[#EAD8B5]/90`}
      >
        {dateSubtitle}
      </p>

      {timeLeft.completed ? (
        <div className="mt-6 py-6 px-4 rounded-lg border border-[#D6B36A]/45 bg-black/25">
          <p className={`${isUrdu ? 'font-urdu text-lg' : 'font-display text-xl italic'} text-[#FBF4E6]`}>
            {completedMessage}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-4 gap-1.5 min-[375px]:gap-2.5 sm:gap-3.5" dir="ltr">
          {units.map((unit) => (
            <div
              key={unit.label}
              className={`rounded-lg border ${unitCellClass} py-2.5 px-1 min-[375px]:py-3 sm:py-4 sm:px-2 flex flex-col items-center justify-center min-w-0`}
            >
              <span className="font-display text-lg min-[375px]:text-2xl sm:text-4xl font-semibold text-[#FBF4E6] tabular-nums leading-none">
                {unit.value}
              </span>
              <span
                className={`${
                  isUrdu ? 'font-urdu text-[10px] min-[375px]:text-[11px] sm:text-sm mt-1.5 sm:mt-2' : 'text-[10px] sm:text-xs mt-1.5 sm:mt-2 tracking-wide'
                } text-[#D6B36A] truncate max-w-full`}
              >
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function WeddingCountdowns({ language, copy }: { language: Language; copy: WeddingCopy }) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const isUrdu = language === 'ur';

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mehndiLeft = computeTimeLeft(MEHNDI_TARGET_MS, nowMs);
  const baratLeft = computeTimeLeft(BARAT_TARGET_MS, nowMs);

  return (
    <section
      id="countdown"
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="py-16 sm:py-24 px-4 sm:px-8 max-w-5xl mx-auto"
    >
      <div className="text-center max-w-xl mx-auto mb-10 sm:mb-12">
        <h2
          className={`${
            isUrdu ? 'font-urdu text-3xl sm:text-4xl' : 'font-display text-3xl sm:text-5xl'
          } font-semibold text-[#FBF4E6]`}
          style={{ textWrap: 'balance' }}
        >
          {copy.countdownSectionTitle}
        </h2>
        <GoldFiligreeDivider className="my-4" />
        <p className={`${isUrdu ? 'font-urdu text-base mt-2' : 'text-sm sm:text-base mt-2'} text-[#EAD8B5]/85`}>
          {copy.countdownSectionSubtitle}
        </p>
        <p className="text-xs text-[#D6B36A] mt-2">{copy.countdownTimezoneNote}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <CountdownBlock
          title={copy.countdownMehndiLabel}
          dateSubtitle={`${copy.mehndiDate} · ${copy.mehndiTime}`}
          timeLeft={mehndiLeft}
          completedMessage={copy.countdownCompletedMehndi}
          theme="emerald"
          language={language}
          copy={copy}
        />
        <CountdownBlock
          title={copy.countdownBaratLabel}
          dateSubtitle={`${copy.baratDate} · ${copy.baratTime}`}
          timeLeft={baratLeft}
          completedMessage={copy.countdownCompletedBarat}
          theme="burgundy"
          language={language}
          copy={copy}
        />
      </div>
    </section>
  );
}
