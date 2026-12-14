import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Language, Reminder } from '../../types/reminder';
import { formatTodayHeader } from '../../utils/dateUtils';
import { CountdownDisplay } from '../../components/CountdownDisplay/CountdownDisplay';
import { ReminderCard } from '../../components/ReminderCard/ReminderCard';
import { EmptyState } from '../../components/EmptyState/EmptyState';

interface HomeProps {
  mode: 'upcoming' | 'past';
  upcoming: Reminder[];
  pastOrCompleted: Reminder[];
  language: Language;
  referenceDate: Date;
  onAddReminder: () => void;
  onCreateSample: () => void;
  onOpenDetails: (reminder: Reminder) => void;
  onEditReminder: (reminder: Reminder) => void;
  onToggleNotification: (reminder: Reminder) => void;
}

export const Home: React.FC<HomeProps> = ({
  mode,
  upcoming,
  pastOrCompleted,
  language,
  referenceDate,
  onAddReminder,
  onCreateSample,
  onOpenDetails,
  onEditReminder,
  onToggleNotification,
}) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  const hour = referenceDate.getHours();
  const greetingKey =
    hour < 12 ? 'greeting.morning' : hour < 18 ? 'greeting.afternoon' : 'greeting.evening';
  const todayLabel = formatTodayHeader(referenceDate, language);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const sourceList = mode === 'upcoming' ? upcoming : pastOrCompleted;

  const filteredList = useMemo(() => {
    if (!normalizedQuery) return sourceList;
    return sourceList.filter((item) =>
      item.title.toLowerCase().includes(normalizedQuery)
    );
  }, [sourceList, normalizedQuery]);

  const featuredReminder = mode === 'upcoming' && upcoming.length > 0 ? upcoming[0] : null;
  const listToRender =
    mode === 'upcoming' && !normalizedQuery && featuredReminder
      ? filteredList.slice(1)
      : filteredList;

  return (
    <div className="space-y-6">
      {/* Greeting & Date Intro */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t(greetingKey)}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {todayLabel}
            {mode === 'upcoming' && upcoming.length > 0 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{t('home.summaryCount', { count: upcoming.length })}</span>
              </>
            )}
          </p>
        </div>

        {sourceList.length > 0 && (
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 ltr:left-3.5 rtl:right-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('home.searchPlaceholder')}
              aria-label={t('home.searchPlaceholder')}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 ltr:pl-10 ltr:pr-10 rtl:pr-10 rtl:pl-10 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('home.clearSearch')}
                className="absolute top-1/2 -translate-y-1/2 ltr:right-1.5 rtl:left-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Empty States */}
      {sourceList.length === 0 ? (
        <EmptyState
          mode={mode}
          onCreateFirst={onAddReminder}
          onCreateSample={mode === 'upcoming' ? onCreateSample : undefined}
        />
      ) : mode === 'upcoming' && featuredReminder && !normalizedQuery ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Featured Nearest Event */}
          <div className="lg:col-span-6">
            <CountdownDisplay
              reminder={featuredReminder}
              language={language}
              referenceDate={referenceDate}
              onOpenDetails={onOpenDetails}
              onEdit={onEditReminder}
              onToggleNotification={onToggleNotification}
            />
          </div>

          {/* Remaining Upcoming Events */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t('home.upcomingList')}
              </h2>
              <button
                type="button"
                onClick={onAddReminder}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('home.addReminder')}</span>
              </button>
            </div>

            {listToRender.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t('empty.subtitle')}
                </p>
                <button
                  type="button"
                  onClick={onAddReminder}
                  className="mt-3 min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Plus className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span>{t('home.addReminder')}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {listToRender.map((item) => (
                  <ReminderCard
                    key={item.id}
                    reminder={item}
                    language={language}
                    referenceDate={referenceDate}
                    onSelect={onOpenDetails}
                    onToggleNotification={onToggleNotification}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Search results or Past/Completed List */
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-1">
            {mode === 'upcoming' ? t('home.upcomingList') : t('home.pastList')}
          </h2>

          {filteredList.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t('home.noSearchResults')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredList.map((item) => (
                <ReminderCard
                  key={item.id}
                  reminder={item}
                  language={language}
                  referenceDate={referenceDate}
                  onSelect={onOpenDetails}
                  onToggleNotification={onToggleNotification}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
