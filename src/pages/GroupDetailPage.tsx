import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  FolderKanban,
  Search,
  User,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useAppHooks';
import { AppLayout } from '../components/layout/AppLayout';
import { groupLensService } from '../services/groupLensService';
import { GroupMember, SharedItem } from '../types/domain';
import { formatShortDate, formatTimestamp } from '../utils/formatters';
import { ContentPreviewModal } from '../components/discovery/ContentPreviewModal';
import {
  CONTENT_TYPE_META,
  ContentTypeIcon,
} from '../components/common/ContentTypeIcon';

export const GroupDetailPage: React.FC = () => {
  const { groupId = '' } = useParams<{ groupId: string }>();
  const group = groupLensService.getGroupById(groupId);

  useDocumentTitle(
    group ? `${group.name} — GroupLens` : 'Group Not Found — GroupLens'
  );

  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMember, setSelectedMember] = useState<GroupMember | null>(null);
  const [previewItem, setPreviewItem] = useState<SharedItem | null>(null);

  const members = useMemo(
    () => (group ? groupLensService.getMembersByGroup(group.id, memberSearch) : []),
    [group, memberSearch]
  );

  const activities = useMemo(
    () => (group ? groupLensService.getActivityByGroup(group.id) : []),
    [group]
  );

  useEffect(() => {
    const initialMembers = group
      ? groupLensService.getMembersByGroup(group.id)
      : [];
    setSelectedMember(initialMembers[0] ?? null);
    setMemberSearch('');
  }, [groupId, group]);

  const memberItems = useMemo(() => {
    if (!group || !selectedMember) return [];
    return groupLensService.discoverContent({
      groupId: group.id,
      memberId: selectedMember.id,
    });
  }, [group, selectedMember]);

  if (!group) {
    return (
      <AppLayout title="Group Not Found" breadcrumb="Groups / Unknown">
        <div className="rounded-2xl border border-[#DCEBFF] bg-white p-12 text-center space-y-4">
          <FolderKanban className="w-10 h-10 text-[#2675E8] mx-auto" />
          <h2 className="text-xl font-bold text-[#123B75]">
            We couldn’t find that WhatsApp group
          </h2>
          <p className="text-sm text-[#52647B] max-w-md mx-auto">
            The group ID in the URL may have been removed or hasn’t been imported
            yet.
          </p>
          <Link
            to="/groups"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2675E8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123B75]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Groups</span>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={group.name}
      breadcrumb={`Groups / ${group.category}`}
      headerAction={
        <Link
          to={`/discover?group=${group.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2675E8] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap shrink-0"
        >
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>Discover in Group</span>
        </Link>
      }
    >
      <div className="space-y-8">
        <div>
          <Link
            to="/groups"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52647B] hover:text-[#2675E8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Groups</span>
          </Link>
        </div>

        {/* Group Summary Header */}
        <section className="rounded-2xl border border-[#DCEBFF] bg-white p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#2675E8]">
                {group.category} · {group.exportFormat}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123B75]">
                {group.name}
              </h2>
              <p className="text-sm text-[#52647B] leading-relaxed">
                {group.description}
              </p>
            </div>
            <div className="text-xs text-[#52647B] tabular-nums shrink-0">
              Last exported {formatShortDate(group.lastExportedAt)}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-4 border-t border-[#DCEBFF]">
            <div className="rounded-xl bg-[#F4F8FF] p-3">
              <p className="text-[11px] text-[#52647B]">Members</p>
              <p className="text-lg font-extrabold text-[#123B75] tabular-nums">
                {group.memberCount}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F8FF] p-3">
              <p className="text-[11px] text-[#52647B]">PDFs</p>
              <p className="text-lg font-extrabold text-[#123B75] tabular-nums">
                {group.stats.pdf}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F8FF] p-3">
              <p className="text-[11px] text-[#52647B]">Images</p>
              <p className="text-lg font-extrabold text-[#123B75] tabular-nums">
                {group.stats.image}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F8FF] p-3">
              <p className="text-[11px] text-[#52647B]">Videos</p>
              <p className="text-lg font-extrabold text-[#123B75] tabular-nums">
                {group.stats.video}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F8FF] p-3">
              <p className="text-[11px] text-[#52647B]">Docs</p>
              <p className="text-lg font-extrabold text-[#123B75] tabular-nums">
                {group.stats.document}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F8FF] p-3">
              <p className="text-[11px] text-[#52647B]">Links</p>
              <p className="text-lg font-extrabold text-[#123B75] tabular-nums">
                {group.stats.link}
              </p>
            </div>
          </div>
        </section>

        {/* Member Directory + Selected Member Profile */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Member Listing & Search */}
          <section className="lg:col-span-5 rounded-2xl border border-[#DCEBFF] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#172B4D]">
                Group Members
              </h3>
              <span className="text-xs font-semibold text-[#52647B] tabular-nums">
                {members.length} profiles
              </span>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[#52647B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search members by name or role..."
                aria-label="Search group members"
                className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-10 pr-3 py-2 text-sm text-[#172B4D] placeholder:text-[#52647B] focus:bg-white focus:border-[#2675E8] focus:outline-none"
              />
            </div>

            {members.length === 0 ? (
              <div className="rounded-xl bg-[#F4F8FF] p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-[#172B4D]">
                  No members match “{memberSearch}”
                </p>
                <button
                  type="button"
                  onClick={() => setMemberSearch('')}
                  className="text-xs font-semibold text-[#2675E8] hover:underline"
                >
                  Clear member search
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {members.map((member) => {
                  const active = selectedMember?.id === member.id;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => setSelectedMember(member)}
                      className={`w-full text-left rounded-xl border p-3.5 transition-colors flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-[#F4F8FF] border-[#2675E8]'
                          : 'bg-white border-[#DCEBFF] hover:border-[#65B5FF]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: member.avatarColor }}
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#172B4D] truncate">
                            {member.name}
                          </p>
                          <p className="text-xs text-[#52647B] truncate">
                            {member.role}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#2675E8] tabular-nums shrink-0">
                        {member.sharedCount} items
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Member Profile + Recent Group Activity */}
          <div className="lg:col-span-7 space-y-6">
            {selectedMember ? (
              <section className="rounded-2xl border border-[#DCEBFF] bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCEBFF] pb-5">
                  <div className="flex items-center gap-4">
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white"
                      style={{ backgroundColor: selectedMember.avatarColor }}
                    >
                      {selectedMember.initials}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#2675E8] inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                        Member Profile
                      </p>
                      <h3 className="text-xl font-extrabold text-[#123B75]">
                        {selectedMember.name}
                      </h3>
                      <p className="text-xs text-[#52647B]">
                        {selectedMember.role} · Active since{' '}
                        {formatShortDate(selectedMember.joinedAt)}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/discover?group=${group.id}&member=${selectedMember.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore All Shared Content</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <p className="text-sm text-[#52647B] leading-relaxed">
                  {selectedMember.bio}
                </p>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-[#52647B]">
                    Recent contributions by {selectedMember.name}
                  </h4>
                  {memberItems.map((item) => {
                    const meta = CONTENT_TYPE_META[item.type];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="w-full text-left rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-3.5 hover:border-[#2675E8] hover:bg-white transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.bgClass} ${meta.colorClass}`}
                          >
                            <ContentTypeIcon type={item.type} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#172B4D] truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#52647B] tabular-nums truncate">
                              {meta.shortLabel} · {formatShortDate(item.timestamp)} ·{' '}
                              {item.fileSizeLabel}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#2675E8] shrink-0">
                          Preview
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {/* Recent Group Activity */}
            <section className="rounded-2xl border border-[#DCEBFF] bg-white p-6 space-y-4">
              <h3 className="text-base font-bold text-[#172B4D]">
                Recent Group Activity
              </h3>
              {activities.length === 0 ? (
                <p className="text-sm text-[#52647B]">
                  No recent activity recorded for this export snapshot.
                </p>
              ) : (
                <div className="divide-y divide-[#DCEBFF]">
                  {activities.map((act) => {
                    const target = groupLensService.getItemById(act.itemId);
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => target && setPreviewItem(target)}
                        className="w-full text-left py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 hover:text-[#2675E8] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm text-[#172B4D]">
                            <span className="font-bold">{act.memberName}</span>{' '}
                            {act.action}:{' '}
                            <span className="font-semibold text-[#2675E8]">
                              {act.itemTitle}
                            </span>
                          </p>
                          <p className="text-xs text-[#52647B] tabular-nums mt-0.5">
                            {formatTimestamp(act.timestamp)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      <ContentPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </AppLayout>
  );
};
