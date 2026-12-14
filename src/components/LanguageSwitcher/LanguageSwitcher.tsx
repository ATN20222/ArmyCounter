import React from 'react';
import { useTranslation } from 'react-i18next';
import type { Language } from '../../types/reminder';

interface LanguageSwitcherProps {
  value: Language;
  onChange: (lang: Language) => void;
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const { t } = useTranslation();

  if (compact) {
    const nextLang: Language = value === 'ar' ? 'en' : 'ar';
    return (
      <button
        type="button"
        onClick={() => onChange(nextLang)}
        aria-label={t('settings.language')}
        className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
      >
        {value === 'ar' ? 'EN' : 'عربي'}
      </button>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1"
      role="group"
      aria-label={t('settings.language')}
    >
      <button
        type="button"
        onClick={() => onChange('ar')}
        aria-pressed={value === 'ar'}
        className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
          value === 'ar'
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        {t('settings.languageAr')}
      </button>
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={value === 'en'}
        className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
          value === 'en'
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        {t('settings.languageEn')}
      </button>
    </div>
  );
};
