import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Compass, Eye } from 'lucide-react';
import { DEMO_MEMBERS, DEMO_SHARED_ITEMS } from '../../data/demoData';
import { useReducedMotion } from '../../hooks/useAppHooks';
import { ContentType, SharedItem } from '../../types/domain';
import { CONTENT_TYPE_META, ContentTypeIcon } from '../common/ContentTypeIcon';
import { ThreeHeroField } from './ThreeHeroField';
import { ThreeHeroSculpture } from './ThreeHeroSculpture';

interface HeroLensSectionProps {
  onPreviewItem: (item: SharedItem) => void;
  introComplete: boolean;
}

const HERO_SENDERS = [
  DEMO_MEMBERS.find((m) => m.id === 'mem-ananya')!,
  DEMO_MEMBERS.find((m) => m.id === 'mem-rohan')!,
  DEMO_MEMBERS.find((m) => m.id === 'mem-meera')!,
];

const TYPE_TABS: Array<{ type: ContentType; label: string }> = [
  { type: 'pdf', label: 'PDF' },
  { type: 'image', label: 'Images' },
  { type: 'video', label: 'Videos' },
  { type: 'document', label: 'Docs' },
  { type: 'link', label: 'Links' },
];

const HERO_METRICS = [
  { target: 4, label: 'Curated Group Workspaces', suffix: '' },
  { target: 103, label: 'Shared Items Indexed', suffix: '' },
  { target: 5, label: 'Media & Document Types', suffix: '' },
  { target: 100, label: 'User-Controlled Exports', suffix: '%' },
];

const MARQUEE_ITEMS = [
  'Ananya Sharma · Q4_Onboarding_Friction_Audit_v3.pdf',
  'Rohan Kulkarni · Whiteboard_System_Architecture_09.jpg',
  'Meera Nair · Discovery_Flow_Walkthrough.mp4',
  'Kabir Verma · Design_System_Token_Spec.docx',
  'Ananya Sharma · figma.com/file/discovery-filter-kit-v4',
  'Rohan Kulkarni · API_Gateway_Benchmark_Deck.pdf',
];

export const HeroLensSection: React.FC<HeroLensSectionProps> = ({
  onPreviewItem,
  introComplete,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [focusedMemberId, setFocusedMemberId] = useState<string>('mem-ananya');
  const [activeType, setActiveType] = useState<ContentType>('pdf');
  const [metricValues, setMetricValues] = useState<number[]>(
    HERO_METRICS.map((m) => (reducedMotion ? m.target : 0))
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const stageFloatY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  useEffect(() => {
    if (!introComplete) return;
    if (reducedMotion) {
      setMetricValues(HERO_METRICS.map((m) => m.target));
      return;
    }

    const counters = HERO_METRICS.map((m) => ({ val: 0, target: m.target }));
    const anim = gsap.to(counters, {
      val: (idx: number) => counters[idx].target,
      duration: 1.35,
      ease: 'power3.out',
      onUpdate: () => {
        setMetricValues(counters.map((c) => Math.round(c.val)));
      },
    });

    return () => {
      anim.kill();
    };
  }, [introComplete, reducedMotion]);

  const focusedMember =
    HERO_SENDERS.find((m) => m.id === focusedMemberId) ?? HERO_SENDERS[0];

  const activeAsset =
    DEMO_SHARED_ITEMS.find(
      (item) => item.memberId === focusedMember.id && item.type === activeType
    ) ??
    DEMO_SHARED_ITEMS.find((item) => item.type === activeType) ??
    DEMO_SHARED_ITEMS[0];

  const activeMeta = CONTENT_TYPE_META[activeAsset.type];

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#050A15] text-white border-b border-white/10"
    >
      {/* Full-bleed Three.js 3D Wave Lattice Background */}
      <ThreeHeroField />

      {/* Crisp radial studio tint (no heavy blur over WebGL) */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(38,117,232,0.22),transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Column: Kinetic Headline, Narrative & Animated Proof Metrics */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-sm sm:text-base font-bold text-[#65B5FF]">
              See Everything. Find Anything.
            </p>

            <h1 className="gl-hero-title font-extrabold text-white">
              Your Groups Share Everything.{' '}
              <span className="text-[#65B5FF]">Now Find Anything.</span>
            </h1>

            <p className="gl-body-copy text-[#DCEBFF] max-w-xl font-medium">
              Important files, photos and links disappear inside endless group
              conversations. GroupLens helps you find exactly what matters — by
              the person who shared it.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/discover"
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#2675E8] px-6 py-3.5 text-base font-semibold text-white hover:bg-[#65B5FF] hover:text-[#050A15] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Start Exploring</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#0A1730] px-6 py-3.5 text-base font-semibold text-white hover:border-[#65B5FF] hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Discover How It Works</span>
              </a>
            </div>

            <p className="text-xs sm:text-sm text-[#94B3DB]">
              Remember who shared it. Find everything. Works with authorized
              WhatsApp exports — no live sync or database scraping.
            </p>

            {/* Animated Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
              {HERO_METRICS.map((metric, idx) => (
                <div key={metric.label} className="space-y-1">
                  <p className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    {metricValues[idx] < 10 && metric.target < 10
                      ? `0${metricValues[idx]}`
                      : metricValues[idx]}
                    <span className="text-[#65B5FF]">{metric.suffix}</span>
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#94B3DB] leading-snug">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Interactive Three.js 3D Discovery Crystal Stage */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 20 }}
            animate={
              introComplete
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.96, y: 20 }
            }
            transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            style={reducedMotion ? undefined : { y: stageFloatY }}
            className="lg:col-span-6 space-y-3"
          >
            <div className="rounded-3xl border border-white/15 bg-[#0A1730]/95 p-4 sm:p-5 shadow-[0_28px_70px_-24px_rgba(38,117,232,0.45)] space-y-3.5">
              {/* Top Sender Selector Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#DCEBFF]">
                  <Compass className="w-4 h-4 text-[#65B5FF]" aria-hidden="true" />
                  <span>3D Discovery Lens · Product & UX Cohort</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {HERO_SENDERS.map((sender) => {
                    const active = sender.id === focusedMember.id;
                    return (
                      <button
                        key={sender.id}
                        type="button"
                        onClick={() => setFocusedMemberId(sender.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#2675E8] text-white'
                            : 'bg-[#050A15] border border-white/15 text-[#94B3DB] hover:text-white'
                        }`}
                      >
                        {sender.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Three.js 3D Optical Crystal & Clickable Orbiting Formats */}
              <ThreeHeroSculpture
                activeType={activeType}
                onSelectType={setActiveType}
              />

              {/* Synced Format Selector Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {TYPE_TABS.map((tab) => {
                    const active = tab.type === activeType;
                    return (
                      <button
                        key={tab.type}
                        type="button"
                        onClick={() => setActiveType(tab.type)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#65B5FF] text-[#050A15]'
                            : 'bg-[#050A15] border border-white/15 text-[#DCEBFF] hover:border-[#65B5FF]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-semibold text-[#94B3DB]">
                  Sender: {focusedMember.name}
                </span>
              </div>

              {/* Live Extracted Asset Card synchronized with 3D Sculpture */}
              <button
                type="button"
                onClick={() => onPreviewItem(activeAsset)}
                className="w-full text-left rounded-2xl border border-white/15 bg-[#050A15] p-3.5 hover:border-[#65B5FF] transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activeMeta.bgClass} ${activeMeta.colorClass}`}
                  >
                    <ContentTypeIcon type={activeAsset.type} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-white truncate">
                      {activeAsset.title}
                    </p>
                    <p className="text-[11px] text-[#94B3DB] truncate tabular-nums">
                      Shared by {activeAsset.memberName} · {activeMeta.label} ·{' '}
                      {activeAsset.fileSizeLabel}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#65B5FF] shrink-0">
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Preview
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Kinetic Infinite Discovery Stream Marquee */}
      <div className="relative z-10 border-t border-white/10 bg-[#071124] py-3.5 overflow-hidden">
        <div className="animate-marquee items-center gap-8 text-xs sm:text-sm font-semibold text-[#94B3DB]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((entry, idx) => (
            <span
              key={`${entry}-${idx}`}
              className="inline-flex items-center gap-3 whitespace-nowrap shrink-0"
            >
              <span className="text-[#65B5FF]">/</span>
              <span>{entry}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
