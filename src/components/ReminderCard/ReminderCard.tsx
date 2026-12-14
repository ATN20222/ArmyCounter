import React from 'react';
import { Bell, BellOff, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Language, Reminder } from '../../types/reminder';
import {
  calculateCountdown,
  formatRemainingDaysLabel,
} from '../../utils/countdown';
import { formatLocalizedShortDate } from '../../utils/dateUtils';

interface ReminderCardProps {
  reminder: Reminder;
  language: Language;
  referenceDate: Date;
  onSelect: (reminder: Reminder) => void;
  onToggleNotification: (reminder: Reminder) => void;
}

export const ReminderCard: React.FC<ReminderCardProps> = ({
  reminder,
  language,
  referenceDate,
  onSelect,
  onToggleNotification,
}) => {
  const { t } = useTranslation();
  const countdown = calculateCountdown(reminder.eventDate, referenceDate);
  const formattedDate = formatLocalizedShortDate(reminder.eventDate, language);
  const remainingLabel = reminder.completed
    ? t('home.completedBadge')
    : formatRemainingDaysLabel(countdown.daysRemaining, language);

  const DisclosureIcon = language === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
      <button
        type="button"
        onClick={() => onSelect(reminder)}
        className="flex flex-1 min-w-0 items-center gap-3.5 text-start focus-visible:outline-2 focus-visible:outline-teal-600 rounded-xl"
      >
        <div
          className={`flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-xl tabular-nums ${
            reminder.completed
              ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              : countdown.isToday
              ? 'bg-teal-700 text-white dark:bg-teal-600'
              : countdown.isTomorrow
              ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200'
              : countdown.isPast
              ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              : 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
          }`}
        >
          {reminder.completed ? (
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          ) : (
            <span className="text-xl font-bold leading-none">
              {countdown.absDays}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className={`truncate text-base font-semibold ${
              reminder.completed
                ? 'line-through text-slate-500 dark:text-slate-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {reminder.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span>{remainingLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
          </div>
        </div>
      </button>

      <div className="flex items-center gap-1 shrink-0">
        {!reminder.completed && !countdown.isPast && (
          <button
            type="button"
            onClick={() => onToggleNotification(reminder)}
            aria-label={
              reminder.notificationEnabled
                ? t('home.notifyOn')
                : t('home.notifyOff')
            }
            aria-pressed={reminder.notificationEnabled}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            {reminder.notificationEnabled ? (
              <Bell
                className="h-4.5 w-4.5 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
            ) : (
              <BellOff className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelect(reminder)}
          aria-label={t('details.title')}
          className="min-h-[44px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors"
        >
          <DisclosureIcon className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
