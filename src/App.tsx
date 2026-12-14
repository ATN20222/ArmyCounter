import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { applyDocumentLanguage } from './i18n';
import type { Language, Reminder, ReminderInput, ThemePreference } from './types/reminder';
import { useCountdownClock } from './hooks/useCountdown';
import { useReminders } from './hooks/useReminders';
import { useNotifications } from './hooks/useNotifications';
import { Header, type AppView } from './components/Header/Header';
import { BottomNav } from './components/BottomNav/BottomNav';
import { OfflineIndicator } from './components/OfflineIndicator/OfflineIndicator';
import { ReminderForm } from './components/ReminderForm/ReminderForm';
import { ConfirmationDialog } from './components/ConfirmationDialog/ConfirmationDialog';
import { Home } from './pages/Home/Home';
import { ReminderDetails } from './pages/ReminderDetails/ReminderDetails';
import { Settings } from './pages/Settings/Settings';

export function App() {
  const { t, i18n } = useTranslation();
  const referenceDate = useCountdownClock();

  const {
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
  } = useReminders(referenceDate);

  const [activeView, setActiveView] = useState<AppView>('upcoming');
  const [formOpen, setFormOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [selectedReminderId, setSelectedReminderId] = useState<string | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Reminder | null>(null);

  const {
    permission,
    requestPermission,
    toggleGlobalNotifications,
    sendTestNotification,
  } = useNotifications({
    reminders,
    settings,
    isLoaded: !isLoading,
    onUpdateSettings: updateSettings,
    testSampleTitle: t('settings.testSampleTitle'),
    testSampleBody: t('settings.testSampleBody'),
  });

  // Sync i18next & RTL/LTR with persisted language setting
  useEffect(() => {
    if (i18n.language !== settings.language) {
      void i18n.changeLanguage(settings.language);
    }
    applyDocumentLanguage(settings.language);
  }, [i18n, settings.language]);

  // Sync Light/Dark/System theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        settings.theme === 'dark' ||
        (settings.theme === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Handle Service Worker notification click postMessage to open specific reminder
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OPEN_REMINDER' && event.data?.reminderId) {
        setActiveView('upcoming');
        setSelectedReminderId(event.data.reminderId);
      }
    };
    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, []);

  const selectedReminder =
    reminders.find((r) => r.id === selectedReminderId) ?? null;

  const handleChangeLanguage = useCallback(
    (lang: Language) => {
      void updateSettings({ language: lang });
    },
    [updateSettings]
  );

  const handleChangeTheme = useCallback(
    (theme: ThemePreference) => {
      void updateSettings({ theme });
    },
    [updateSettings]
  );

  const handleOpenCreate = () => {
    setEditingReminder(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (reminder: Reminder) => {
    setSelectedReminderId(null);
    setEditingReminder(reminder);
    setFormOpen(true);
  };

  const handleSaveForm = async (input: ReminderInput) => {
    if (editingReminder) {
      await editReminder(editingReminder, input);
    } else {
      await addReminder(input);
    }
    setFormOpen(false);
    setEditingReminder(null);
  };

  const handleCreateSample = async () => {
    await addReminder({
      title: t('empty.sampleTitle'),
      eventDate: '2027-03-01',
      description: t('empty.sampleDescription'),
      notificationEnabled: true,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return;
    const targetId = deleteCandidate.id;
    setDeleteCandidate(null);
    if (selectedReminderId === targetId) {
      setSelectedReminderId(null);
    }
    await deleteReminder(targetId);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <OfflineIndicator />

      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onAddReminder={handleOpenCreate}
        language={settings.language}
        onChangeLanguage={handleChangeLanguage}
        upcomingCount={upcoming.length}
        pastCount={pastOrCompleted.length}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:py-8">
        {storageError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          >
            {t('errors.indexedDbUnavailable')}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-8 w-44 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
            <div className="h-56 w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800" />
          </div>
        ) : activeView === 'settings' ? (
          <Settings
            settings={settings}
            reminders={reminders}
            permission={permission}
            onChangeLanguage={handleChangeLanguage}
            onChangeTheme={handleChangeTheme}
            onToggleGlobalNotifications={toggleGlobalNotifications}
            onChangeNotificationTime={(time) => {
              void updateSettings({ notificationTime: time });
            }}
            onRequestNotificationPermission={requestPermission}
            onSendTestNotification={sendTestNotification}
            onImportBackup={applyBackupImport}
            onClearAllData={clearAllData}
          />
        ) : (
          <Home
            mode={activeView}
            upcoming={upcoming}
            pastOrCompleted={pastOrCompleted}
            language={settings.language}
            referenceDate={referenceDate}
            onAddReminder={handleOpenCreate}
            onCreateSample={() => {
              void handleCreateSample();
            }}
            onOpenDetails={(r) => setSelectedReminderId(r.id)}
            onEditReminder={handleOpenEdit}
            onToggleNotification={(r) => {
              void toggleNotification(r);
            }}
          />
        )}
      </main>

      <BottomNav
        activeView={activeView}
        onSelectView={setActiveView}
        onAddReminder={handleOpenCreate}
      />

      <ReminderForm
        open={formOpen}
        initialReminder={editingReminder}
        onSave={handleSaveForm}
        onCancel={() => {
          setFormOpen(false);
          setEditingReminder(null);
        }}
      />

      <ReminderDetails
        reminder={selectedReminder}
        language={settings.language}
        referenceDate={referenceDate}
        onClose={() => setSelectedReminderId(null)}
        onEdit={handleOpenEdit}
        onDelete={(r) => setDeleteCandidate(r)}
        onToggleNotification={(r) => {
          void toggleNotification(r);
        }}
        onToggleCompleted={(r) => {
          void toggleCompleted(r);
        }}
      />

      <ConfirmationDialog
        open={Boolean(deleteCandidate)}
        title={t('confirm.deleteTitle')}
        message={t('confirm.deleteMessage', {
          title: deleteCandidate?.title ?? '',
        })}
        confirmLabel={t('confirm.deleteConfirm')}
        cancelLabel={t('confirm.cancel')}
        destructive
        onConfirm={() => {
          void handleConfirmDelete();
        }}
        onCancel={() => setDeleteCandidate(null)}
      />
    </div>
  );
}

export default App;
