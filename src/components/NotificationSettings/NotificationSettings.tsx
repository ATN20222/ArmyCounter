import React, { useState } from 'react';
import { Bell, Clock, Info, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AppSettings } from '../../types/reminder';
import type { PermissionState } from '../../services/notificationService';
import { formatLocalizedShortDate, formatTimeDisplay } from '../../utils/dateUtils';

interface NotificationSettingsProps {
  settings: AppSettings;
  permission: PermissionState;
  onToggleGlobal: (enable: boolean) => Promise<PermissionState>;
  onChangeTime: (time: string) => void;
  onRequestPermission: () => Promise<PermissionState>;
  onSendTest: () => Promise<boolean>;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  settings,
  permission,
  onToggleGlobal,
  onChangeTime,
  onRequestPermission,
  onSendTest,
}) => {
  const { t } = useTranslation();
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const getPermissionLabel = () => {
    switch (permission) {
      case 'granted':
        return t('settings.permissionGranted');
      case 'denied':
        return t('settings.permissionDenied');
      case 'default':
        return t('settings.permissionDefault');
      default:
        return t('settings.permissionUnsupported');
    }
  };

  const handleTest = async () => {
    const ok = await onSendTest();
    setFeedback(
      ok
        ? { type: 'success', text: t('settings.testSent') }
        : { type: 'error', text: t('settings.testFailed') }
    );
  };

  return (
    <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
      <div className="flex items-center gap-2.5">
        <Bell className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t('settings.notificationsTitle')}
        </h2>
      </div>

      {/* Global Notifications Switch */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t('settings.globalNotifications')}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t('settings.globalNotificationsDesc')}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={settings.globalNotificationsEnabled && permission === 'granted'}
          aria-label={t('settings.globalNotifications')}
          onClick={() => {
            void onToggleGlobal(!settings.globalNotificationsEnabled);
          }}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-teal-600 ${
            settings.globalNotificationsEnabled && permission === 'granted'
              ? 'bg-teal-700 dark:bg-teal-600'
              : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
              settings.globalNotificationsEnabled && permission === 'granted'
                ? 'ltr:translate-x-6 rtl:-translate-x-6'
                : 'ltr:translate-x-1 rtl:-translate-x-1'
            }`}
          />
        </button>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Notification Time */}
        <div>
          <label
            htmlFor="daily-notification-time"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
          >
            <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>{t('settings.notificationTime')}</span>
          </label>
          <input
            id="daily-notification-time"
            type="time"
            value={settings.notificationTime}
            onChange={(e) => {
              if (e.target.value) onChangeTime(e.target.value);
            }}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        {/* Permission Status */}
        <div className="flex flex-col justify-between rounded-2xl bg-slate-50 dark:bg-slate-950/60 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t('settings.permissionStatus')}
          </span>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span
              className={`text-sm font-semibold ${
                permission === 'granted'
                  ? 'text-teal-700 dark:text-teal-400'
                  : permission === 'denied'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              {getPermissionLabel()}
            </span>

            {permission === 'default' && (
              <button
                type="button"
                onClick={() => {
                  void onRequestPermission();
                }}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-xs font-semibold text-white transition-colors"
              >
                {t('settings.requestPermission')}
              </button>
            )}
          </div>
        </div>
      </div>

      {permission === 'denied' && (
        <p
          role="alert"
          className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 px-4 py-3 text-xs leading-relaxed text-rose-800 dark:text-rose-200"
        >
          {t('settings.permissionDeniedHelp')}
        </p>
      )}

      {/* Test Notification Action */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            void handleTest();
          }}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors"
        >
          <Send className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <span>{t('settings.testNotification')}</span>
        </button>

        {feedback && (
          <span
            role="status"
            className={`text-xs font-medium ${
              feedback.type === 'success'
                ? 'text-teal-700 dark:text-teal-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {feedback.text}
          </span>
        )}
      </div>

      {/* Honest Browser Limitation Note */}
      <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-4 flex items-start gap-3">
        <Info
          className="h-4.5 w-4.5 shrink-0 mt-0.5 text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
        <div>
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {t('settings.limitationTitle')}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {t('settings.limitationBody')}
          </p>
        </div>
      </div>

      {/* Local Notification History */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {t('settings.historyTitle')}
        </h3>
        {settings.notificationHistory.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {t('settings.historyEmpty')}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {settings.notificationHistory.slice(0, 5).map((entry) => (
              <li key={entry.id} className="py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {entry.body}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {formatLocalizedShortDate(entry.date, settings.language)} ·{' '}
                    {formatTimeDisplay(entry.time, settings.language)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
