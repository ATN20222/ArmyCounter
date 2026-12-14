import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
  type BackupPayload,
  type Reminder,
} from '../types/reminder';
import { getLocalDateString, isValidDateString, isValidTimeString } from '../utils/dateUtils';
import {
  bulkPutRemindersInDB,
  replaceRemindersInDB,
  saveSettingsInDB,
} from './indexedDB';
import { generateId } from './reminderService';

export interface BackupValidationResult {
  valid: boolean;
  payload?: BackupPayload;
  errorKey?: 'backup.invalidJson' | 'backup.invalidSchema';
}

export function createBackupPayload(
  reminders: Reminder[],
  settings: AppSettings
): BackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    reminders,
    settings,
  };
}

export function exportBackupToFile(reminders: Reminder[], settings: AppSettings): void {
  const payload = createBackupPayload(reminders, settings);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `countdown-backup-${getLocalDateString()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function isValidReminderRecord(raw: unknown): raw is Reminder {
  if (!raw || typeof raw !== 'object') return false;
  const item = raw as Record<string, unknown>;
  if (typeof item.title !== 'string' || item.title.trim().length === 0) return false;
  if (typeof item.eventDate !== 'string' || !isValidDateString(item.eventDate)) return false;
  if (typeof item.notificationEnabled !== 'boolean') return false;
  if (item.description !== undefined && typeof item.description !== 'string') return false;
  if (item.completed !== undefined && typeof item.completed !== 'boolean') return false;
  return true;
}

export function parseAndValidateBackup(rawText: string): BackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, errorKey: 'backup.invalidJson' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, errorKey: 'backup.invalidSchema' };
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.reminders)) {
    return { valid: false, errorKey: 'backup.invalidSchema' };
  }

  const normalizedReminders: Reminder[] = [];
  for (const item of obj.reminders) {
    if (!isValidReminderRecord(item)) {
      return { valid: false, errorKey: 'backup.invalidSchema' };
    }
    const now = Date.now();
    normalizedReminders.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id : generateId(),
      title: item.title.trim(),
      eventDate: item.eventDate.trim(),
      description: item.description?.trim() || undefined,
      notificationEnabled: item.notificationEnabled,
      completed: Boolean(item.completed),
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : now,
    });
  }

  const rawSettings = (obj.settings && typeof obj.settings === 'object'
    ? obj.settings
    : {}) as Record<string, unknown>;

  const settings: AppSettings = {
    language:
      rawSettings.language === 'ar' || rawSettings.language === 'en'
        ? rawSettings.language
        : DEFAULT_APP_SETTINGS.language,
    theme:
      rawSettings.theme === 'light' ||
      rawSettings.theme === 'dark' ||
      rawSettings.theme === 'system'
        ? rawSettings.theme
        : DEFAULT_APP_SETTINGS.theme,
    globalNotificationsEnabled:
      typeof rawSettings.globalNotificationsEnabled === 'boolean'
        ? rawSettings.globalNotificationsEnabled
        : DEFAULT_APP_SETTINGS.globalNotificationsEnabled,
    notificationTime:
      typeof rawSettings.notificationTime === 'string' &&
      isValidTimeString(rawSettings.notificationTime)
        ? rawSettings.notificationTime
        : DEFAULT_APP_SETTINGS.notificationTime,
    lastNotificationDate:
      typeof rawSettings.lastNotificationDate === 'string' &&
      isValidDateString(rawSettings.lastNotificationDate)
        ? rawSettings.lastNotificationDate
        : null,
    notificationHistory: Array.isArray(rawSettings.notificationHistory)
      ? rawSettings.notificationHistory.slice(0, 50)
      : [],
  };

  return {
    valid: true,
    payload: {
      version: 1,
      exportedAt:
        typeof obj.exportedAt === 'string'
          ? obj.exportedAt
          : new Date().toISOString(),
      reminders: normalizedReminders,
      settings,
    },
  };
}

export async function importBackupData(
  payload: BackupPayload,
  mode: 'replace' | 'merge',
  existingReminders: Reminder[],
  currentSettings: AppSettings
): Promise<{
  reminders: Reminder[];
  settings: AppSettings;
  importedCount: number;
  skippedDuplicates: number;
}> {
  if (mode === 'replace') {
    await replaceRemindersInDB(payload.reminders);
    await saveSettingsInDB(payload.settings);
    return {
      reminders: payload.reminders,
      settings: payload.settings,
      importedCount: payload.reminders.length,
      skippedDuplicates: 0,
    };
  }

  const existingIds = new Set(existingReminders.map((r) => r.id));
  const existingSignatures = new Set(
    existingReminders.map(
      (r) => `${r.title.trim().toLowerCase()}::${r.eventDate}`
    )
  );

  const toAdd: Reminder[] = [];
  let skippedDuplicates = 0;

  for (const item of payload.reminders) {
    const signature = `${item.title.trim().toLowerCase()}::${item.eventDate}`;
    if (existingIds.has(item.id) || existingSignatures.has(signature)) {
      skippedDuplicates += 1;
      continue;
    }
    toAdd.push(item);
    existingIds.add(item.id);
    existingSignatures.add(signature);
  }

  if (toAdd.length > 0) {
    await bulkPutRemindersInDB(toAdd);
  }

  return {
    reminders: [...existingReminders, ...toAdd],
    settings: currentSettings,
    importedCount: toAdd.length,
    skippedDuplicates,
  };
}
