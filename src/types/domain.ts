export type ContentType = 'pdf' | 'image' | 'video' | 'document' | 'link';

export type SortOption = 'newest' | 'oldest' | 'title-asc' | 'size-desc';

export type GroupCategory =
  | 'Product & Design'
  | 'Academic & Research'
  | 'Operations & Founders'
  | 'Community';

export interface GroupMember {
  id: string;
  groupId: string;
  name: string;
  initials: string;
  role: string;
  avatarColor: string;
  joinedAt: string;
  sharedCount: number;
  bio: string;
  lastSharedAt: string;
  topType: ContentType;
}

export interface SharedItem {
  id: string;
  groupId: string;
  memberId: string;
  memberName: string;
  memberInitials: string;
  groupName: string;
  type: ContentType;
  title: string;
  filename: string;
  messageContext: string;
  timestamp: string;
  fileSizeLabel: string;
  fileSizeBytes: number;
  url?: string;
  domain?: string;
  thumbnailUrl?: string;
  pageCount?: number;
  durationLabel?: string;
  previewSummary: string;
  previewParagraphs?: string[];
}

export interface GroupActivity {
  id: string;
  groupId: string;
  groupName: string;
  memberId: string;
  memberName: string;
  memberInitials: string;
  action: string;
  itemTitle: string;
  itemId: string;
  itemType: ContentType;
  timestamp: string;
}

export interface WhatsAppGroup {
  id: string;
  name: string;
  description: string;
  category: GroupCategory;
  memberCount: number;
  totalItems: number;
  lastExportedAt: string;
  exportFormat: 'WhatsApp .zip (with media)' | 'WhatsApp .txt (chat + links)';
  accentColor: string;
  stats: Record<ContentType, number>;
}

export interface ImportRecord {
  id: string;
  filename: string;
  groupName: string;
  fileSizeLabel: string;
  format: 'txt' | 'zip';
  messagesParsed: number;
  itemsExtracted: number;
  membersDetected: number;
  importedAt: string;
  status: 'completed' | 'failed';
  errorMessage?: string;
}

export interface DiscoveryQuery {
  groupId?: string;
  memberId?: string;
  type?: ContentType | 'all';
  query?: string;
  sort?: SortOption;
}

export interface UserPreferences {
  displayName: string;
  email: string;
  roleLabel: string;
  defaultSort: SortOption;
  reduceMotionOverride: boolean;
  showMessageContext: boolean;
}

export interface AuthValidationResult {
  success: boolean;
  message: string;
  user?: {
    fullName: string;
    email: string;
  };
}
