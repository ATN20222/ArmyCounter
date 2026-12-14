import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ThemePreference } from '../../types/reminder';

interface ThemeSwitcherProps {
  value: ThemePreference;
  onChange: (theme: ThemePreference) => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ value, onChange }) => {
  const { t } = useTranslation();

  const options: Array<{ id: ThemePreference; label: string; icon: React.ReactNode }> = [
    { id: 'light', label: t('settings.themeLight'), icon: <Sun className="h-4 w-4" aria-hidden="true" /> },
    { id: 'dark', label: t('settings.themeDark'), icon: <Moon className="h-4 w-4" aria-hidden="true" /> },
    { id: 'system', label: t('settings.themeSystem'), icon: <Monitor className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1"
      role="group"
      aria-label={t('settings.theme')}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={`min-h-[40px] flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
