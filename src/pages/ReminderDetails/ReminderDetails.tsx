import React, { useEffect } from 'react';
import {
  Bell,
  BellOff,
  Calendar,
  CheckCircle2,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Language, Reminder } from '../../types/reminder';
import {
  calculateCountdown,
  formatCountdownSentence,
  formatRemainingDaysLabel,
} from '../../utils/countdown';
import { formatLocalizedDate } from '../../utils/dateUtils';

interface ReminderDetailsProps {
  reminder: Reminder | null;
  language: Language;
  referenceDate: Date;
  onClose: () => void;
  onEdit: (reminder: Reminder) => void;
  onDelete: (reminder: Reminder) => void;
  onToggleNotification: (reminder: Reminder) => void;
  onToggleCompleted: (reminder: Reminder) => void;
}

export const ReminderDetails: React.FC<ReminderDetailsProps> = ({
  reminder,
  language,
  referenceDate,
  onClose,
  onEdit,
  onDelete,
  onToggleNotification,
  onToggleCompleted,
}) => {
  const { t } = useTranslation();

  useEffect(() => {
    if (!reminder) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reminder, onClose]);

  if (!reminder) return null;

  const countdown = calculateCountdown(reminder.eventDate, referenceDate);
  const formattedDate = formatLocalizedDate(reminder.eventDate, language);
  const sentence = formatCountdownSentence(
    reminder.title,
    countdown.daysRemaining,
    language
  );
  const remainingLabel = reminder.completed
    ? t('details.statusCompleted')
    : formatRemainingDaysLabel(countdown.daysRemaining, language);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-details-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              {t('details.title')}
            </span>
            <h2
              id="reminder-details-title"
              className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug"
            >
              {reminder.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('details.close')}
            className="min-h-[44px] min-w-[44px] -m-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Big Remaining Counter */}
        <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 p-5">
          <div className="flex items-baseline gap-2.5">
            {!reminder.completed && !countdown.isToday ? (
              <>
                <span className="text-5xl font-extrabold tracking-tight tabular-nums text-teal-700 dark:text-teal-400">
                  {countdown.absDays}
                </span>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {remainingLabel}
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-teal-700 dark:text-teal-400">
                {remainingLabel}
              </span>
            )}
          </div>
          {!reminder.completed && (
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {sentence}
            </p>
          )}
        </div>

        {/* Metadata List */}
        <dl className="mt-5 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
          <div className="py-3 flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{t('details.targetDate')}</span>
            </dt>
            <dd className="font-medium text-slate-900 dark:text-slate-100">
              {formattedDate}
            </dd>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              {reminder.notificationEnabled ? (
                <Bell className="h-4 w-4" aria-hidden="true" />
              ) : (
                <BellOff className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{t('details.notifications')}</span>
            </dt>
            <dd>
              <button
                type="button"
                onClick={() => onToggleNotification(reminder)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  reminder.notificationEnabled
                    ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {reminder.notificationEnabled
                  ? t('details.notificationsOn')
                  : t('details.notificationsOff')}
              </button>
            </dd>
          </div>

          <div className="py-3">
            <dt className="text-slate-500 dark:text-slate-400 mb-1">
              {t('details.description')}
            </dt>
            <dd className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {reminder.description || t('details.noDescription')}
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onToggleCompleted(reminder)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {reminder.completed ? (
              <>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{t('details.markActive')}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <span>{t('details.markCompleted')}</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(reminder)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 transition-colors"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>{t('details.edit')}</span>
            </button>

            <button
              type="button"
              onClick={() => onDelete(reminder)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t('details.delete')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
