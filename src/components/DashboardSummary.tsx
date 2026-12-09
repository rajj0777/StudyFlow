import React from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import type { StatusFilter } from '../types/study';

interface DashboardSummaryProps {
  totalCount: number;
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  highPriorityPendingCount: number;
  activeStatus?: StatusFilter;
  onSelectStatus?: (status: StatusFilter) => void;
}

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({
  totalCount,
  completedCount,
  pendingCount,
  overdueCount,
  highPriorityPendingCount,
  activeStatus,
  onSelectStatus,
}) => {
  const completionRate = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const isAllComplete = completionRate === 100 && totalCount > 0;

  const progressLabel =
    totalCount === 0
      ? 'Ready to start'
      : isAllComplete
        ? 'All caught up'
        : completionRate >= 60
          ? 'On track'
          : 'In progress';

  const interactiveCardClass = (status: StatusFilter, activeRingClass: string) => {
    const isActive = activeStatus === status;
    return [
      'group relative text-left rounded-xl border p-5 flex flex-col justify-between gap-4 overflow-hidden card-hover',
      onSelectStatus ? 'cursor-pointer btn-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500' : '',
      isActive
        ? `bg-[#141D2F] ${activeRingClass}`
        : 'bg-[#111827]/95 border-slate-800/80 hover:border-slate-700/90',
    ]
      .filter(Boolean)
      .join(' ');
  };

  return (
    <section
      aria-label="Study progress summary"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* Total Tasks */}
      <button
        type="button"
        disabled={!onSelectStatus}
        onClick={() => onSelectStatus?.('all')}
        className={interactiveCardClass('all', 'border-blue-500/60 shadow-lg shadow-blue-950/30')}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"
        />
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="text-[13px] font-medium text-slate-400 group-hover:text-slate-300 transition-colors">
            Total Tasks
          </span>
          <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-3 w-full">
          <span className="font-mono text-2xl sm:text-3xl font-semibold text-slate-50 tabular-nums">
            {totalCount}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800/80 text-slate-300 tabular-nums">
            {totalCount === 1 ? '1 study item' : `${totalCount} study items`}
          </span>
        </div>
      </button>

      {/* Completed Tasks */}
      <button
        type="button"
        disabled={!onSelectStatus}
        onClick={() => onSelectStatus?.('completed')}
        className={interactiveCardClass(
          'completed',
          'border-emerald-500/60 shadow-lg shadow-emerald-950/30'
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"
        />
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="text-[13px] font-medium text-slate-400 group-hover:text-slate-300 transition-colors">
            Completed
          </span>
          <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-3 w-full">
          <span className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-400 tabular-nums">
            {completedCount}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 tabular-nums">
            {completedCount === 1 ? '1 finished' : `${completedCount} finished`}
          </span>
        </div>
      </button>

      {/* Pending Tasks */}
      <button
        type="button"
        disabled={!onSelectStatus}
        onClick={() => onSelectStatus?.(overdueCount > 0 && pendingCount === overdueCount ? 'overdue' : 'pending')}
        className={interactiveCardClass(
          'pending',
          'border-amber-500/60 shadow-lg shadow-amber-950/30'
        )}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
            overdueCount > 0 ? 'via-rose-500/55' : 'via-amber-500/50'
          } to-transparent`}
        />
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="text-[13px] font-medium text-slate-400 group-hover:text-slate-300 transition-colors">
            Pending
          </span>
          <span
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
              overdueCount > 0
                ? 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
            }`}
          >
            {overdueCount > 0 ? (
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Clock className="w-4 h-4" aria-hidden="true" />
            )}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-3 w-full">
          <span className="font-mono text-2xl sm:text-3xl font-semibold text-amber-400 tabular-nums">
            {pendingCount}
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border tabular-nums ${
              overdueCount > 0
                ? 'bg-rose-500/10 text-rose-300 border-rose-500/25'
                : highPriorityPendingCount > 0
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700/60'
            }`}
          >
            {overdueCount > 0
              ? `${overdueCount} overdue`
              : highPriorityPendingCount > 0
                ? `${highPriorityPendingCount} high priority`
                : 'On schedule'}
          </span>
        </div>
      </button>

      {/* Overall Progress Bar */}
      <div className="relative rounded-xl border border-slate-800/80 bg-[#111827]/95 hover:border-slate-700/90 p-5 flex flex-col justify-between gap-3.5 overflow-hidden card-hover">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
            isAllComplete ? 'via-emerald-500/60' : 'via-cyan-500/50'
          } to-transparent`}
        />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-[13px] font-medium text-slate-400 truncate">Progress</span>
          </div>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${
              isAllComplete
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
            }`}
          >
            {progressLabel}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">
              {completionRate}%
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              {totalCount === 0
                ? 'No tasks yet'
                : `${completedCount} of ${totalCount} done`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Study task completion progress"
            className="h-2.5 w-full rounded-full bg-slate-800/90 overflow-hidden p-0.5"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                isAllComplete
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-400 shadow-[0_0_10px_rgba(59,130,246,0.45)]'
              }`}
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
