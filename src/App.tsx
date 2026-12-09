import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  AlertCircle,
  Menu,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { DashboardSummary } from './components/DashboardSummary';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FilterToolbar } from './components/FilterToolbar';
import { TaskCard } from './components/TaskCard';
import { TaskModal } from './components/TaskModal';
import type {
  PriorityFilter,
  SortOption,
  StatusFilter,
  StudyTask,
  TaskFormData,
  TaskPriority,
} from './types/study';
import { isTaskOverdue } from './utils/dateUtils';
import {
  createSeedTasks,
  generateTaskId,
  loadTasksFromStorage,
  saveTasksToStorage,
} from './utils/storage';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export default function App() {
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadTasksFromStorage());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('deadline-asc');

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  const stats = useMemo(() => {
    const totalCount = tasks.length;
    const completedCount = tasks.filter((t) => t.status === 'completed').length;
    const pendingCount = totalCount - completedCount;
    const overdueCount = tasks.filter((t) => isTaskOverdue(t)).length;
    const highPriorityPendingCount = tasks.filter(
      (t) => t.status === 'pending' && t.priority === 'high'
    ).length;

    return {
      totalCount,
      completedCount,
      pendingCount,
      overdueCount,
      highPriorityPendingCount,
    };
  }, [tasks]);

  const subjectSummaries = useMemo(() => {
    const map = new Map<string, { total: number; pending: number }>();
    for (const task of tasks) {
      const current = map.get(task.subject) ?? { total: 0, pending: 0 };
      current.total += 1;
      if (task.status === 'pending') {
        current.pending += 1;
      }
      map.set(task.subject, current);
    }
    return Array.from(map.entries())
      .map(([subject, counts]) => ({ subject, ...counts }))
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }, [tasks]);

  const subjectsList = useMemo(
    () => subjectSummaries.map((item) => item.subject),
    [subjectSummaries]
  );

  const filteredAndSortedTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (statusFilter === 'pending' && task.status !== 'pending') return false;
      if (statusFilter === 'completed' && task.status !== 'completed') return false;
      if (statusFilter === 'overdue' && !isTaskOverdue(task)) return false;

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (subjectFilter !== 'all' && task.subject !== subjectFilter) return false;

      if (normalizedQuery) {
        const matchesSubject = task.subject.toLowerCase().includes(normalizedQuery);
        const matchesDescription = task.description.toLowerCase().includes(normalizedQuery);
        if (!matchesSubject && !matchesDescription) return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      // Keep completed tasks after pending tasks when viewing 'all'
      if (statusFilter === 'all' && a.status !== b.status) {
        return a.status === 'pending' ? -1 : 1;
      }

      if (sortBy === 'deadline-asc') {
        if (a.deadline !== b.deadline) {
          return a.deadline.localeCompare(b.deadline);
        }
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }

      if (sortBy === 'priority-desc') {
        const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return a.deadline.localeCompare(b.deadline);
      }

      // newest
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter, subjectFilter, sortBy]);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditModal = (task: StudyTask) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (formData: TaskFormData, existingId?: string) => {
    const nowIso = new Date().toISOString();

    if (existingId) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === existingId
            ? {
                ...task,
                subject: formData.subject,
                description: formData.description,
                deadline: formData.deadline,
                priority: formData.priority,
                updatedAt: nowIso,
              }
            : task
        )
      );
      return;
    }

    const newTask: StudyTask = {
      id: generateTaskId(),
      subject: formData.subject,
      description: formData.description,
      deadline: formData.deadline,
      priority: formData.priority,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleStatus = (id: string) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              status: task.status === 'completed' ? 'pending' : 'completed',
              updatedAt: nowIso,
            }
          : task
      )
    );
  };

  const handleConfirmDelete = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    setTaskToDelete(null);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setSubjectFilter('all');
  };

  const handleLoadSampleTasks = () => {
    setTasks(createSeedTasks());
    handleResetFilters();
  };

  const navItems: {
    id: StatusFilter;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'all', label: 'All Tasks', count: stats.totalCount, icon: BookOpen },
    { id: 'pending', label: 'Pending', count: stats.pendingCount, icon: Clock },
    { id: 'completed', label: 'Completed', count: stats.completedCount, icon: CheckCircle2 },
    { id: 'overdue', label: 'Overdue', count: stats.overdueCount, icon: AlertCircle },
  ];

  const activeViewLabel =
    subjectFilter !== 'all'
      ? subjectFilter
      : navItems.find((item) => item.id === statusFilter)?.label ?? 'All Tasks';

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header in Sidebar */}
      <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleResetFilters();
            setIsMobileSidebarOpen(false);
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
        >
          StudyFlow
        </a>
        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-400 hover:text-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-7">
        <nav aria-label="Task views" className="space-y-1">
          <p className="px-3 pb-1.5 text-xs font-medium text-slate-500">Views</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isSelected = statusFilter === item.id && subjectFilter === 'all';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setStatusFilter(item.id);
                  setSubjectFilter('all');
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800/90 text-slate-50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Subject Directory */}
        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-xs font-medium text-slate-500">Subjects</p>
          {subjectSummaries.length === 0 ? (
            <p className="px-3 py-2 text-xs text-slate-500">No subjects added yet.</p>
          ) : (
            subjectSummaries.map((item) => {
              const isSelected = subjectFilter === item.subject;
              return (
                <button
                  key={item.subject}
                  type="button"
                  onClick={() => {
                    setSubjectFilter(isSelected ? 'all' : item.subject);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/15 text-blue-300 font-medium'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <span className="truncate text-left">{item.subject}</span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {item.total}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Developer Attribution in Sidebar Footer */}
      <div className="p-4 border-t border-slate-800/80 text-xs text-slate-500 space-y-1">
        <p className="font-medium text-slate-300">Nagaraj Wagdargi</p>
        <p>REVA University</p>
      </div>
    </div>
  );

  return (
    <div id="top" className="min-h-screen bg-[#0B0F17] text-slate-100 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-800/80 bg-[#0D121C] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0D121C] border-r border-slate-800 h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Bar Contract: Breadcrumb/Context on Left + 1 Primary Action on Right */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 bg-[#0B0F17]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-lg transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-semibold text-slate-200 lg:hidden whitespace-nowrap shrink-0">
                StudyFlow
              </span>
              <span className="text-slate-600 lg:hidden" aria-hidden="true">
                /
              </span>
              <span className="hidden lg:inline text-slate-500 whitespace-nowrap shrink-0">
                Workspace
              </span>
              <span className="hidden lg:inline text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-100 truncate">{activeViewLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-7">
          {/* Page Intro */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 text-balance">
                Academic Study Planner
              </h1>
              <p className="mt-1 text-sm sm:text-base text-slate-400">
                Organize coursework, track upcoming deadlines, and monitor study progress.
              </p>
            </div>
          </div>

          {/* Dashboard Summary & Progress Indicator */}
          <DashboardSummary
            totalCount={stats.totalCount}
            completedCount={stats.completedCount}
            pendingCount={stats.pendingCount}
            overdueCount={stats.overdueCount}
            highPriorityPendingCount={stats.highPriorityPendingCount}
          />

          {/* Search & Filter Controls */}
          <FilterToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
            subjectFilter={subjectFilter}
            onSubjectFilterChange={setSubjectFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            subjects={subjectsList}
            counts={{
              all: stats.totalCount,
              pending: stats.pendingCount,
              completed: stats.completedCount,
              overdue: stats.overdueCount,
            }}
            onResetFilters={handleResetFilters}
          />

          {/* Study Tasks Grid / Empty States */}
          <section aria-label="Study tasks list" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-200">
                Study Tasks
              </h2>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {filteredAndSortedTasks.length} of {tasks.length}
              </span>
            </div>

            {tasks.length === 0 ? (
              <div className="bg-[#111827] border border-slate-800/80 rounded-xl p-10 text-center space-y-4">
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="font-display text-lg font-semibold text-slate-100">
                    No study tasks saved yet
                  </h3>
                  <p className="text-sm text-slate-400">
                    Create your first study task with a subject, deadline, and priority to begin
                    tracking your coursework.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleOpenCreateModal}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Create First Task</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSampleTasks}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Load Sample Tasks</span>
                  </button>
                </div>
              </div>
            ) : filteredAndSortedTasks.length === 0 ? (
              <div className="bg-[#111827] border border-slate-800/80 rounded-xl p-10 text-center space-y-4">
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="font-display text-lg font-semibold text-slate-100">
                    No matching study tasks
                  </h3>
                  <p className="text-sm text-slate-400">
                    Try adjusting your search query or clearing your active status, priority, or
                    subject filters.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAndSortedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleStatus={handleToggleStatus}
                    onEdit={handleOpenEditModal}
                    onRequestDelete={setTaskToDelete}
                  />
                ))}
              </div>
            )}
          </section>
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-800/70 px-4 sm:px-6 lg:px-8 py-5 text-xs text-slate-500">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p>StudyFlow · Developed by Nagaraj Wagdargi · REVA University</p>
            <p>Tasks are saved locally in your browser via localStorage.</p>
          </div>
        </footer>
      </div>

      {/* Create / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
