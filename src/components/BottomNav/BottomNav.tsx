import React from 'react';
import { CalendarClock, CheckCheck, Plus, Settings as SettingsIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AppView } from '../Header/Header';

interface BottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onAddReminder: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  onSelectView,
  onAddReminder,
}) => {
  const { t } = useTranslation();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 items-center h-14 px-2">
        <button
          type="button"
          onClick={() => onSelectView('upcoming')}
          aria-current={activeView === 'upcoming' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
            activeView === 'upcoming'
              ? 'text-teal-700 dark:text-teal-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CalendarClock className="h-5 w-5" aria-hidden="true" />
          <span className="mt-0.5 text-[10px] truncate max-w-[72px]">
            {t('nav.upcoming')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('past')}
          aria-current={activeView === 'past' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
            activeView === 'past'
              ? 'text-teal-700 dark:text-teal-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CheckCheck className="h-5 w-5" aria-hidden="true" />
          <span className="mt-0.5 text-[10px] truncate max-w-[72px]">
            {t('nav.past')}
          </span>
        </button>

        <button
          type="button"
          onClick={onAddReminder}
          aria-label={t('home.addReminder')}
          className="flex flex-col items-center justify-center min-h-[44px] text-teal-700 dark:text-teal-400 font-semibold"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 dark:bg-teal-600 text-white shadow-xs">
            <Plus className="h-5 w-5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('settings')}
          aria-current={activeView === 'settings' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
            activeView === 'settings'
              ? 'text-teal-700 dark:text-teal-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <SettingsIcon className="h-5 w-5" aria-hidden="true" />
          <span className="mt-0.5 text-[10px] truncate max-w-[72px]">
            {t('nav.settings')}
          </span>
        </button>
      </div>
    </nav>
  );
};
