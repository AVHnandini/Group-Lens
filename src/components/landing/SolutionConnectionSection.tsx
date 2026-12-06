import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Eye } from 'lucide-react';
import { DEMO_MEMBERS, DEMO_SHARED_ITEMS } from '../../data/demoData';
import { useReducedMotion } from '../../hooks/useAppHooks';
import { SharedItem } from '../../types/domain';
import { formatShortDate } from '../../utils/formatters';
import { CONTENT_TYPE_META, ContentTypeIcon } from '../common/ContentTypeIcon';

interface SolutionConnectionSectionProps {
  onPreviewItem: (item: SharedItem) => void;
}

const SHOWCASE_MEMBERS = [
  DEMO_MEMBERS.find((m) => m.id === 'mem-ananya')!,
  DEMO_MEMBERS.find((m) => m.id === 'mem-rohan')!,
  DEMO_MEMBERS.find((m) => m.id === 'mem-meera')!,
  DEMO_MEMBERS.find((m) => m.id === 'mem-kabir')!,
];

export const SolutionConnectionSection: React.FC<SolutionConnectionSectionProps> = ({
  onPreviewItem,
}) => {
  const reducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>('mem-ananya');

  const selectedMember =
    SHOWCASE_MEMBERS.find((m) => m.id === selectedId) ?? SHOWCASE_MEMBERS[0];

  const memberAssets = DEMO_SHARED_ITEMS.filter(
    (item) => item.memberId === selectedMember.id
  );

  return (
    <section className="py-16 lg:py-24 bg-[#123B75] text-white border-b border-white/10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-bold text-[#65B5FF]">
              Sender-First Architecture
            </p>
            <h2 className="gl-section-title font-extrabold text-white">
              Find it by who shared it.
            </h2>
          </div>
          <p className="gl-body-copy text-[#DCEBFF] max-w-xl">
            GroupLens indexes your authorized group export around contributor
            identity. Pick a person and instantly view every PDF, photo, video,
            document, and link they shared.
          </p>
        </motion.div>

        {/* Interactive Sender -> Content Connector Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Sender Profile Selector List */}
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold text-[#65B5FF] pb-1">
              1. Select a group member
            </p>
            {SHOWCASE_MEMBERS.map((member) => {
              const active = member.id === selectedMember.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => setSelectedId(member.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all duration-200 flex items-center justify-between gap-4 ${
                    active
                      ? 'bg-white text-[#172B4D] border-white shadow-xl'
                      : 'bg-white/5 text-white border-white/15 hover:bg-white/10 hover:border-[#65B5FF]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-base font-bold truncate">
                        {member.name}
                      </p>
                      <p
                        className={`text-xs truncate ${
                          active ? 'text-[#52647B]' : 'text-[#DCEBFF]/80'
                        }`}
                      >
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-extrabold tabular-nums ${
                        active ? 'text-[#2675E8]' : 'text-[#65B5FF]'
                      }`}
                    >
                      {member.sharedCount} items
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center SVG Connector Visual on Desktop */}
          <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
            <svg
              viewBox="0 0 64 280"
              className="w-16 h-64 text-[#65B5FF]"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 140 C 32 140, 32 36, 60 36"
                stroke="currentColor"
                strokeWidth="2"
                strokeOpacity="0.6"
              />
              <path
                d="M4 140 C 32 140, 32 105, 60 105"
                stroke="currentColor"
                strokeWidth="2"
                strokeOpacity="0.85"
              />
              <path
                d="M4 140 C 32 140, 32 175, 60 175"
                stroke="currentColor"
                strokeWidth="2"
                strokeOpacity="0.85"
              />
              <path
                d="M4 140 C 32 140, 32 244, 60 244"
                stroke="currentColor"
                strokeWidth="2"
                strokeOpacity="0.6"
              />
              <circle cx="4" cy="140" r="4" fill="#65B5FF" />
              <circle cx="60" cy="36" r="3" fill="#65B5FF" />
              <circle cx="60" cy="105" r="3" fill="#65B5FF" />
              <circle cx="60" cy="175" r="3" fill="#65B5FF" />
              <circle cx="60" cy="244" r="3" fill="#65B5FF" />
            </svg>
          </div>

          {/* Right: Connected Shared Content */}
          <div className="lg:col-span-6 rounded-3xl bg-white text-[#172B4D] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCEBFF] pb-4">
              <div>
                <p className="text-xs font-bold text-[#2675E8]">
                  2. Connected Shared Content
                </p>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#123B75]">
                  Everything shared by {selectedMember.name}
                </h3>
              </div>
              <Link
                to={`/discover?group=${selectedMember.groupId}&member=${selectedMember.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2675E8] hover:text-[#123B75] whitespace-nowrap"
              >
                <span>Open in Discovery</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-2.5 flex-1">
              {memberAssets.map((item) => {
                const meta = CONTENT_TYPE_META[item.type];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPreviewItem(item)}
                    className="w-full text-left rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-3.5 hover:border-[#2675E8] hover:bg-white transition-all duration-150 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.bgClass} ${meta.colorClass}`}
                      >
                        <ContentTypeIcon type={item.type} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#172B4D] truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#52647B] tabular-nums truncate">
                          {meta.label} · {formatShortDate(item.timestamp)} ·{' '}
                          {item.fileSizeLabel}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2675E8] shrink-0">
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      Preview
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
