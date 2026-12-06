export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(value >= 10 || idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Empty' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  hint: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: 'Empty', hint: 'Enter at least 8 characters' };
  }
  let points = 0;
  if (password.length >= 8) points += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points += 1;
  if (/\d/.test(password)) points += 1;
  if (/[^A-Za-z0-9]/.test(password)) points += 1;

  if (password.length < 6 || points <= 1) {
    return {
      score: 1,
      label: 'Weak',
      hint: 'Add uppercase letters, numbers, and symbols',
    };
  }
  if (points === 2) {
    return {
      score: 2,
      label: 'Fair',
      hint: 'Add a number or special character to strengthen',
    };
  }
  if (points === 3) {
    return {
      score: 3,
      label: 'Good',
      hint: 'Strong mix; add a symbol or extra length for maximum safety',
    };
  }
  return {
    score: 4,
    label: 'Strong',
    hint: 'Meets all complexity guidelines',
  };
}

export interface ExportValidationResult {
  valid: boolean;
  format?: 'txt' | 'zip';
  error?: string;
}

export function validateWhatsAppExportFile(file: {
  name: string;
  size: number;
}): ExportValidationResult {
  const lower = file.name.toLowerCase().trim();
  const isTxt = lower.endsWith('.txt');
  const isZip = lower.endsWith('.zip');

  if (!isTxt && !isZip) {
    return {
      valid: false,
      error:
        'Unsupported file format. Please upload an authorized WhatsApp export (.txt or .zip).',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected export file is empty (0 bytes).',
    };
  }
  const maxBytes = 50 * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: 'File exceeds the 50 MB frontend simulation limit.',
    };
  }
  return {
    valid: true,
    format: isZip ? 'zip' : 'txt',
  };
}
