import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppSettings, Reminder } from '../types/reminder';
import {
  buildDailyNotificationContent,
  createNotificationHistoryEntry,
  dispatchBrowserNotification,
  getNotificationPermission,
  msUntilNextScheduledCheck,
  requestNotificationPermission,
  shouldSendDailyNotification,
  type PermissionState,
} from '../services/notificationService';
import { getLocalDateString } from '../utils/dateUtils';

interface UseNotificationsOptions {
  reminders: Reminder[];
  settings: AppSettings;
  isLoaded: boolean;
  onUpdateSettings: (
    updater: Partial<AppSettings> | ((prev: AppSettings) => AppSettings)
  ) => Promise<void>;
  testSampleTitle: string;
  testSampleBody: string;
}

export function useNotifications({
  reminders,
  settings,
  isLoaded,
  onUpdateSettings,
  testSampleTitle,
  testSampleBody,
}: UseNotificationsOptions) {
  const [permission, setPermission] = useState<PermissionState>(() =>
    getNotificationPermission()
  );

  const latestRef = useRef({ reminders, settings, onUpdateSettings });
  latestRef.current = { reminders, settings, onUpdateSettings };

  const inFlightRef = useRef(false);

  const refreshPermission = useCallback(() => {
    setPermission(getNotificationPermission());
  }, []);

  const checkAndTriggerDailyNotification = useCallback(async () => {
    if (!isLoaded || inFlightRef.current) return;
    const {
      reminders: currentReminders,
      settings: currentSettings,
      onUpdateSettings: update,
    } = latestRef.current;

    const now = new Date();
    if (!shouldSendDailyNotification(currentSettings, currentReminders, now)) {
      return;
    }

    const content = buildDailyNotificationContent(
      currentReminders,
      currentSettings.language,
      now
    );
    if (!content) return;

    inFlightRef.current = true;
    try {
      const sent = await dispatchBrowserNotification(
        content.title,
        content.body,
        content.primaryReminderId
      );

      if (sent) {
        const todayStr = getLocalDateString(now);
        const entry = createNotificationHistoryEntry(
          content.title,
          content.body,
          content.primaryReminderId,
          now
        );

        await update((prev) => ({
          ...prev,
          lastNotificationDate: todayStr,
          notificationHistory: [entry, ...prev.notificationHistory].slice(0, 30),
        }));
      }
    } finally {
      inFlightRef.current = false;
    }
  }, [isLoaded]);

  // Check immediately on app open / data load & schedule next check
  useEffect(() => {
    if (!isLoaded) return;

    refreshPermission();
    void checkAndTriggerDailyNotification();

    if (!settings.globalNotificationsEnabled || permission !== 'granted') {
      return;
    }

    let timeoutId: number | undefined;

    const scheduleNext = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      const delay = msUntilNextScheduledCheck(
        settings.notificationTime,
        settings.lastNotificationDate,
        new Date()
      );
      timeoutId = window.setTimeout(() => {
        void checkAndTriggerDailyNotification().then(() => {
          scheduleNext();
        });
      }, delay);
    };

    scheduleNext();

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        refreshPermission();
        void checkAndTriggerDailyNotification();
        scheduleNext();
      }
    };

    window.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      window.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
    };
  }, [
    isLoaded,
    settings.globalNotificationsEnabled,
    settings.notificationTime,
    settings.lastNotificationDate,
    reminders,
    permission,
    checkAndTriggerDailyNotification,
    refreshPermission,
  ]);

  const requestPermission = useCallback(async (): Promise<PermissionState> => {
    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === 'granted') {
      await onUpdateSettings({ globalNotificationsEnabled: true });
    }
    return result;
  }, [onUpdateSettings]);

  const toggleGlobalNotifications = useCallback(
    async (enable: boolean): Promise<PermissionState> => {
      if (!enable) {
        await onUpdateSettings({ globalNotificationsEnabled: false });
        return permission;
      }

      const currentPerm = getNotificationPermission();
      if (currentPerm === 'granted') {
        setPermission('granted');
        await onUpdateSettings({ globalNotificationsEnabled: true });
        return 'granted';
      }

      if (currentPerm === 'default') {
        const requested = await requestNotificationPermission();
        setPermission(requested);
        if (requested === 'granted') {
          await onUpdateSettings({ globalNotificationsEnabled: true });
        }
        return requested;
      }

      setPermission(currentPerm);
      return currentPerm;
    },
    [onUpdateSettings, permission]
  );

  const sendTestNotification = useCallback(async (): Promise<boolean> => {
    let currentPerm = getNotificationPermission();
    if (currentPerm === 'default') {
      currentPerm = await requestNotificationPermission();
      setPermission(currentPerm);
    }
    if (currentPerm !== 'granted') return false;

    const now = new Date();
    const content = buildDailyNotificationContent(
      reminders,
      settings.language,
      now
    );

    const title = content?.title ?? testSampleTitle;
    const body = content?.body ?? testSampleBody;

    const sent = await dispatchBrowserNotification(
      title,
      body,
      content?.primaryReminderId,
      'test-countdown-notification'
    );

    if (sent) {
      const entry = createNotificationHistoryEntry(
        title,
        body,
        content?.primaryReminderId,
        now
      );
      await onUpdateSettings((prev) => ({
        ...prev,
        notificationHistory: [entry, ...prev.notificationHistory].slice(0, 30),
      }));
    }

    return sent;
  }, [onUpdateSettings, reminders, settings.language, testSampleBody, testSampleTitle]);

  return {
    permission,
    requestPermission,
    toggleGlobalNotifications,
    sendTestNotification,
    refreshPermission,
  };
}
