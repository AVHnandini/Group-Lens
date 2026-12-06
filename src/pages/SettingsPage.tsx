import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Server,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useAppHooks';
import { AppLayout } from '../components/layout/AppLayout';
import { API_CONFIG } from '../services/apiConfig';
import { groupLensService } from '../services/groupLensService';
import { ImportRecord, SortOption } from '../types/domain';
import { formatShortDate, formatTimestamp } from '../utils/formatters';

export const SettingsPage: React.FC = () => {
  useDocumentTitle('Settings — GroupLens');

  const saved = groupLensService.getSavedPreferences();
  const [displayName, setDisplayName] = useState<string>(
    (saved?.displayName as string) || 'Ananya Sharma'
  );
  const [email, setEmail] = useState<string>(
    (saved?.email as string) || 'ananya@grouplens.demo'
  );
  const [roleLabel, setRoleLabel] = useState<string>(
    (saved?.roleLabel as string) || 'Staff Product Designer'
  );
  const [defaultSort, setDefaultSort] = useState<SortOption>(
    (saved?.defaultSort as SortOption) || 'newest'
  );
  const [showContext, setShowContext] = useState<boolean>(
    saved?.showContext !== undefined ? Boolean(saved.showContext) : true
  );
  const [savedNotice, setSavedNotice] = useState(false);

  // Imported Content Management state
  const allDemoGroups = groupLensService.getGroups('', true);
  const [hiddenGroupIds, setHiddenGroupIds] = useState<string[]>(() =>
    groupLensService.getHiddenGroupIds()
  );
  const [importRecords, setImportRecords] = useState<ImportRecord[]>(() =>
    groupLensService.getInitialImportHistory()
  );
  const [contentNotice, setContentNotice] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    groupLensService.savePreferences({
      displayName: displayName.trim() || 'Ananya Sharma',
      email: email.trim() || 'ananya@grouplens.demo',
      roleLabel: roleLabel.trim() || 'Product Designer',
      defaultSort,
      showContext,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleReset = () => {
    setDisplayName('Ananya Sharma');
    setEmail('ananya@grouplens.demo');
    setRoleLabel('Staff Product Designer');
    setDefaultSort('newest');
    setShowContext(true);
    groupLensService.savePreferences({
      displayName: 'Ananya Sharma',
      email: 'ananya@grouplens.demo',
      roleLabel: 'Staff Product Designer',
      defaultSort: 'newest',
      showContext: true,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleToggleGroup = (groupId: string, groupName: string) => {
    const next = groupLensService.toggleGroupVisibility(groupId);
    setHiddenGroupIds(next);
    const isNowHidden = next.includes(groupId);
    setContentNotice(
      isNowHidden
        ? `${groupName} is hidden from Dashboard, Groups, and Discovery.`
        : `${groupName} restored to your active workspace.`
    );
  };

  const handleRemoveImport = (id: string, filename: string) => {
    const next = groupLensService.removeImportRecord(id);
    setImportRecords(next);
    setContentNotice(`Removed simulated import record: ${filename}`);
  };

  const handleRestoreAllContent = () => {
    groupLensService.restoreAllDemoGroups();
    setHiddenGroupIds([]);
    const restored = groupLensService.resetImportHistory();
    setImportRecords(restored);
    setContentNotice('All sample groups and import records restored.');
  };

  return (
    <AppLayout
      title="Settings"
      breadcrumb="Workspace / Profile, Preferences & Content"
    >
      <div className="max-w-4xl space-y-8">
        {/* Profile & Account Preferences */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#DCEBFF] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-start gap-3 border-b border-[#DCEBFF] pb-4">
            <User className="w-5 h-5 text-[#2675E8] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-[#123B75]">
                Profile & Account Preferences
              </h2>
              <p className="text-xs text-[#52647B] mt-1">
                Customize your workspace profile and default discovery ordering
                in this browser.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="pref-display-name"
                className="block text-xs font-semibold text-[#172B4D] mb-1.5"
              >
                Display Name
              </label>
              <input
                id="pref-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-2.5 text-sm text-[#172B4D] focus:bg-white focus:border-[#2675E8] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pref-email"
                className="block text-xs font-semibold text-[#172B4D] mb-1.5"
              >
                Workspace Email
              </label>
              <input
                id="pref-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-2.5 text-sm text-[#172B4D] focus:bg-white focus:border-[#2675E8] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pref-role"
                className="block text-xs font-semibold text-[#172B4D] mb-1.5"
              >
                Role Label
              </label>
              <input
                id="pref-role"
                type="text"
                value={roleLabel}
                onChange={(e) => setRoleLabel(e.target.value)}
                className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-2.5 text-sm text-[#172B4D] focus:bg-white focus:border-[#2675E8] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pref-default-sort"
                className="block text-xs font-semibold text-[#172B4D] mb-1.5"
              >
                Default Discovery Sort Order
              </label>
              <select
                id="pref-default-sort"
                value={defaultSort}
                onChange={(e) => setDefaultSort(e.target.value as SortOption)}
                className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-2.5 text-sm font-semibold text-[#172B4D] focus:bg-white focus:border-[#2675E8] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title-asc">Title (A–Z)</option>
                <option value="size-desc">Largest File</option>
              </select>
            </div>
          </div>

          <label className="flex items-start gap-3 text-sm text-[#172B4D] cursor-pointer">
            <input
              type="checkbox"
              checked={showContext}
              onChange={(e) => setShowContext(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#DCEBFF] text-[#2675E8] focus:ring-[#2675E8]"
            />
            <span>
              <span className="font-semibold block">
                Show original WhatsApp message snippet on discovery cards
              </span>
              <span className="text-xs text-[#52647B]">
                Displays the surrounding message text posted alongside each
                shared asset.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DCEBFF]">
            <div className="min-h-[20px]">
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2675E8]">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile & preferences saved locally
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCEBFF] px-4 py-2 text-xs font-semibold text-[#52647B] hover:text-[#172B4D]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Defaults
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2675E8] px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#123B75] transition-colors"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </form>

        {/* Imported Content Management UI */}
        <section className="rounded-2xl border border-[#DCEBFF] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCEBFF] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#123B75]">
                Imported Content Management
              </h2>
              <p className="text-xs text-[#52647B] mt-1">
                Control which imported group workspaces remain active in
                Discovery or clear simulated import history entries.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRestoreAllContent}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCEBFF] px-3.5 py-2 text-xs font-semibold text-[#123B75] hover:border-[#2675E8]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Sample Data
            </button>
          </div>

          {contentNotice && (
            <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-3 text-xs font-semibold text-[#123B75]">
              {contentNotice}
            </div>
          )}

          {/* Group Workspace Visibility Controls */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-[#52647B]">
              Active Group Workspaces ({allDemoGroups.length - hiddenGroupIds.length} active)
            </p>
            <div className="divide-y divide-[#DCEBFF] rounded-xl border border-[#DCEBFF]">
              {allDemoGroups.map((grp) => {
                const isHidden = hiddenGroupIds.includes(grp.id);
                return (
                  <div
                    key={grp.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold ${
                          isHidden ? 'text-[#52647B] line-through' : 'text-[#172B4D]'
                        }`}
                      >
                        {grp.name}
                      </p>
                      <p className="text-xs text-[#52647B] tabular-nums">
                        {grp.memberCount} members · {grp.totalItems} items ·
                        Exported {formatShortDate(grp.lastExportedAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleGroup(grp.id, grp.name)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isHidden
                          ? 'border-[#2675E8] bg-[#F4F8FF] text-[#2675E8]'
                          : 'border-[#DCEBFF] bg-white text-[#52647B] hover:text-[#123B75]'
                      }`}
                    >
                      {isHidden ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Restore Group</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hide from Workspace</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Import History Records */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#52647B]">
                Imported Export Records ({importRecords.length})
              </p>
              <Link
                to="/import"
                className="text-xs font-semibold text-[#2675E8] hover:underline"
              >
                Simulate New Import
              </Link>
            </div>
            {importRecords.length === 0 ? (
              <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-6 text-center text-xs text-[#52647B]">
                All import records cleared. Click “Restore Sample Data” above to
                reload fictional demo records.
              </div>
            ) : (
              <div className="divide-y divide-[#DCEBFF] rounded-xl border border-[#DCEBFF]">
                {importRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#172B4D] truncate">
                        {rec.filename}
                      </p>
                      <p className="text-xs text-[#52647B] tabular-nums">
                        {rec.groupName} · {rec.fileSizeLabel} ·{' '}
                        {formatTimestamp(rec.importedAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImport(rec.id, rec.filename)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCEBFF] px-3 py-1.5 text-xs font-semibold text-[#52647B] hover:border-red-300 hover:text-red-700 transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Backend API Integration Readiness */}
        <section className="rounded-2xl border border-[#DCEBFF] bg-white p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <Server className="w-5 h-5 text-[#2675E8] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-[#123B75]">
                Java 21 Spring Boot REST API Configuration
              </h2>
              <p className="text-xs text-[#52647B] mt-1">
                Centralized API service abstraction is pre-configured via{' '}
                <code className="font-semibold text-[#172B4D]">
                  VITE_API_BASE_URL
                </code>
                .
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-4 grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#52647B]">Configured Base URL</p>
              <p className="font-bold text-[#123B75] mt-0.5 break-all">
                {API_CONFIG.baseUrl}
              </p>
            </div>
            <div>
              <p className="text-[#52647B]">Active Adapter Mode</p>
              <p className="font-bold text-[#123B75] mt-0.5">
                Client-side Demo Simulation
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
            {Object.entries(API_CONFIG.endpoints).map(([key, route]) => (
              <div
                key={key}
                className="rounded-xl border border-[#DCEBFF] px-4 py-2.5 flex items-center justify-between"
              >
                <span className="font-semibold text-[#52647B]">{key}</span>
                <span className="font-semibold text-[#123B75]">{route}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy Boundaries */}
        <section className="rounded-2xl border border-[#DCEBFF] bg-white p-6 flex items-start gap-3.5">
          <ShieldCheck className="w-5 h-5 text-[#2675E8] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm">
            <p className="font-bold text-[#123B75]">
              Authorized Export & Storage Policy
            </p>
            <p className="text-[#52647B] leading-relaxed">
              GroupLens never connects to live WhatsApp servers or private
              databases and never persists passwords in browser storage.
            </p>
          </div>
        </section>
      </div>
    </AppLayout>
  );
};
