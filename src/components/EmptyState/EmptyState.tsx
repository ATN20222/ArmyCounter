import React from 'react';
import { CalendarPlus, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface EmptyStateProps {
  mode: 'upcoming' | 'past';
  onCreateFirst: () => void;
  onCreateSample?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  mode,
  onCreateFirst,
  onCreateSample,
}) => {
  const { t } = useTranslation();

  if (mode === 'past') {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-14 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
          <CalendarPlus className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {t('empty.pastTitle')}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t('empty.pastSubtitle')}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-14 sm:px-10 sm:py-16 text-center shadow-xs">
      {/* Minimalist Calendar Horizon Illustration */}
      <svg
        viewBox="0 0 120 96"
        className="mx-auto mb-6 h-24 w-30 text-teal-700 dark:text-teal-400"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="22"
          y="18"
          width="76"
          height="64"
          rx="14"
          className="fill-teal-50 dark:fill-teal-950/50 stroke-current"
          strokeWidth="2.5"
        />
        <path
          d="M42 10V24M78 10V24M24 38H96"
          className="stroke-current"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle
          cx="60"
          cy="58"
          r="12"
          className="stroke-teal-600 dark:stroke-teal-300"
          strokeWidth="2.5"
        />
        <path
          d="M60 52V58L64 61"
          className="stroke-current"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
        {t('empty.title')}
      </h2>
      <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        {t('empty.subtitle')}
      </p>

      <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onCreateFirst}
          className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 px-6 py-3 text-sm font-semibold text-white transition-colors shadow-xs"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          <span>{t('empty.cta')}</span>
        </button>

        {onCreateSample && (
          <button
            type="button"
            onClick={onCreateSample}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors"
          >
            <Sparkles className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{t('empty.sampleCta')}</span>
          </button>
        )}
      </div>
    </div>
  );
};
