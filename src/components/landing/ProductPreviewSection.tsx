import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Eye, Search, Users } from 'lucide-react';
import { DEMO_GROUPS } from '../../data/demoData';
import { useReducedMotion } from '../../hooks/useAppHooks';
import { groupLensService } from '../../services/groupLensService';
import { ContentType, SharedItem } from '../../types/domain';
import { formatShortDate } from '../../utils/formatters';
import { BrandMark } from '../common/BrandMark';
import { CONTENT_TYPE_META, ContentTypeIcon } from '../common/ContentTypeIcon';

interface ProductPreviewSectionProps {
  onPreviewItem: (item: SharedItem) => void;
}

type PreviewFilter = 'all' | 'documents' | 'image' | 'video' | 'link';

const FILTER_OPTIONS: Array<{ value: PreviewFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'documents', label: 'Documents' },
  { value: 'image', label: 'Images' },
  { value: 'video', label: 'Videos' },
  { value: 'link', label: 'Links' },
];

export const ProductPreviewSection: React.FC<ProductPreviewSectionProps> = ({
  onPreviewItem,
}) => {
  const reducedMotion = useReducedMotion();
  const [groupId, setGroupId] = useState<string>('grp-product-cohort');
  const [memberId, setMemberId] = useState<string>('mem-ananya');
  const [filter, setFilter] = useState<PreviewFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const groupMembers = useMemo(
    () => groupLensService.getMembersByGroup(groupId),
    [groupId]
  );

  const selectedGroup = DEMO_GROUPS.find((g) => g.id === groupId) ?? DEMO_GROUPS[0];
  const selectedMember =
    groupMembers.find((m) => m.id === memberId) ?? groupMembers[0];

  const handleGroupChange = (nextGroupId: string) => {
    setGroupId(nextGroupId);
    const nextMembers = groupLensService.getMembersByGroup(nextGroupId);
    setMemberId(nextMembers[0]?.id ?? 'all');
  };

  const results = useMemo(() => {
    const base = groupLensService.discoverContent({
      groupId,
      memberId: selectedMember?.id ?? 'all',
      query: searchQuery,
      sort: 'newest',
    });
    if (filter === 'all') return base;
    if (filter === 'documents') {
      return base.filter((i) => i.type === 'pdf' || i.type === 'document');
    }
    return base.filter((i) => i.type === (filter as ContentType));
  }, [groupId, selectedMember?.id, searchQuery, filter]);

  return (
    <section
      id="preview"
      className="py-16 lg:py-24 bg-white border-b border-[#DCEBFF]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-bold text-[#2675E8]">
              Interactive Product Preview
            </p>
            <h2 className="gl-section-title font-extrabold text-[#123B75]">
              Explore the GroupLens workspace live
            </h2>
          </div>
          <Link
            to="/discover"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2675E8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <span>Open Full Discovery Page</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </motion.div>

        {/* Realistic Application Shell Preview */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#DCEBFF] bg-[#F4F8FF] overflow-hidden shadow-[0_24px_60px_-28px_rgba(18,59,117,0.18)]"
        >
          {/* Preview Window Header & Group Selector */}
          <div className="bg-white border-b border-[#DCEBFF] px-5 sm:px-7 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-extrabold text-[#123B75] shrink-0">
              <BrandMark size={24} />
              <span>GroupLens Workspace Preview</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {DEMO_GROUPS.map((grp) => {
                const active = grp.id === groupId;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => handleGroupChange(grp.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#123B75] border-[#123B75] text-white'
                        : 'bg-[#F4F8FF] border-[#DCEBFF] text-[#52647B] hover:text-[#123B75] hover:border-[#2675E8]'
                    }`}
                  >
                    {grp.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Member Sidebar + Content Discovery Main Area */}
          <div className="grid lg:grid-cols-12">
            {/* Member Sidebar */}
            <aside className="lg:col-span-4 xl:col-span-3 bg-white/85 border-b lg:border-b-0 lg:border-r border-[#DCEBFF] p-5 space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#123B75]">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#2675E8]" aria-hidden="true" />
                  Group Members
                </span>
                <span className="text-[#52647B] tabular-nums">
                  {groupMembers.length} profiles
                </span>
              </div>

              <div className="space-y-2">
                {groupMembers.map((mem) => {
                  const active = mem.id === selectedMember?.id;
                  return (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => setMemberId(mem.id)}
                      className={`w-full text-left rounded-xl border p-3 transition-colors flex items-center justify-between gap-2.5 ${
                        active
                          ? 'bg-[#2675E8] border-[#2675E8] text-white'
                          : 'bg-white border-[#DCEBFF] text-[#172B4D] hover:border-[#2675E8]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            active
                              ? 'bg-white text-[#2675E8]'
                              : 'text-white'
                          }`}
                          style={active ? undefined : { backgroundColor: mem.avatarColor }}
                        >
                          {mem.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold truncate">
                            {mem.name}
                          </p>
                          <p
                            className={`text-[11px] truncate ${
                              active ? 'text-[#DCEBFF]' : 'text-[#52647B]'
                            }`}
                          >
                            {mem.role}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold tabular-nums shrink-0 ${
                          active ? 'text-white' : 'text-[#2675E8]'
                        }`}
                      >
                        {mem.sharedCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Sender Profile + Search + Filters + Shared Content List */}
            <div className="lg:col-span-8 xl:col-span-9 p-5 sm:p-7 space-y-5">
              {/* Sender Profile Card */}
              {selectedMember && (
                <div className="rounded-2xl border border-[#DCEBFF] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white"
                      style={{ backgroundColor: selectedMember.avatarColor }}
                    >
                      {selectedMember.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-base font-extrabold text-[#123B75] truncate">
                        {selectedMember.name}
                      </p>
                      <p className="text-xs text-[#52647B] truncate">
                        {selectedMember.role} · {selectedGroup.name}
                      </p>
                      <p className="text-xs text-[#52647B] line-clamp-1 mt-1">
                        {selectedMember.bio}
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-xs font-semibold text-[#52647B]">
                      Indexed Assets
                    </p>
                    <p className="text-xl font-extrabold text-[#2675E8] tabular-nums">
                      {selectedMember.sharedCount}
                    </p>
                  </div>
                </div>
              )}

              {/* Search & Content Filters */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#52647B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search files, photos, videos, or links..."
                    aria-label="Search preview content"
                    className="w-full rounded-xl border border-[#DCEBFF] bg-white pl-10 pr-4 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B] focus:border-[#2675E8] focus:outline-none"
                  />
                </div>

                <div className="inline-flex flex-wrap gap-1 rounded-xl bg-white p-1 border border-[#DCEBFF]">
                  {FILTER_OPTIONS.map((opt) => {
                    const active = filter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFilter(opt.value)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#2675E8] text-white'
                            : 'text-[#52647B] hover:text-[#123B75]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shared Items Output */}
              {results.length === 0 ? (
                <div className="rounded-2xl border border-[#DCEBFF] bg-white p-8 text-center space-y-2">
                  <p className="text-sm font-bold text-[#172B4D]">
                    No items match this filter
                  </p>
                  <p className="text-xs text-[#52647B]">
                    Try switching to All or clearing the search box.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('all');
                      setSearchQuery('');
                    }}
                    className="mt-2 rounded-xl bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Reset Preview Filters
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {results.map((item) => {
                    const meta = CONTENT_TYPE_META[item.type];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onPreviewItem(item)}
                        className="w-full text-left rounded-2xl border border-[#DCEBFF] bg-white p-4 hover:border-[#2675E8] transition-all duration-150 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          {item.thumbnailUrl ? (
                            <img
                              src={item.thumbnailUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-12 w-14 rounded-xl object-cover border border-[#DCEBFF] shrink-0"
                            />
                          ) : (
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.bgClass} ${meta.colorClass}`}
                            >
                              <ContentTypeIcon
                                type={item.type}
                                className="w-5 h-5"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#172B4D] truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#52647B] truncate tabular-nums mt-0.5">
                              {meta.label} · {item.filename} ·{' '}
                              {formatShortDate(item.timestamp)} ·{' '}
                              {item.fileSizeLabel}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2675E8] shrink-0">
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
