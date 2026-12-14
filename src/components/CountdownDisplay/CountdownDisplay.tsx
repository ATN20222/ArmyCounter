import React from 'react';
import { Bell, BellOff, Calendar, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Language, Reminder } from '../../types/reminder';
import {
  calculateCountdown,
  formatCountdownSentence,
} from '../../utils/countdown';
import { formatLocalizedDate } from '../../utils/dateUtils';

interface CountdownDisplayProps {
  reminder: Reminder;
  language: Language;
  referenceDate: Date;
  onOpenDetails: (reminder: Reminder) => void;
  onEdit: (reminder: Reminder) => void;
  onToggleNotification: (reminder: Reminder) => void;
}

export const CountdownDisplay: React.FC<CountdownDisplayProps> = ({
  reminder,
  language,
  referenceDate,
  onOpenDetails,
  onEdit,
  onToggleNotification,
}) => {
  const { t } = useTranslation();
  const countdown = calculateCountdown(reminder.eventDate, referenceDate);
  const formattedDate = formatLocalizedDate(reminder.eventDate, language);
  const sentence = formatCountdownSentence(
    reminder.title,
    countdown.daysRemaining,
    language
  );

  const getUnitLabel = () => {
    if (countdown.isToday) return t('home.todayBadge');
    if (countdown.isPast) return t('home.pastBadge');
    if (countdown.daysRemaining === 1) return t('home.dayRemainingUnit');
    if (
      language === 'ar' &&
      countdown.daysRemaining >= 3 &&
      countdown.daysRemaining <= 10
    ) {
      return t('home.daysRemainingFewUnit');
    }
    return t('home.daysRemainingUnit');
  };

  return (
    <section
      aria-label={t('home.featuredLabel')}
      className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-b from-white to-slate-50/80 dark:from-slate-900 dark:to-slate-900/60 p-6 sm:p-8 shadow-xs"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
          {t('home.featuredLabel')}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleNotification(reminder)}
            aria-label={
              reminder.notificationEnabled
                ? t('home.notifyOn')
                : t('home.notifyOff')
            }
            aria-pressed={reminder.notificationEnabled}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            {reminder.notificationEnabled ? (
              <Bell className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            ) : (
              <BellOff className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onEdit(reminder)}
            aria-label={t('details.edit')}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <Pencil className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenDetails(reminder)}
        className="mt-4 block w-full text-start focus-visible:outline-2 focus-visible:outline-teal-600 rounded-2xl"
      >
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {reminder.title}
        </h2>

        <div className="mt-6 flex items-baseline gap-3">
          {countdown.isToday ? (
            <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-teal-700 dark:text-teal-400">
              {t('home.todayBadge')}
            </span>
          ) : (
            <>
              <span className="text-6xl sm:text-7xl font-extrabold tracking-tight tabular-nums text-teal-700 dark:text-teal-400">
                {countdown.absDays}
              </span>
              <span className="text-base sm:text-lg font-medium text-slate-600 dark:text-slate-300">
                {getUnitLabel()}
              </span>
            </>
          )}
        </div>

        <p className="mt-4 text-base sm:text-lg font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
          {sentence}
        </p>

        {reminder.description && (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {reminder.description}
          </p>
        )}

        <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{formattedDate}</span>
          <span aria-hidden="true">·</span>
          <span>
            {reminder.notificationEnabled
              ? t('home.notifyOn')
              : t('home.notifyOff')}
          </span>
        </div>
      </button>
    </section>
  );
};
