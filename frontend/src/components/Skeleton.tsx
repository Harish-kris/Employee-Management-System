import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800"></div>
      </div>
      <div className="mt-4 h-8 w-16 rounded bg-slate-200 dark:bg-slate-800"></div>
      <div className="mt-2 h-4 w-32 rounded bg-slate-200 dark:bg-slate-800"></div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 5 }) => {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="h-6 w-1/4 rounded bg-slate-200 dark:bg-slate-800"></div>
      </div>
      <div className="p-4 space-y-4">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex space-x-4">
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div
                key={cIdx}
                className={`h-4 rounded bg-slate-200 dark:bg-slate-800 ${
                  cIdx === 0 ? 'w-1/6' : cIdx === 1 ? 'w-1/4' : 'flex-1'
                }`}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center space-y-4 md:flex-row md:space-x-6 md:space-y-0">
          <div className="h-24 w-24 rounded-full bg-slate-200 dark:bg-slate-800"></div>
          <div className="flex-1 space-y-2 text-center md:text-left">
            <div className="h-6 w-48 rounded bg-slate-200 dark:bg-slate-800"></div>
            <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800"></div>
            <div className="h-4 w-64 rounded bg-slate-200 dark:bg-slate-800"></div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="h-6 w-36 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-4 w-4/5 rounded bg-slate-200 dark:bg-slate-800"></div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="h-6 w-36 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800"></div>
        </div>
      </div>
    </div>
  );
};
