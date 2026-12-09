import React from 'react';

interface DashboardSummaryProps {
  totalCount: number;
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  highPriorityPendingCount: number;
}

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({
  totalCount,
  completedCount,
  pendingCount,
  overdueCount,
  highPriorityPendingCount,
}) => {
  const completionRate = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <section
      aria-label="Study progress summary"
      className="bg-[#111827] border border-slate-800/80 rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/80">
        {/* Total Tasks */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-slate-400">Total Tasks</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-slate-50 tabular-nums">
              {totalCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {totalCount === 1 ? '1 study item' : `${totalCount} study items`}
            </span>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-slate-400">Completed</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-400 tabular-nums">
              {completedCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {completedCount === 1 ? '1 finished' : `${completedCount} finished`}
            </span>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-slate-400">Pending</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-amber-400 tabular-nums">
              {pendingCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {overdueCount > 0
                ? `${overdueCount} overdue`
                : highPriorityPendingCount > 0
                  ? `${highPriorityPendingCount} high priority`
                  : 'On schedule'}
            </span>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13px] font-medium text-slate-400">Completion Progress</span>
            <span className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
              {completionRate}%
            </span>
          </div>
          <div className="space-y-2">
            <div
              role="progressbar"
              aria-valuenow={completionRate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Study task completion progress"
              className="h-2 w-full rounded-full bg-slate-800 overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ease-out ${
                  completionRate === 100 && totalCount > 0 ? 'bg-emerald-500' : 'bg-blue-500'
                }`}
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              {totalCount === 0
                ? 'Add a task to start tracking progress'
                : `${completedCount} of ${totalCount} tasks completed`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
