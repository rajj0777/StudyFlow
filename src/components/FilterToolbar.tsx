import React from 'react';
import { Search, X } from 'lucide-react';
import type { PriorityFilter, SortOption, StatusFilter } from '../types/study';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (status: StatusFilter) => void;
  priorityFilter: PriorityFilter;
  onPriorityFilterChange: (priority: PriorityFilter) => void;
  subjectFilter: string;
  onSubjectFilterChange: (subject: string) => void;
  sortBy: SortOption;
  onSortByChange: (sort: SortOption) => void;
  subjects: string[];
  counts: {
    all: number;
    pending: number;
    completed: number;
    overdue: number;
  };
  onResetFilters: () => void;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  subjectFilter,
  onSubjectFilterChange,
  sortBy,
  onSortByChange,
  subjects,
  counts,
  onResetFilters,
}) => {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    subjectFilter !== 'all';

  const statusTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'completed', label: 'Completed', count: counts.completed },
    { id: 'overdue', label: 'Overdue', count: counts.overdue },
  ];

  return (
    <section
      aria-label="Search and filter tasks"
      className="rounded-xl border border-slate-800/80 bg-[#111827]/70 p-4 space-y-3.5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by subject or description..."
            aria-label="Search study tasks"
            className="w-full h-10 pl-10 pr-9 bg-[#0B0F17]/90 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 rounded btn-icon-smooth cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={priorityFilter}
            onChange={(e) => onPriorityFilterChange(e.target.value as PriorityFilter)}
            aria-label="Filter by priority"
            className="h-10 px-3 bg-[#0B0F17]/90 border border-slate-800 hover:border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => onSubjectFilterChange(e.target.value)}
            aria-label="Filter by subject"
            className="h-10 px-3 bg-[#0B0F17]/90 border border-slate-800 hover:border-slate-700 rounded-lg text-sm text-slate-200 max-w-[200px] focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            <option value="all">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortOption)}
            aria-label="Sort tasks"
            className="h-10 px-3 bg-[#0B0F17]/90 border border-slate-800 hover:border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            <option value="deadline-asc">Sort: Earliest Deadline</option>
            <option value="priority-desc">Sort: Highest Priority</option>
            <option value="newest">Sort: Recently Added</option>
          </select>
        </div>
      </div>

      {/* Segmented Status Tabs & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Task status filter"
          className="inline-flex items-center gap-1 p-1 bg-[#0B0F17]/90 border border-slate-800/80 rounded-lg overflow-x-auto max-w-full"
        >
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onStatusFilterChange(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md btn-smooth whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-200 border border-blue-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-blue-300' : 'text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 btn-smooth whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>
    </section>
  );
};
