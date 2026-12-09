import React from 'react';
import { Calendar, Check, Flag, Pencil, Trash2 } from 'lucide-react';
import type { StudyTask, TaskPriority } from '../types/study';
import { getDeadlineMeta } from '../utils/dateUtils';

interface TaskCardProps {
  task: StudyTask;
  onToggleStatus: (id: string) => void;
  onEdit: (task: StudyTask) => void;
  onRequestDelete: (task: StudyTask) => void;
}

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; textClass: string; badgeClass: string; accentClass: string }
> = {
  high: {
    label: 'High Priority',
    textClass: 'text-rose-300',
    badgeClass: 'bg-rose-500/10 border-rose-500/25',
    accentClass: 'via-rose-500/50',
  },
  medium: {
    label: 'Medium Priority',
    textClass: 'text-amber-300',
    badgeClass: 'bg-amber-500/10 border-amber-500/25',
    accentClass: 'via-amber-500/45',
  },
  low: {
    label: 'Low Priority',
    textClass: 'text-slate-300',
    badgeClass: 'bg-slate-800/80 border-slate-700/70',
    accentClass: 'via-slate-500/35',
  },
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleStatus,
  onEdit,
  onRequestDelete,
}) => {
  const isCompleted = task.status === 'completed';
  const deadlineMeta = getDeadlineMeta(task);
  const priorityInfo = PRIORITY_CONFIG[task.priority];

  const urgencyTextClass =
    deadlineMeta.urgency === 'overdue'
      ? 'text-rose-300 bg-rose-500/10 border-rose-500/25'
      : deadlineMeta.urgency === 'due-today' || deadlineMeta.urgency === 'due-soon'
        ? 'text-amber-300 bg-amber-500/10 border-amber-500/25'
        : deadlineMeta.urgency === 'completed'
          ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25'
          : 'text-slate-300 bg-slate-800/70 border-slate-700/60';

  return (
    <article
      className={`group relative rounded-xl border p-5 flex flex-col justify-between gap-4 overflow-hidden card-hover ${
        isCompleted
          ? 'bg-[#0F1520]/90 border-slate-800/60'
          : 'bg-[#111827]/95 border-slate-800/90 hover:border-slate-700'
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
          isCompleted ? 'via-emerald-500/35' : priorityInfo.accentClass
        } to-transparent`}
      />

      <div className="space-y-3">
        {/* Card Header: Completion Toggle + Subject Title + Actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onToggleStatus(task.id)}
              aria-label={
                isCompleted
                  ? `Mark "${task.subject}" as pending`
                  : `Mark "${task.subject}" as completed`
              }
              aria-pressed={isCompleted}
              className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 btn-icon-smooth cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isCompleted
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 hover:bg-emerald-500/30 shadow-sm shadow-emerald-950/50'
                  : 'bg-slate-900/80 border-slate-700 text-transparent hover:border-blue-400 hover:bg-blue-500/10'
              }`}
            >
              <Check
                className={`w-3.5 h-3.5 stroke-[2.5] transition-transform duration-200 ${
                  isCompleted ? 'scale-100' : 'scale-75'
                }`}
                aria-hidden="true"
              />
            </button>

            <div className="min-w-0">
              <h3
                className={`font-display text-base font-semibold leading-snug break-words transition-colors ${
                  isCompleted ? 'text-slate-400 line-through' : 'text-slate-100'
                }`}
              >
                {task.subject}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {isCompleted ? 'Completed' : 'Pending'}
              </p>
            </div>
          </div>

          {/* Edit & Delete Affordances */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.subject}"`}
              title="Edit task"
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 rounded-lg btn-icon-smooth cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete(task)}
              aria-label={`Delete "${task.subject}"`}
              title="Delete task"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg btn-icon-smooth cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Description */}
        <p
          className={`text-sm leading-relaxed break-words ${
            isCompleted ? 'text-slate-500' : 'text-slate-300'
          }`}
        >
          {task.description || 'No study notes added for this task.'}
        </p>
      </div>

      {/* Footer Metadata Strip */}
      <div className="pt-3.5 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-medium ${priorityInfo.textClass} ${priorityInfo.badgeClass}`}
          >
            <Flag className="w-3 h-3" aria-hidden="true" />
            <span>{priorityInfo.label}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 text-slate-400 font-mono tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>{deadlineMeta.formattedDate}</span>
          </span>
        </div>

        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-medium tabular-nums ${urgencyTextClass}`}
        >
          {deadlineMeta.relativeLabel}
        </span>
      </div>
    </article>
  );
};
