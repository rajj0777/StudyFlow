export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'completed';

export type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';

export type PriorityFilter = 'all' | TaskPriority;

export type SortOption = 'deadline-asc' | 'priority-desc' | 'newest';

export interface StudyTask {
  id: string;
  subject: string;
  description: string;
  deadline: string; // YYYY-MM-DD format
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormData {
  subject: string;
  description: string;
  deadline: string;
  priority: TaskPriority;
}
