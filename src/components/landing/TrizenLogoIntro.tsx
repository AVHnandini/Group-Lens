import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useAppHooks';

interface TrizenLogoIntroProps {
  onComplete: () => void;
}

const BRAND_LETTERS = 'GroupLens'.split('');

export const TrizenLogoIntro: React.FC<TrizenLogoIntroProps> = ({
  onComplete,
}) => {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [progress, setProgress] = useState(0);

  const finishIntro = (skipImmediately = false) => {
    if (completedRef.current) return;
    completedRef.current = true;
    const tl = timelineRef.current;

    if (skipImmediately && rootRef.current) {
      tl?.kill();
      gsap.to(rootRef.current, {
        yPercent: -100,
        opacity: 0,
        duration: 0.45,
        ease: 'power3.inOut',
        onComplete: () => onCompleteRef.current(),
      });
      return;
    }

    onCompleteRef.current();
  };

  useEffect(() => {
    if (reducedMotion) {
      completedRef.current = true;
      onCompleteRef.current();
      return;
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishIntro(true);
      }
    };
    window.addEventListener('keydown', handleKey);

    const ctx = gsap.context(() => {
      const progressState = { value: 0 };

      const tl = gsap.timeline({
        onComplete: () => finishIntro(false),
      });
      timelineRef.current = tl;

      // Sync 0-100% progress counter smoothly across the ~9.0s reveal window
      gsap.to(progressState, {
        value: 100,
        duration: 8.85,
        ease: 'power1.inOut',
        onUpdate: () => {
          setProgress(Math.round(progressState.value));
        },
      });

      // Phase 1 (0.0s -> 2.4s): Precision geometric crosshairs & optical lens draw
      tl.fromTo(
        '.intro-grid-line',
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.85, stagger: 0.08, ease: 'power3.out' }
      )
        .fromTo(
          '.intro-lens-ring',
          { strokeDashoffset: 260, opacity: 0 },
          { strokeDashoffset: 0, opacity: 1, duration: 1.35, ease: 'power2.inOut' },
          '-=0.5'
        )
        .fromTo(
          '.intro-lens-handle',
          { strokeDashoffset: 80, opacity: 0 },
          { strokeDashoffset: 0, opacity: 1, duration: 0.65, ease: 'power2.out' },
          '-=0.55'
        )
        .fromTo(
          '.intro-lens-core',
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.65, ease: 'back.out(1.8)' },
          '-=0.35'
        )
        .fromTo(
          '.intro-orbit-ring',
          { scale: 0.72, opacity: 0, rotation: -35 },
          { scale: 1, opacity: 1, rotation: 0, duration: 1.1, ease: 'power3.out' },
          '-=0.4'
        )

        // Phase 2 (2.4s -> 5.4s): Masked kinetic wordmark + tagline reveal
        .fromTo(
          '.intro-letter',
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.055,
            ease: 'power4.out',
          },
          '+=0.15'
        )
        .fromTo(
          '.intro-tagline',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
          '-=0.2'
        )

        // Phase 3 (5.4s -> 8.8s): Core message reveal + ambient lens pulse
        .fromTo(
          '.intro-submessage',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
          '+=0.3'
        )
        .to(
          '.intro-orbit-ring',
          { rotation: 90, duration: 2.6, ease: 'sine.inOut' },
          '-=0.5'
        )

        // Phase 4 (8.8s -> 9.85s): Architectural upward curtain exit
        .to('.intro-content-group', {
          y: -26,
          opacity: 0,
          duration: 0.55,
          ease: 'power2.in',
        })
        .to(
          rootRef.current,
          {
            yPercent: -100,
            duration: 0.85,
            ease: 'power4.inOut',
          },
          '-=0.18'
        );
    }, rootRef);

    return () => {
      window.removeEventListener('keydown', handleKey);
      ctx.revert();
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="GroupLens opening brand experience"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050A15] text-white overflow-hidden select-none"
    >
      {/* Subtle architectural dark grid + studio radial glow */}
      <div className="pointer-events-none absolute inset-0 gl-dark-grid opacity-75" />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(38,117,232,0.28),transparent_62%)]"
        aria-hidden="true"
      />

      {/* Top Studio Header Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-6 sm:pt-8">
        <div className="intro-grid-line flex items-center gap-3 text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#65B5FF]">
          <span>GroupLens</span>
          <span className="text-white/30">·</span>
          <span className="text-[#DCEBFF]/80">Sender-First Discovery</span>
        </div>

        <button
          type="button"
          onClick={() => finishIntro(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#0A1730] px-4 py-2 text-xs sm:text-sm font-semibold text-[#DCEBFF] hover:border-[#65B5FF] hover:text-white transition-colors"
        >
          <span>Skip Intro</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Center Kinetic Logo Emblem & Masked Typography */}
      <div className="intro-content-group relative z-10 flex flex-col items-center justify-center px-6 text-center">
        {/* Optical Emblem + Orbiting Halo */}
        <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 mb-8">
          <svg
            viewBox="0 0 180 180"
            className="intro-orbit-ring absolute inset-0 w-full h-full"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="90"
              cy="90"
              r="84"
              stroke="rgba(101, 181, 255, 0.3)"
              strokeWidth="1"
              strokeDasharray="6 8"
            />
            <circle cx="90" cy="6" r="3" fill="#65B5FF" />
            <circle cx="90" cy="174" r="3" fill="#2675E8" />
          </svg>

          <svg
            viewBox="0 0 120 120"
            className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_0_28px_rgba(38,117,232,0.55)]"
            fill="none"
            aria-hidden="true"
          >
            <rect
              className="intro-grid-line"
              x="10"
              y="10"
              width="100"
              height="100"
              rx="26"
              fill="#0C1C3D"
              stroke="rgba(101,181,255,0.45)"
              strokeWidth="1.5"
            />
            <circle
              className="intro-lens-ring"
              cx="54"
              cy="54"
              r="24"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeDasharray="260"
              strokeDashoffset="260"
            />
            <path
              className="intro-lens-handle"
              d="M72 72L92 92"
              stroke="#65B5FF"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="80"
              strokeDashoffset="80"
            />
            <circle
              className="intro-lens-core"
              cx="54"
              cy="54"
              r="8.5"
              fill="#2675E8"
              stroke="#65B5FF"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Masked Kinetic Wordmark */}
        <h2 className="overflow-hidden py-1 flex items-center justify-center text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight">
          {BRAND_LETTERS.map((char, index) => (
            <span
              key={`${char}-${index}`}
              className={`intro-letter inline-block ${
                index >= 5 ? 'text-[#65B5FF]' : 'text-white'
              }`}
            >
              {char}
            </span>
          ))}
        </h2>

        <p className="intro-tagline mt-4 text-lg sm:text-2xl font-bold tracking-tight text-[#DCEBFF]">
          See Everything. Find Anything.
        </p>

        <p className="intro-submessage mt-3 max-w-xl text-sm sm:text-base text-[#94B3DB] leading-relaxed">
          Remember who shared it. Find everything across your authorized
          WhatsApp group exports.
        </p>
      </div>

      {/* Bottom Hairline Progress & Counter */}
      <div className="relative z-10 px-6 sm:px-10 pb-8 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-[#94B3DB] tabular-nums">
          <span>Preparing Interactive Discovery Studio</span>
          <span className="text-[#65B5FF] font-bold">{progress}%</span>
        </div>
        <div className="h-[2px] w-full bg-white/10 overflow-hidden rounded-full">
          <div
            className="h-full bg-gradient-to-r from-[#2675E8] to-[#65B5FF] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
