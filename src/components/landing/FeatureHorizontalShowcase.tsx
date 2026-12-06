import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  Link2,
  UserCheck,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useAppHooks';
import { PerspectiveTiltCard } from './PerspectiveTiltCard';

interface FeatureItem {
  num: string;
  title: string;
  summary: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
  previewType: 'sender' | 'document' | 'media' | 'link' | 'group' | 'library';
}

const FEATURES: FeatureItem[] = [
  {
    num: '01',
    title: 'Sender Discovery',
    summary:
      'Filter any imported group export by the teammate, mentor, or classmate who posted it.',
    detail: 'Stops chronological scrolling when you remember who sent a file.',
    icon: UserCheck,
    previewType: 'sender',
  },
  {
    num: '02',
    title: 'Document Discovery',
    summary:
      'Surface PDFs, slide decks, spreadsheets, and Word specs alongside the original chat caption.',
    detail: 'Search filenames, page counts, and surrounding message context.',
    icon: FileText,
    previewType: 'document',
  },
  {
    num: '03',
    title: 'Photo and Video Discovery',
    summary:
      'Browse whiteboard snapshots, prototype captures, and recorded walkthrough videos in clean galleries.',
    detail: 'Inspect media previews without losing the sender context.',
    icon: ImageIcon,
    previewType: 'media',
  },
  {
    num: '04',
    title: 'Link Discovery',
    summary:
      'Collect every Figma prototype, GitHub doc, and research citation dropped across months of chat.',
    detail: 'Grouped by contributor and domain for fast reference.',
    icon: Link2,
    previewType: 'link',
  },
  {
    num: '05',
    title: 'Group-Based Search',
    summary:
      'Scope discovery to a single cohort, capstone team, or founder community—or query across all imports.',
    detail: 'Dedicated member rosters and activity logs per workspace.',
    icon: FolderKanban,
    previewType: 'group',
  },
  {
    num: '06',
    title: 'Organized Content Library',
    summary:
      'Browse a unified archive structured by member, asset type, export date, and file size.',
    detail: 'Built cleanly for future Spring Boot + PostgreSQL indexing.',
    icon: Layers,
    previewType: 'library',
  },
];

export const FeatureHorizontalShowcase: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToFeature = (idx: number) => {
    const bounded = Math.max(0, Math.min(FEATURES.length - 1, idx));
    setActiveIndex(bounded);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[bounded] as HTMLElement | undefined;
    if (card) {
      track.scrollTo({
        left: card.offsetLeft - 16,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <section
      id="features"
      className="py-16 lg:py-24 bg-[#F4F8FF] border-b border-[#DCEBFF]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header + Controls */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-bold text-[#2675E8]">
              Core Platform Capabilities
            </p>
            <h2 className="gl-section-title font-extrabold text-[#123B75]">
              Six ways GroupLens surfaces what matters
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToFeature(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous feature card"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCEBFF] bg-white text-[#123B75] hover:border-[#2675E8] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold text-[#123B75] tabular-nums px-1">
              0{activeIndex + 1} / 0{FEATURES.length}
            </span>
            <button
              type="button"
              onClick={() => scrollToFeature(activeIndex + 1)}
              disabled={activeIndex === FEATURES.length - 1}
              aria-label="Next feature card"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCEBFF] bg-white text-[#123B75] hover:border-[#2675E8] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>

        {/* Interactive Index Bar */}
        <div className="flex flex-wrap gap-2">
          {FEATURES.map((feat, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={feat.num}
                type="button"
                onClick={() => scrollToFeature(idx)}
                className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'bg-[#2675E8] border-[#2675E8] text-white'
                    : 'bg-white border-[#DCEBFF] text-[#52647B] hover:border-[#2675E8] hover:text-[#123B75]'
                }`}
              >
                {feat.num} {feat.title}
              </button>
            );
          })}
        </div>

        {/* Horizontal Slider Showcase with 3D Perspective Tilt */}
        <div
          ref={trackRef}
          className="no-scrollbar flex gap-6 overflow-x-auto snap-x snap-mandatory py-2 -mx-2 px-2"
        >
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            const isSelected = idx === activeIndex;

            return (
              <PerspectiveTiltCard
                key={feat.num}
                maxTilt={6}
                onClick={() => setActiveIndex(idx)}
                className={`snap-start shrink-0 w-[86vw] sm:w-[430px] lg:w-[460px] rounded-3xl border bg-white p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#2675E8] shadow-[0_18px_40px_-20px_rgba(38,117,232,0.32)]'
                    : 'border-[#DCEBFF] hover:border-[#65B5FF]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#2675E8] tabular-nums">
                      {feat.num}.
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F8FF] border border-[#DCEBFF] text-[#2675E8]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  </div>

                  <h3 className="gl-feature-title font-extrabold text-[#123B75]">
                    {feat.title}
                  </h3>

                  <p className="text-base text-[#52647B] leading-relaxed">
                    {feat.summary}
                  </p>
                </div>

                {/* Bespoke mini visual inside each horizontal feature card */}
                <div className="rounded-2xl border border-[#DCEBFF] bg-[#F4F8FF] p-4 space-y-2.5">
                  {feat.previewType === 'media' ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <img
                        src="/src/assets/images/demo_photo_whiteboard_1796537704791.jpg"
                        alt="Whiteboard photo asset"
                        referrerPolicy="no-referrer"
                        className="h-20 w-full rounded-xl object-cover border border-[#DCEBFF]"
                      />
                      <img
                        src="/src/assets/images/demo_video_walkthrough_1796537705727.jpg"
                        alt="Video walkthrough asset"
                        referrerPolicy="no-referrer"
                        className="h-20 w-full rounded-xl object-cover border border-[#DCEBFF]"
                      />
                    </div>
                  ) : feat.previewType === 'sender' ? (
                    <div className="flex items-center justify-between gap-3 bg-white rounded-xl border border-[#DCEBFF] p-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2675E8] text-xs font-bold text-white">
                          AS
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#172B4D]">
                            Ananya Sharma
                          </p>
                          <p className="text-[11px] text-[#52647B]">
                            5 shared files & links
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#2675E8]">
                        Selected
                      </span>
                    </div>
                  ) : feat.previewType === 'document' ? (
                    <div className="bg-white rounded-xl border border-[#DCEBFF] p-3 space-y-1">
                      <p className="text-xs font-bold text-[#172B4D] truncate">
                        Q4_Onboarding_Friction_Audit_v3.pdf
                      </p>
                      <p className="text-[11px] text-[#52647B] tabular-nums">
                        18 pages · 4.8 MB · Ananya Sharma
                      </p>
                    </div>
                  ) : feat.previewType === 'link' ? (
                    <div className="bg-white rounded-xl border border-[#DCEBFF] p-3 space-y-1">
                      <p className="text-xs font-bold text-[#2675E8] truncate">
                        figma.com/file/discovery-filter-kit-v4
                      </p>
                      <p className="text-[11px] text-[#52647B]">
                        Shared inside Product & UX Cohort
                      </p>
                    </div>
                  ) : feat.previewType === 'group' ? (
                    <div className="bg-white rounded-xl border border-[#DCEBFF] p-3 flex items-center justify-between text-xs">
                      <span className="font-bold text-[#123B75]">
                        Final Year Capstone Team
                      </span>
                      <span className="text-[#52647B] tabular-nums">
                        12 members · 7 items
                      </span>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-[#DCEBFF] p-3 flex items-center justify-between text-xs tabular-nums">
                      <span className="font-bold text-[#123B75]">
                        28 Organized Assets
                      </span>
                      <span className="text-[#2675E8] font-semibold">
                        5 Asset Formats
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-[#52647B]">{feat.detail}</p>
                </div>
              </PerspectiveTiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
