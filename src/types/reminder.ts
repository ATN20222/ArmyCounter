export type Language = 'ar' | 'en';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface Reminder {
  id: string;
  title: string;
  eventDate: string; // Local calendar date in YYYY-MM-DD format
  description?: string;
  notificationEnabled: boolean;
  completed?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ReminderInput {
  title: string;
  eventDate: string;
  description?: string;
  notificationEnabled: boolean;
}

export interface NotificationHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  title: string;
  body: string;
  reminderId?: string;
  sentAt: number;
}

export interface AppSettings {
  language: Language;
  theme: ThemePreference;
  globalNotificationsEnabled: boolean;
  notificationTime: string; // HH:mm (24h), default "06:00"
  lastNotificationDate: string | null; // YYYY-MM-DD
  notificationHistory: NotificationHistoryEntry[];
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  reminders: Reminder[];
  settings: AppSettings;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  language: 'ar',
  theme: 'system',
  globalNotificationsEnabled: false,
  notificationTime: '06:00',
  lastNotificationDate: null,
  notificationHistory: [],
};
