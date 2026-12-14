import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
  type BackupPayload,
  type Reminder,
  type ReminderInput,
} from '../types/reminder';
import {
  clearAllDatabaseData,
  getSettingsFromDB,
  saveSettingsInDB,
} from '../services/indexedDB';
import {
  createReminder,
  fetchAllReminders,
  removeReminder,
  setReminderCompleted,
  setReminderNotification,
  updateReminder,
} from '../services/reminderService';
import { importBackupData } from '../services/backupService';
import { partitionAndSortReminders } from '../utils/countdown';

export function useReminders(referenceDate: Date) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [loadedReminders, loadedSettings] = await Promise.all([
          fetchAllReminders(),
          getSettingsFromDB(),
        ]);
        if (!active) return;
        setReminders(loadedReminders);
        setSettings(loadedSettings);
        setStorageError(null);
      } catch (err) {
        if (!active) return;
        setStorageError(err instanceof Error ? err.message : 'INDEXEDDB_ERROR');
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const updateSettings = useCallback(
    async (updater: Partial<AppSettings> | ((prev: AppSettings) => AppSettings)) => {
      setSettings((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        saveSettingsInDB(next).catch((err) => {
          setStorageError(err instanceof Error ? err.message : 'INDEXEDDB_ERROR');
        });
        return next;
      });
    },
    []
  );

  const addReminder = useCallback(async (input: ReminderInput): Promise<Reminder> => {
    const created = await createReminder(input);
    setReminders((prev) => [...prev, created]);
    return created;
  }, []);

  const editReminder = useCallback(
    async (existing: Reminder, input: ReminderInput): Promise<Reminder> => {
      const updated = await updateReminder(existing, input);
      setReminders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      return updated;
    },
    []
  );

  const toggleNotification = useCallback(async (reminder: Reminder) => {
    const updated = await setReminderNotification(
      reminder,
      !reminder.notificationEnabled
    );
    setReminders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    return updated;
  }, []);

  const toggleCompleted = useCallback(async (reminder: Reminder) => {
    const updated = await setReminderCompleted(reminder, !reminder.completed);
    setReminders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    return updated;
  }, []);

  const deleteReminder = useCallback(async (id: string) => {
    await removeReminder(id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const applyBackupImport = useCallback(
    async (payload: BackupPayload, mode: 'merge' | 'replace') => {
      const result = await importBackupData(payload, mode, reminders, settings);
      setReminders(result.reminders);
      setSettings(result.settings);
      return result;
    },
    [reminders, settings]
  );

  const clearAllData = useCallback(async () => {
    await clearAllDatabaseData();
    setReminders([]);
    setSettings({ ...DEFAULT_APP_SETTINGS, language: settings.language, theme: settings.theme });
    await saveSettingsInDB({
      ...DEFAULT_APP_SETTINGS,
      language: settings.language,
      theme: settings.theme,
    });
  }, [settings.language, settings.theme]);

  const { upcoming, pastOrCompleted } = useMemo(
    () => partitionAndSortReminders(reminders, referenceDate),
    [reminders, referenceDate]
  );

  return {
    reminders,
    upcoming,
    pastOrCompleted,
    settings,
    isLoading,
    storageError,
    updateSettings,
    addReminder,
    editReminder,
    toggleNotification,
    toggleCompleted,
    deleteReminder,
    applyBackupImport,
    clearAllData,
  };
}
