import type { StudyTask } from '../types/study';

export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isTaskOverdue(task: StudyTask): boolean {
  if (task.status === 'completed' || !task.deadline) {
    return false;
  }
  const today = getLocalDateString(0);
  return task.deadline < today;
}

export function isTaskDueSoon(task: StudyTask, withinDays = 3): boolean {
  if (task.status === 'completed' || !task.deadline) {
    return false;
  }
  const today = getLocalDateString(0);
  const threshold = getLocalDateString(withinDays);
  return task.deadline >= today && task.deadline <= threshold;
}

export interface DeadlineMeta {
  formattedDate: string;
  relativeLabel: string;
  urgency: 'overdue' | 'due-today' | 'due-soon' | 'normal' | 'completed';
}

export function getDeadlineMeta(task: StudyTask): DeadlineMeta {
  if (!task.deadline) {
    return {
      formattedDate: 'No deadline',
      relativeLabel: 'Flexible schedule',
      urgency: task.status === 'completed' ? 'completed' : 'normal',
    };
  }

  const [yearStr, monthStr, dayStr] = task.deadline.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const targetDate = new Date(year, month - 1, day);
  const formattedDate = targetDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (task.status === 'completed') {
    return {
      formattedDate,
      relativeLabel: 'Completed',
      urgency: 'completed',
    };
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = targetDate.getTime() - todayStart.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      formattedDate,
      relativeLabel: overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`,
      urgency: 'overdue',
    };
  }

  if (diffDays === 0) {
    return {
      formattedDate,
      relativeLabel: 'Due today',
      urgency: 'due-today',
    };
  }

  if (diffDays === 1) {
    return {
      formattedDate,
      relativeLabel: 'Due tomorrow',
      urgency: 'due-soon',
    };
  }

  if (diffDays <= 3) {
    return {
      formattedDate,
      relativeLabel: `Due in ${diffDays} days`,
      urgency: 'due-soon',
    };
  }

  return {
    formattedDate,
    relativeLabel: `Due in ${diffDays} days`,
    urgency: 'normal',
  };
}
