import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Compass,
  Eye,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useAppHooks';
import { AppLayout } from '../components/layout/AppLayout';
import { groupLensService } from '../services/groupLensService';
import { ContentType, SharedItem, SortOption } from '../types/domain';
import { formatShortDate, formatTimestamp } from '../utils/formatters';
import { ContentPreviewModal } from '../components/discovery/ContentPreviewModal';
import {
  CONTENT_TYPE_META,
  ContentTypeIcon,
} from '../components/common/ContentTypeIcon';

const TYPE_TABS: Array<{ value: ContentType | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pdf', label: 'PDF' },
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
  { value: 'document', label: 'Document' },
  { value: 'link', label: 'Link' },
];

export const DiscoverPage: React.FC = () => {
  useDocumentTitle('Discover by Sender — GroupLens');
  const [searchParams, setSearchParams] = useSearchParams();

  const groups = useMemo(() => groupLensService.getGroups(), []);

  const initialGroup = searchParams.get('group') || 'grp-product-cohort';
  const initialMember = searchParams.get('member') || 'mem-ananya';
  const initialQuery = searchParams.get('q') || '';

  const savedPrefs = useMemo(() => groupLensService.getSavedPreferences(), []);
  const showContext =
    savedPrefs?.showContext !== undefined ? Boolean(savedPrefs.showContext) : true;
  const initialSort =
    savedPrefs?.defaultSort === 'oldest' ||
    savedPrefs?.defaultSort === 'title-asc' ||
    savedPrefs?.defaultSort === 'size-desc' ||
    savedPrefs?.defaultSort === 'newest'
      ? (savedPrefs.defaultSort as SortOption)
      : 'newest';

  const [selectedGroupId, setSelectedGroupId] = useState<string>(initialGroup);
  const [selectedMemberId, setSelectedMemberId] = useState<string>(initialMember);
  const [memberSearch, setMemberSearch] = useState('');
  const [contentType, setContentType] = useState<ContentType | 'all'>('all');
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [previewItem, setPreviewItem] = useState<SharedItem | null>(null);

  // Sync URL query params if navigated into Discover with ?q= or ?group=&member=
  useEffect(() => {
    const paramQ = searchParams.get('q');
    const paramGroup = searchParams.get('group');
    const paramMember = searchParams.get('member');
    if (paramGroup) setSelectedGroupId(paramGroup);
    if (paramMember) setSelectedMemberId(paramMember);
    if (paramQ !== null) setQuery(paramQ);
  }, [searchParams]);

  // Members belonging to selected group (or all groups)
  const membersInGroup = useMemo(() => {
    const base =
      selectedGroupId === 'all'
        ? groupLensService.getAllMembers()
        : groupLensService.getMembersByGroup(selectedGroupId);
    const q = memberSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)
    );
  }, [selectedGroupId, memberSearch]);

  // Ensure selectedMemberId remains valid when switching groups
  const handleSelectGroup = (nextGroupId: string) => {
    setSelectedGroupId(nextGroupId);
    if (nextGroupId === 'all') {
      setSelectedMemberId('all');
      setSearchParams({ group: 'all', member: 'all' });
      return;
    }
    const nextMembers = groupLensService.getMembersByGroup(nextGroupId);
    const firstMemberId = nextMembers[0]?.id ?? 'all';
    setSelectedMemberId(firstMemberId);
    setSearchParams({ group: nextGroupId, member: firstMemberId });
  };

  const handleSelectMember = (memberId: string) => {
    setSelectedMemberId(memberId);
    setSearchParams({ group: selectedGroupId, member: memberId });
  };

  // Base results before contentType filter (for accurate tab counts)
  const baseResultsForCounts = useMemo(
    () =>
      groupLensService.discoverContent({
        groupId: selectedGroupId,
        memberId: selectedMemberId,
        type: 'all',
        query,
        sort,
      }),
    [selectedGroupId, selectedMemberId, query, sort]
  );

  const typeCounts = useMemo(() => {
    const counts: Record<ContentType | 'all', number> = {
      all: baseResultsForCounts.length,
      pdf: 0,
      image: 0,
      video: 0,
      document: 0,
      link: 0,
    };
    baseResultsForCounts.forEach((item) => {
      counts[item.type] += 1;
    });
    return counts;
  }, [baseResultsForCounts]);

  const results = useMemo(
    () =>
      groupLensService.discoverContent({
        groupId: selectedGroupId,
        memberId: selectedMemberId,
        type: contentType,
        query,
        sort,
      }),
    [selectedGroupId, selectedMemberId, contentType, query, sort]
  );

  const activeGroup = groups.find((g) => g.id === selectedGroupId);
  const activeMember = membersInGroup.find((m) => m.id === selectedMemberId);

  const handleResetFilters = () => {
    setContentType('all');
    setQuery('');
    setSort('newest');
  };

  return (
    <AppLayout
      title="Discovery Workspace"
      breadcrumb="Remember who shared it · Find everything"
    >
      <div className="space-y-6">
        {/* Step 1: Group Selector Strip */}
        <section
          aria-label="Select group"
          className="rounded-2xl border border-[#DCEBFF] bg-white p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#2675E8]">
              Step 1 · Select WhatsApp Group Export
            </p>
            <p className="text-xs text-[#52647B] tabular-nums">
              {activeGroup
                ? `${activeGroup.memberCount} members · Exported ${formatShortDate(
                    activeGroup.lastExportedAt
                  )}`
                : 'Searching across all 4 imported groups'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSelectGroup('all')}
              className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedGroupId === 'all'
                  ? 'bg-[#123B75] border-[#123B75] text-white'
                  : 'bg-[#F4F8FF] border-[#DCEBFF] text-[#172B4D] hover:border-[#2675E8]'
              }`}
            >
              All Groups
            </button>
            {groups.map((grp) => {
              const active = grp.id === selectedGroupId;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => handleSelectGroup(grp.id)}
                  className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#2675E8] border-[#2675E8] text-white'
                      : 'bg-[#F4F8FF] border-[#DCEBFF] text-[#172B4D] hover:border-[#2675E8]'
                  }`}
                >
                  {grp.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Main 2-Column Discovery Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Step 2: Member Rail */}
          <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-[#DCEBFF] bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#2675E8]">
                Step 2 · Choose Member
              </p>
              <span className="text-xs text-[#52647B] tabular-nums">
                {membersInGroup.length} listed
              </span>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[#52647B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Find sender..."
                aria-label="Filter members in selected group"
                className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-9 pr-3 py-2 text-xs sm:text-sm text-[#172B4D] placeholder:text-[#52647B] focus:bg-white focus:border-[#2675E8] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => handleSelectMember('all')}
                className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-colors flex items-center justify-between gap-2 ${
                  selectedMemberId === 'all'
                    ? 'bg-[#123B75] border-[#123B75] text-white'
                    : 'bg-[#F4F8FF] border-[#DCEBFF] text-[#172B4D] hover:border-[#2675E8]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                  <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                  All Members
                </span>
                <span className="text-xs opacity-80 tabular-nums">
                  {activeGroup ? activeGroup.totalItems : 28}
                </span>
              </button>

              {membersInGroup.map((member) => {
                const active = member.id === selectedMemberId;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleSelectMember(member.id)}
                    className={`w-full text-left rounded-xl border p-3 transition-colors flex items-center justify-between gap-2.5 ${
                      active
                        ? 'bg-[#2675E8] border-[#2675E8] text-white'
                        : 'bg-white border-[#DCEBFF] text-[#172B4D] hover:border-[#2675E8]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          active
                            ? 'bg-white text-[#2675E8]'
                            : 'text-white'
                        }`}
                        style={
                          active ? undefined : { backgroundColor: member.avatarColor }
                        }
                      >
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold truncate">
                          {member.name}
                        </p>
                        <p
                          className={`text-[11px] truncate ${
                            active ? 'text-[#DCEBFF]' : 'text-[#52647B]'
                          }`}
                        >
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${
                        active ? 'text-white' : 'text-[#2675E8]'
                      }`}
                    >
                      {member.sharedCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Step 3: Filter Bar + Results Feed */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-5">
            {/* Search, Type Filter Tabs & Sort */}
            <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                {activeMember ? (
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white"
                      style={{ backgroundColor: activeMember.avatarColor }}
                    >
                      {activeMember.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#2675E8]">
                        Sender Profile · {activeMember.role}
                      </p>
                      <h2 className="text-lg font-bold text-[#123B75] truncate">
                        Shared by {activeMember.name}
                      </h2>
                      <p className="text-xs text-[#52647B] line-clamp-1 mt-0.5">
                        {activeMember.bio}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-semibold text-[#2675E8]">
                      Step 3 · Filter & Inspect Shared Assets
                    </p>
                    <h2 className="text-lg font-bold text-[#123B75]">
                      {activeGroup
                        ? `All members in ${activeGroup.name}`
                        : 'All Groups & Members'}
                    </h2>
                  </div>
                )}
                <span className="text-xs font-semibold text-[#52647B] tabular-nums shrink-0">
                  Showing {results.length}{' '}
                  {results.length === 1 ? 'result' : 'results'}
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#52647B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by filename, title, or WhatsApp message text..."
                    aria-label="Search shared content by filename or message text"
                    className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-10 pr-4 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B] focus:bg-white focus:border-[#2675E8] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <ArrowUpDown
                    className="w-4 h-4 text-[#52647B]"
                    aria-hidden="true"
                  />
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortOption)}
                    aria-label="Sort discovered items"
                    className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-3.5 py-2.5 text-sm font-semibold text-[#172B4D] focus:bg-white focus:border-[#2675E8] focus:outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="title-asc">Title (A–Z)</option>
                    <option value="size-desc">Largest Size</option>
                  </select>
                </div>
              </div>

              {/* Content Type Filter Segmented Control */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F4F8FF] p-1 border border-[#DCEBFF]">
                  {TYPE_TABS.map((tab) => {
                    const active = contentType === tab.value;
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setContentType(tab.value)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                          active
                            ? 'bg-white text-[#123B75] shadow-sm'
                            : 'text-[#52647B] hover:text-[#172B4D]'
                        }`}
                      >
                        {tab.label} ({typeCounts[tab.value]})
                      </button>
                    );
                  })}
                </div>

                {(contentType !== 'all' || query.trim() !== '') && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2675E8] hover:underline whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            {/* Results List */}
            {results.length === 0 ? (
              <div className="rounded-2xl border border-[#DCEBFF] bg-white p-12 text-center space-y-3">
                <Compass className="w-10 h-10 text-[#2675E8] mx-auto" />
                <h3 className="text-lg font-bold text-[#172B4D]">
                  No shared content matches these filters
                </h3>
                <p className="text-sm text-[#52647B] max-w-md mx-auto">
                  {activeMember
                    ? `${activeMember.name} does not have matching ${
                        contentType === 'all' ? 'items' : contentType
                      } for this search.`
                    : 'Try switching content type to All or clearing the search box.'}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-xl bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B75] transition-colors"
                >
                  Show All Content
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((item) => {
                  const meta = CONTENT_TYPE_META[item.type];
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-[#DCEBFF] bg-white p-5 hover:border-[#2675E8] transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                          {item.thumbnailUrl ? (
                            <img
                              src={item.thumbnailUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-16 w-20 rounded-xl object-cover border border-[#DCEBFF] shrink-0"
                            />
                          ) : (
                            <div
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${meta.bgClass} ${meta.colorClass}`}
                            >
                              <ContentTypeIcon
                                type={item.type}
                                className="w-6 h-6"
                              />
                            </div>
                          )}

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#52647B]">
                              <span className="font-semibold text-[#2675E8]">
                                {meta.label}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#172B4D]">
                                {item.memberName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.groupName}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatTimestamp(item.timestamp)}
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-[#172B4D]">
                              {item.title}
                            </h3>

                            <p className="text-xs text-[#52647B] truncate tabular-nums">
                              {item.filename} · {item.fileSizeLabel}
                              {item.pageCount ? ` · ${item.pageCount} pages` : ''}
                              {item.durationLabel
                                ? ` · ${item.durationLabel}`
                                : ''}
                            </p>

                            {showContext && (
                              <p className="text-sm text-[#52647B] leading-relaxed bg-[#F4F8FF] rounded-xl px-3.5 py-2.5 border border-[#DCEBFF]">
                                “{item.messageContext}”
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-end gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Open Preview</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <ContentPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onSelectSender={(gId, mId) => {
          setSelectedGroupId(gId);
          setSelectedMemberId(mId);
          setSearchParams({ group: gId, member: mId });
        }}
      />
    </AppLayout>
  );
};
