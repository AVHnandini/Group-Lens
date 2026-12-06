import {
  DEMO_ACTIVITIES,
  DEMO_GROUPS,
  DEMO_MEMBERS,
  DEMO_SHARED_ITEMS,
  INITIAL_IMPORT_HISTORY,
} from '../data/demoData';
import {
  AuthValidationResult,
  DiscoveryQuery,
  GroupActivity,
  GroupMember,
  ImportRecord,
  SharedItem,
  WhatsAppGroup,
} from '../types/domain';
import { formatBytes, isValidEmail, validateWhatsAppExportFile } from '../utils/formatters';

const PREFS_STORAGE_KEY = 'grouplens_preferences_v1';
const SESSION_USER_KEY = 'grouplens_session_profile_v1';
const HIDDEN_GROUPS_KEY = 'grouplens_hidden_groups_v1';
const IMPORT_HISTORY_KEY = 'grouplens_import_history_v1';

export interface SessionProfile {
  fullName: string;
  email: string;
  rememberEmail: boolean;
  isDemoSession: boolean;
}

function readHiddenGroupIds(): string[] {
  try {
    const raw = localStorage.getItem(HIDDEN_GROUPS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export const groupLensService = {
  getGroups(searchQuery = '', includeHidden = false): WhatsAppGroup[] {
    const hiddenIds = includeHidden ? [] : readHiddenGroupIds();
    const visible = DEMO_GROUPS.filter((g) => !hiddenIds.includes(g.id));
    const q = searchQuery.trim().toLowerCase();
    if (!q) return visible;
    return visible.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  },

  getHiddenGroupIds(): string[] {
    return readHiddenGroupIds();
  },

  toggleGroupVisibility(groupId: string): string[] {
    const current = readHiddenGroupIds();
    const next = current.includes(groupId)
      ? current.filter((id) => id !== groupId)
      : [...current, groupId];
    localStorage.setItem(HIDDEN_GROUPS_KEY, JSON.stringify(next));
    return next;
  },

  restoreAllDemoGroups(): void {
    localStorage.removeItem(HIDDEN_GROUPS_KEY);
  },

  getGroupById(groupId: string): WhatsAppGroup | undefined {
    const hidden = readHiddenGroupIds();
    if (hidden.includes(groupId)) return undefined;
    return DEMO_GROUPS.find((g) => g.id === groupId);
  },

  getMembersByGroup(groupId: string, searchQuery = ''): GroupMember[] {
    const hidden = readHiddenGroupIds();
    const q = searchQuery.trim().toLowerCase();
    return DEMO_MEMBERS.filter((m) => {
      if (hidden.includes(m.groupId)) return false;
      if (groupId && m.groupId !== groupId) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.bio.toLowerCase().includes(q)
      );
    });
  },

  getAllMembers(): GroupMember[] {
    const hidden = readHiddenGroupIds();
    return DEMO_MEMBERS.filter((m) => !hidden.includes(m.groupId));
  },

  getActivityByGroup(groupId?: string): GroupActivity[] {
    const hidden = readHiddenGroupIds();
    return DEMO_ACTIVITIES.filter((a) => {
      if (hidden.includes(a.groupId)) return false;
      if (!groupId) return true;
      return a.groupId === groupId;
    });
  },

  discoverContent(params: DiscoveryQuery): SharedItem[] {
    const hidden = readHiddenGroupIds();
    const {
      groupId,
      memberId,
      type = 'all',
      query = '',
      sort = 'newest',
    } = params;

    const q = query.trim().toLowerCase();

    const filtered = DEMO_SHARED_ITEMS.filter((item) => {
      if (hidden.includes(item.groupId)) return false;
      if (groupId && groupId !== 'all' && item.groupId !== groupId) {
        return false;
      }
      if (memberId && memberId !== 'all' && item.memberId !== memberId) {
        return false;
      }
      if (type !== 'all' && item.type !== type) {
        return false;
      }
      if (q) {
        const haystack = [
          item.title,
          item.filename,
          item.messageContext,
          item.memberName,
          item.groupName,
          item.domain ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'size-desc':
          return b.fileSizeBytes - a.fileSizeBytes;
        case 'newest':
        default:
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      }
    });
  },

  getItemById(itemId: string): SharedItem | undefined {
    return DEMO_SHARED_ITEMS.find((i) => i.id === itemId);
  },

  getInitialImportHistory(): ImportRecord[] {
    try {
      const raw = localStorage.getItem(IMPORT_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ImportRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fall through to demo default
    }
    return INITIAL_IMPORT_HISTORY;
  },

  saveImportHistory(records: ImportRecord[]): void {
    localStorage.setItem(IMPORT_HISTORY_KEY, JSON.stringify(records));
  },

  removeImportRecord(id: string): ImportRecord[] {
    const next = this.getInitialImportHistory().filter((r) => r.id !== id);
    localStorage.setItem(IMPORT_HISTORY_KEY, JSON.stringify(next));
    return next;
  },

  resetImportHistory(): ImportRecord[] {
    localStorage.removeItem(IMPORT_HISTORY_KEY);
    return INITIAL_IMPORT_HISTORY;
  },

  createSimulatedImportRecord(file: {
    name: string;
    size: number;
  }): { ok: boolean; record?: ImportRecord; error?: string } {
    const validation = validateWhatsAppExportFile(file);
    if (!validation.valid) {
      return { ok: false, error: validation.error };
    }

    const cleanGroupName = file.name
      .replace(/^WhatsApp Chat with\s*/i, '')
      .replace(/\.(txt|zip)$/i, '')
      .replace(/[_-]+/g, ' ')
      .trim();

    const format = validation.format ?? 'txt';
    const baseMessages = Math.max(180, Math.min(6400, Math.round(file.size / 140) || 420));
    const itemsExtracted = format === 'zip' ? 18 : 7;
    const membersDetected = Math.max(4, Math.min(36, Math.round(baseMessages / 180) + 5));

    const record: ImportRecord = {
      id: `imp-${Date.now()}`,
      filename: file.name,
      groupName: cleanGroupName || 'Imported WhatsApp Group',
      fileSizeLabel: formatBytes(file.size),
      format,
      messagesParsed: baseMessages,
      itemsExtracted,
      membersDetected,
      importedAt: new Date().toISOString(),
      status: 'completed',
    };

    const nextHistory = [record, ...this.getInitialImportHistory()];
    this.saveImportHistory(nextHistory);

    return { ok: true, record };
  },

  async simulateSignIn(
    email: string,
    password: string,
    rememberEmail: boolean
  ): Promise<AuthValidationResult> {
    await new Promise((resolve) => window.setTimeout(resolve, 650));

    if (!isValidEmail(email)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return {
        success: false,
        message: 'Password must be at least 6 characters long.',
      };
    }

    // Never store passwords anywhere in browser storage.
    const profile: SessionProfile = {
      fullName: email
        .split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()),
      email: email.trim(),
      rememberEmail,
      isDemoSession: true,
    };

    if (rememberEmail) {
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(profile));
    } else {
      sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(profile));
      localStorage.removeItem(SESSION_USER_KEY);
    }

    return {
      success: true,
      message: 'Frontend preview session activated.',
      user: { fullName: profile.fullName, email: profile.email },
    };
  },

  async simulateSignUp(
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthValidationResult> {
    await new Promise((resolve) => window.setTimeout(resolve, 750));

    if (fullName.trim().length < 2) {
      return { success: false, message: 'Please enter your full name.' };
    }
    if (!isValidEmail(email)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    if (password.length < 8) {
      return {
        success: false,
        message: 'Password must be at least 8 characters long.',
      };
    }

    // Never store passwords anywhere in browser storage.
    const profile: SessionProfile = {
      fullName: fullName.trim(),
      email: email.trim(),
      rememberEmail: false,
      isDemoSession: true,
    };
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(profile));

    return {
      success: true,
      message: 'Preview workspace profile created.',
      user: { fullName: profile.fullName, email: profile.email },
    };
  },

  getSessionProfile(): SessionProfile | null {
    try {
      const fromSession = sessionStorage.getItem(SESSION_USER_KEY);
      if (fromSession) return JSON.parse(fromSession) as SessionProfile;
      const fromLocal = localStorage.getItem(SESSION_USER_KEY);
      if (fromLocal) return JSON.parse(fromLocal) as SessionProfile;
    } catch {
      return null;
    }
    return null;
  },

  clearSessionProfile(): void {
    sessionStorage.removeItem(SESSION_USER_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
  },

  getSavedPreferences(): Record<string, unknown> | null {
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  },

  savePreferences(prefs: Record<string, unknown>): void {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  },
};
