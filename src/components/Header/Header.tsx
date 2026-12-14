import React from 'react';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Language } from '../../types/reminder';
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher';

export type AppView = 'upcoming' | 'past' | 'settings';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onAddReminder: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  upcomingCount: number;
  pastCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onSelectView,
  onAddReminder,
  language,
  onChangeLanguage,
  upcomingCount,
  pastCount,
}) => {
  const { t } = useTranslation();

  const navItems: Array<{ id: AppView; label: string; count?: number }> = [
    { id: 'upcoming', label: t('nav.upcoming'), count: upcomingCount },
    { id: 'past', label: t('nav.past'), count: pastCount },
    { id: 'settings', label: t('nav.settings') },
  ];

  return (
    <header className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md md:sticky md:top-0 md:z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8 h-14 md:h-16">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('upcoming')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600 rounded-lg"
        >
          {t('app.title')}
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links (Desktop) */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-teal-700 dark:border-teal-400 text-teal-800 dark:text-teal-300'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500">
                    ({item.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (+ compact language switch on mobile) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="md:hidden">
            <LanguageSwitcher
              value={language}
              onChange={onChangeLanguage}
              compact
            />
          </div>
          <button
            type="button"
            onClick={onAddReminder}
            className="hidden md:inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t('home.addReminder')}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
