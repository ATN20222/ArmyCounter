import React, { useRef, useState } from 'react';
import {
  Database,
  Download,
  Palette,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type {
  AppSettings,
  BackupPayload,
  Language,
  Reminder,
  ThemePreference,
} from '../../types/reminder';
import type { PermissionState } from '../../services/notificationService';
import {
  exportBackupToFile,
  parseAndValidateBackup,
} from '../../services/backupService';
import { LanguageSwitcher } from '../../components/LanguageSwitcher/LanguageSwitcher';
import { ThemeSwitcher } from '../../components/ThemeSwitcher/ThemeSwitcher';
import { NotificationSettings } from '../../components/NotificationSettings/NotificationSettings';
import { PWAInstallButton } from '../../components/PWAInstallButton/PWAInstallButton';
import { ConfirmationDialog } from '../../components/ConfirmationDialog/ConfirmationDialog';

interface SettingsProps {
  settings: AppSettings;
  reminders: Reminder[];
  permission: PermissionState;
  onChangeLanguage: (lang: Language) => void;
  onChangeTheme: (theme: ThemePreference) => void;
  onToggleGlobalNotifications: (enable: boolean) => Promise<PermissionState>;
  onChangeNotificationTime: (time: string) => void;
  onRequestNotificationPermission: () => Promise<PermissionState>;
  onSendTestNotification: () => Promise<boolean>;
  onImportBackup: (
    payload: BackupPayload,
    mode: 'merge' | 'replace'
  ) => Promise<{ importedCount: number; skippedDuplicates: number }>;
  onClearAllData: () => Promise<void>;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  reminders,
  permission,
  onChangeLanguage,
  onChangeTheme,
  onToggleGlobalNotifications,
  onChangeNotificationTime,
  onRequestNotificationPermission,
  onSendTestNotification,
  onImportBackup,
  onClearAllData,
}) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [pendingBackup, setPendingBackup] = useState<BackupPayload | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleExport = () => {
    exportBackupToFile(reminders, settings);
    setBackupFeedback({ type: 'success', text: t('backup.exportSuccess') });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.valid || !result.payload) {
        setBackupFeedback({
          type: 'error',
          text: t(result.errorKey ?? 'backup.invalidSchema'),
        });
        return;
      }
      setPendingBackup(result.payload);
    } catch {
      setBackupFeedback({ type: 'error', text: t('backup.invalidJson') });
    }
  };

  const handleImportMode = async (mode: 'merge' | 'replace') => {
    if (!pendingBackup) return;
    const payload = pendingBackup;
    setPendingBackup(null);

    const res = await onImportBackup(payload, mode);
    if (mode === 'replace') {
      setBackupFeedback({
        type: 'success',
        text: t('backup.importReplaced', { imported: res.importedCount }),
      });
    } else {
      setBackupFeedback({
        type: 'success',
        text: t('backup.importSuccess', {
          imported: res.importedCount,
          skipped: res.skippedDuplicates,
        }),
      });
    }
  };

  const handleConfirmClear = async () => {
    setConfirmClearOpen(false);
    await onClearAllData();
    setBackupFeedback({ type: 'success', text: t('backup.clearedSuccess') });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        {t('settings.title')}
      </h1>

      {/* Language & Theme */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Palette className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('settings.appearance')}
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {t('settings.language')}
          </span>
          <LanguageSwitcher value={settings.language} onChange={onChangeLanguage} />
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {t('settings.theme')}
          </span>
          <ThemeSwitcher value={settings.theme} onChange={onChangeTheme} />
        </div>
      </section>

      {/* Daily Notification Settings */}
      <NotificationSettings
        settings={settings}
        permission={permission}
        onToggleGlobal={onToggleGlobalNotifications}
        onChangeTime={onChangeNotificationTime}
        onRequestPermission={onRequestNotificationPermission}
        onSendTest={onSendTestNotification}
      />

      {/* PWA Installation */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Smartphone className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('settings.appInstallTitle')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t('settings.appInstallDesc')}
        </p>
        <div>
          <PWAInstallButton variant="settings" />
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Database className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('settings.backupTitle')}
          </h2>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {t('settings.backupWarning')}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 transition-colors"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t('settings.exportData')}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              void handleFileChange(e);
            }}
            className="hidden"
            aria-label={t('settings.importData')}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{t('settings.importData')}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 px-4 py-2 text-sm font-semibold text-rose-700 dark:text-rose-300 transition-colors"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('settings.clearAllData')}</span>
          </button>
        </div>

        {backupFeedback && (
          <p
            role="status"
            className={`text-xs font-medium ${
              backupFeedback.type === 'success'
                ? 'text-teal-700 dark:text-teal-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {backupFeedback.text}
          </p>
        )}
      </section>

      {/* Import Confirmation Dialog */}
      <ConfirmationDialog
        open={Boolean(pendingBackup)}
        title={t('confirm.importTitle')}
        message={t('confirm.importMessage', {
          count: pendingBackup?.reminders.length ?? 0,
        })}
        confirmLabel={t('confirm.importReplace')}
        secondaryActionLabel={t('confirm.importMerge')}
        cancelLabel={t('confirm.cancel')}
        destructive
        onConfirm={() => {
          void handleImportMode('replace');
        }}
        onSecondaryAction={() => {
          void handleImportMode('merge');
        }}
        onCancel={() => setPendingBackup(null)}
      />

      {/* Clear All Data Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmClearOpen}
        title={t('confirm.clearTitle')}
        message={t('confirm.clearMessage')}
        confirmLabel={t('confirm.clearConfirm')}
        cancelLabel={t('confirm.cancel')}
        destructive
        onConfirm={() => {
          void handleConfirmClear();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
