import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  FolderKanban,
  Search,
  UploadCloud,
  Users,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useAppHooks';
import { AppLayout } from '../components/layout/AppLayout';
import { groupLensService } from '../services/groupLensService';
import { SharedItem } from '../types/domain';
import { formatShortDate, formatTimestamp } from '../utils/formatters';
import { ContentPreviewModal } from '../components/discovery/ContentPreviewModal';
import {
  CONTENT_TYPE_META,
  ContentTypeIcon,
} from '../components/common/ContentTypeIcon';

export const DashboardPage: React.FC = () => {
  useDocumentTitle('Dashboard — GroupLens');

  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<SharedItem | null>(null);

  const sessionUser = groupLensService.getSessionProfile();
  const savedPrefs = groupLensService.getSavedPreferences();
  const displayName =
    sessionUser?.fullName ||
    (typeof savedPrefs?.displayName === 'string' && savedPrefs.displayName.trim()
      ? savedPrefs.displayName.trim()
      : 'Ananya Sharma');

  const allGroups = useMemo(() => groupLensService.getGroups(), []);
  const allMembers = useMemo(() => groupLensService.getAllMembers(), []);
  const allItems = useMemo(() => groupLensService.discoverContent({}), []);
  const activities = useMemo(() => groupLensService.getActivityByGroup(), []);

  const filteredGroups = useMemo(
    () => groupLensService.getGroups(searchQuery),
    [searchQuery]
  );

  const filteredItems = useMemo(
    () =>
      searchQuery.trim()
        ? groupLensService.discoverContent({ query: searchQuery })
        : allItems.slice(0, 5),
    [searchQuery, allItems]
  );

  const totalMembersCount = allGroups.reduce((sum, g) => sum + g.memberCount, 0);
  const totalPdfAndDocs = allItems.filter(
    (i) => i.type === 'pdf' || i.type === 'document'
  ).length;

  const quickSenders = [
    allMembers.find((m) => m.id === 'mem-ananya'),
    allMembers.find((m) => m.id === 'mem-rohan'),
    allMembers.find((m) => m.id === 'mem-kabir'),
    allMembers.find((m) => m.id === 'mem-vikram'),
  ].filter(Boolean);

  return (
    <AppLayout title="Dashboard" breadcrumb="Workspace Overview">
      <div className="space-y-8">
        {/* Welcome & Search Header */}
        <section className="rounded-2xl border border-[#DCEBFF] bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#2675E8]">
              See Everything. Find Anything.
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#123B75]">
              Welcome back, {displayName.split(' ')[0]}
            </h2>
            <p className="text-sm text-[#52647B] max-w-2xl">
              Browse imported WhatsApp group archives, jump straight to a
              teammate’s shared assets, or simulate a new group export upload.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#52647B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter groups or files..."
                aria-label="Filter dashboard groups and shared items"
                className="w-full sm:w-64 rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-10 pr-4 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B] focus:bg-white focus:border-[#2675E8] focus:outline-none"
              />
            </div>
            <Link
              to="/discover"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2675E8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Open Discovery</span>
            </Link>
          </div>
        </section>

        {/* Group Statistics Row */}
        <section
          aria-label="Workspace statistics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5">
            <p className="text-xs font-semibold text-[#52647B]">
              Imported Groups
            </p>
            <p className="text-3xl font-extrabold text-[#123B75] mt-2 tabular-nums">
              {allGroups.length}
            </p>
            <p className="text-xs text-[#52647B] mt-1">
              Authorized .txt & .zip exports
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5">
            <p className="text-xs font-semibold text-[#52647B]">
              Group Members Indexed
            </p>
            <p className="text-3xl font-extrabold text-[#123B75] mt-2 tabular-nums">
              {totalMembersCount}
            </p>
            <p className="text-xs text-[#52647B] mt-1">
              Across 4 active workspaces
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5">
            <p className="text-xs font-semibold text-[#52647B]">
              Discovered Assets
            </p>
            <p className="text-3xl font-extrabold text-[#123B75] mt-2 tabular-nums">
              {allItems.length}
            </p>
            <p className="text-xs text-[#52647B] mt-1">
              Media, docs, and links indexed
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5">
            <p className="text-xs font-semibold text-[#52647B]">
              PDFs & Documents
            </p>
            <p className="text-3xl font-extrabold text-[#123B75] mt-2 tabular-nums">
              {totalPdfAndDocs}
            </p>
            <p className="text-xs text-[#52647B] mt-1">
              Ready for sender-scoped search
            </p>
          </div>
        </section>

        {/* Quick Discovery by Sender */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#172B4D]">
                Quick Sender Discovery
              </h2>
              <p className="text-xs text-[#52647B]">
                Jump directly to a contributor’s shared PDFs, images, videos, and
                links.
              </p>
            </div>
            <Link
              to="/discover"
              className="text-xs font-semibold text-[#2675E8] hover:underline whitespace-nowrap shrink-0"
            >
              Browse all members
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {quickSenders.map((member) => {
              if (!member) return null;
              const group = allGroups.find((g) => g.id === member.groupId);
              return (
                <Link
                  key={member.id}
                  to={`/discover?group=${member.groupId}&member=${member.id}`}
                  className="rounded-2xl border border-[#DCEBFF] bg-white p-5 hover:border-[#2675E8] transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#172B4D] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-[#52647B] truncate">
                        {group?.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-3 border-t border-[#DCEBFF]">
                    <span className="text-[#52647B] tabular-nums">
                      {member.sharedCount} shared items
                    </span>
                    <span className="font-semibold text-[#2675E8] inline-flex items-center gap-1">
                      Inspect <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Imported Groups & Recent Activity Split */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Imported Groups */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-[#172B4D]">
                Imported Groups
              </h2>
              <Link
                to="/groups"
                className="text-xs font-semibold text-[#2675E8] hover:underline whitespace-nowrap"
              >
                View all groups
              </Link>
            </div>

            {filteredGroups.length === 0 ? (
              <div className="rounded-2xl border border-[#DCEBFF] bg-white p-8 text-center space-y-3">
                <FolderKanban className="w-8 h-8 text-[#2675E8] mx-auto" />
                <p className="text-sm font-bold text-[#172B4D]">
                  No groups match “{searchQuery}”
                </p>
                <p className="text-xs text-[#52647B]">
                  Clear your search query or simulate importing a new WhatsApp
                  export.
                </p>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="rounded-xl border border-[#DCEBFF] px-4 py-2 text-xs font-semibold text-[#172B4D] hover:bg-[#F4F8FF]"
                  >
                    Clear Search
                  </button>
                  <Link
                    to="/import"
                    className="rounded-xl bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B75]"
                  >
                    Import Export
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredGroups.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-[#DCEBFF] bg-white p-5 hover:border-[#2675E8] transition-colors"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#2675E8]">
                          {group.category}
                        </p>
                        <Link
                          to={`/groups/${group.id}`}
                          className="text-base font-bold text-[#172B4D] hover:text-[#2675E8] transition-colors block truncate"
                        >
                          {group.name}
                        </Link>
                        <p className="text-xs text-[#52647B] line-clamp-2">
                          {group.description}
                        </p>
                      </div>
                      <Link
                        to={`/discover?group=${group.id}`}
                        className="rounded-xl bg-[#F4F8FF] border border-[#DCEBFF] px-3.5 py-2 text-xs font-semibold text-[#123B75] hover:bg-[#2675E8] hover:text-white hover:border-[#2675E8] transition-colors whitespace-nowrap shrink-0"
                      >
                        Discover
                      </Link>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#DCEBFF] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52647B] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        {group.memberCount} members
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{group.totalItems} indexed items</span>
                      <span aria-hidden="true">·</span>
                      <span>Exported {formatShortDate(group.lastExportedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Activity / Matching Files */}
          <section className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-[#172B4D]">
                {searchQuery.trim() ? 'Matching Shared Files' : 'Recent Activity'}
              </h2>
              <Link
                to="/import"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2675E8] hover:underline whitespace-nowrap"
              >
                <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add export</span>
              </Link>
            </div>

            <div className="rounded-2xl border border-[#DCEBFF] bg-white divide-y divide-[#DCEBFF]">
              {searchQuery.trim() ? (
                filteredItems.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="text-sm font-semibold text-[#172B4D]">
                      No matching files found
                    </p>
                    <p className="text-xs text-[#52647B]">
                      Try searching by a sender name like “Ananya” or a format
                      like “PDF”.
                    </p>
                  </div>
                ) : (
                  filteredItems.slice(0, 6).map((item) => {
                    const meta = CONTENT_TYPE_META[item.type];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="w-full text-left p-4 hover:bg-[#F4F8FF] transition-colors flex items-start gap-3"
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.bgClass} ${meta.colorClass}`}
                        >
                          <ContentTypeIcon type={item.type} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#172B4D] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#52647B] truncate mt-0.5">
                            {item.memberName} · {item.groupName}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )
              ) : (
                activities.map((act) => {
                  const targetItem = groupLensService.getItemById(act.itemId);
                  const meta = CONTENT_TYPE_META[act.itemType];
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => targetItem && setPreviewItem(targetItem)}
                      className="w-full text-left p-4 hover:bg-[#F4F8FF] transition-colors flex items-start gap-3"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.bgClass} ${meta.colorClass}`}
                      >
                        <ContentTypeIcon type={act.itemType} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-[#172B4D] leading-snug">
                          <span className="font-bold">{act.memberName}</span>{' '}
                          {act.action}
                        </p>
                        <p className="text-xs font-semibold text-[#2675E8] truncate mt-0.5">
                          {act.itemTitle}
                        </p>
                        <p className="text-[11px] text-[#52647B] mt-0.5 tabular-nums">
                          {act.groupName} · {formatTimestamp(act.timestamp)}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>

      <ContentPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </AppLayout>
  );
};
