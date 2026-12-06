import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderKanban, Search, Users } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useAppHooks';
import { AppLayout } from '../components/layout/AppLayout';
import { groupLensService } from '../services/groupLensService';
import { GroupCategory } from '../types/domain';
import { formatShortDate } from '../utils/formatters';

const CATEGORIES: Array<GroupCategory | 'All'> = [
  'All',
  'Product & Design',
  'Academic & Research',
  'Operations & Founders',
  'Community',
];

export const GroupsPage: React.FC = () => {
  useDocumentTitle('Groups — GroupLens');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    GroupCategory | 'All'
  >('All');

  const groups = useMemo(() => {
    const matched = groupLensService.getGroups(searchQuery);
    if (selectedCategory === 'All') return matched;
    return matched.filter((g) => g.category === selectedCategory);
  }, [searchQuery, selectedCategory]);

  return (
    <AppLayout title="Groups" breadcrumb="Workspace / Imported Groups">
      <div className="space-y-6">
        {/* Search & Category Controls */}
        <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#52647B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search groups by name, topic, or description..."
              aria-label="Search WhatsApp groups"
              className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-10 pr-4 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B] focus:bg-white focus:border-[#2675E8] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F4F8FF] p-1 border border-[#DCEBFF]">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#123B75] shadow-sm'
                      : 'text-[#52647B] hover:text-[#172B4D]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Group Cards Grid */}
        {groups.length === 0 ? (
          <div className="rounded-2xl border border-[#DCEBFF] bg-white p-12 text-center space-y-3">
            <FolderKanban className="w-9 h-9 text-[#2675E8] mx-auto" />
            <h2 className="text-lg font-bold text-[#172B4D]">
              No matching groups found
            </h2>
            <p className="text-sm text-[#52647B] max-w-md mx-auto">
              Adjust your category filter or search term, or import an authorized
              WhatsApp export to add a new group.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="rounded-xl bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B75] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {groups.map((group) => (
              <article
                key={group.id}
                className="rounded-2xl border border-[#DCEBFF] bg-white p-6 flex flex-col justify-between gap-5 hover:border-[#2675E8] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#2675E8]">
                      {group.category}
                    </span>
                    <span className="text-[#52647B] tabular-nums">
                      Exported {formatShortDate(group.lastExportedAt)}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[#123B75]">
                      <Link
                        to={`/groups/${group.id}`}
                        className="hover:text-[#2675E8] transition-colors"
                      >
                        {group.name}
                      </Link>
                    </h2>
                    <p className="text-sm text-[#52647B] mt-1.5 leading-relaxed">
                      {group.description}
                    </p>
                  </div>

                  {/* Format Breakdown (unboxed inline typography) */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#172B4D] pt-1 tabular-nums">
                    <span>{group.stats.pdf} PDFs</span>
                    <span className="text-[#52647B]" aria-hidden="true">
                      ·
                    </span>
                    <span>{group.stats.image} Images</span>
                    <span className="text-[#52647B]" aria-hidden="true">
                      ·
                    </span>
                    <span>{group.stats.video} Videos</span>
                    <span className="text-[#52647B]" aria-hidden="true">
                      ·
                    </span>
                    <span>{group.stats.document} Docs</span>
                    <span className="text-[#52647B]" aria-hidden="true">
                      ·
                    </span>
                    <span>{group.stats.link} Links</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DCEBFF]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#52647B] tabular-nums">
                    <Users className="w-4 h-4 text-[#2675E8]" aria-hidden="true" />
                    <span>{group.memberCount} members</span>
                    <span aria-hidden="true">·</span>
                    <span>{group.totalItems} items</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/groups/${group.id}`}
                      className="rounded-xl border border-[#DCEBFF] px-3.5 py-2 text-xs font-semibold text-[#123B75] hover:border-[#2675E8] hover:text-[#2675E8] transition-colors whitespace-nowrap"
                    >
                      Group Details
                    </Link>
                    <Link
                      to={`/discover?group=${group.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2675E8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap"
                    >
                      <span>Discover</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};
