import type {
  AppSettings,
  Language,
  NotificationHistoryEntry,
  Reminder,
} from '../types/reminder';
import {
  calculateCountdown,
  formatCountdownSentence,
  partitionAndSortReminders,
} from '../utils/countdown';
import { getLocalDateString, getLocalTimeString } from '../utils/dateUtils';
import { generateId } from './reminderService';

export type PermissionState = NotificationPermission | 'unsupported';

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): PermissionState {
  if (!isNotificationSupported()) return 'unsupported';
  return window.Notification.permission;
}

export async function requestNotificationPermission(): Promise<PermissionState> {
  if (!isNotificationSupported()) return 'unsupported';
  if (window.Notification.permission === 'granted') return 'granted';
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

export function getActiveNotifiableReminders(
  reminders: Reminder[],
  referenceDate: Date = new Date()
): Reminder[] {
  const { upcoming } = partitionAndSortReminders(reminders, referenceDate);
  return upcoming.filter((r) => r.notificationEnabled);
}

export function buildDailyNotificationContent(
  reminders: Reminder[],
  language: Language,
  referenceDate: Date = new Date()
): { title: string; body: string; primaryReminderId?: string } | null {
  const eligible = getActiveNotifiableReminders(reminders, referenceDate);
  if (eligible.length === 0) return null;

  const primary = eligible[0];
  const countdown = calculateCountdown(primary.eventDate, referenceDate);
  if (countdown.isPast) return null;

  const title = language === 'ar' ? 'صباح الخير! 🔔' : 'Good Morning! 🔔';
  let body = formatCountdownSentence(primary.title, countdown.daysRemaining, language);

  if (eligible.length > 1) {
    const othersCount = eligible.length - 1;
    const suffix =
      language === 'ar'
        ? ` (+${othersCount} تذكير آخر قادم)`
        : ` (+${othersCount} more upcoming)`;
    body += suffix;
  }

  return {
    title,
    body,
    primaryReminderId: primary.id,
  };
}

export async function dispatchBrowserNotification(
  title: string,
  body: string,
  reminderId?: string,
  tag = 'daily-countdown-reminder'
): Promise<boolean> {
  if (!isNotificationSupported() || window.Notification.permission !== 'granted') {
    return false;
  }

  const options: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
    data: {
      url: '/',
      reminderId,
    },
  };

  try {
    if ('serviceWorker' in navigator) {
      const registration = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      if (registration && 'showNotification' in registration) {
        await registration.showNotification(title, options);
        return true;
      }
    }
  } catch {
    // Fall back to direct Web Notification constructor below
  }

  try {
    const notification = new window.Notification(title, options);
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
}

export function hasScheduledTimePassed(
  notificationTime: string,
  now: Date = new Date()
): boolean {
  const currentHHmm = getLocalTimeString(now);
  return currentHHmm >= notificationTime;
}

export function shouldSendDailyNotification(
  settings: AppSettings,
  reminders: Reminder[],
  now: Date = new Date()
): boolean {
  if (!settings.globalNotificationsEnabled) return false;
  if (getNotificationPermission() !== 'granted') return false;

  const todayStr = getLocalDateString(now);
  if (settings.lastNotificationDate === todayStr) return false;

  if (!hasScheduledTimePassed(settings.notificationTime, now)) return false;

  return getActiveNotifiableReminders(reminders, now).length > 0;
}

export function msUntilNextScheduledCheck(
  notificationTime: string,
  lastNotificationDate: string | null,
  now: Date = new Date()
): number {
  const [hoursStr, minutesStr] = notificationTime.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 60 * 60 * 1000;
  }

  const todayStr = getLocalDateString(now);
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0,
    0
  );

  // If already sent today or scheduled time already passed today, schedule for tomorrow
  if (lastNotificationDate === todayStr || target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }

  return Math.max(1000, target.getTime() - now.getTime());
}

export function createNotificationHistoryEntry(
  title: string,
  body: string,
  reminderId?: string,
  now: Date = new Date()
): NotificationHistoryEntry {
  return {
    id: generateId(),
    date: getLocalDateString(now),
    time: getLocalTimeString(now),
    title,
    body,
    reminderId,
    sentAt: now.getTime(),
  };
}
