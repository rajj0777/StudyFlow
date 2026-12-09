import type { StudyTask } from '../types/study';
import { getLocalDateString } from './dateUtils';

const TASKS_STORAGE_KEY = 'studyflow_tasks_v1';
const INITIALIZED_FLAG_KEY = 'studyflow_initialized_v1';

export function createSeedTasks(): StudyTask[] {
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'task-dsa-graphs',
      subject: 'Data Structures & Algorithms',
      description:
        'Revise Dijkstra shortest path, Bellman-Ford, and topological sort. Solve 5 practice graph traversal problems before lab evaluation.',
      deadline: getLocalDateString(1),
      priority: 'high',
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-os-scheduling',
      subject: 'Operating Systems',
      description:
        'Summarize CPU scheduling algorithms (Round Robin, SJF, MLFQ) and prepare concurrency semaphore notes for Module 3 quiz.',
      deadline: getLocalDateString(3),
      priority: 'medium',
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-dbms-normalization',
      subject: 'Database Management Systems',
      description:
        'Complete ER-to-relational schema conversion worksheet and verify BCNF decomposition examples for the internal assessment.',
      deadline: getLocalDateString(0),
      priority: 'high',
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-cn-tcp',
      subject: 'Computer Networks',
      description:
        'Review TCP three-way handshake, congestion control window diagrams, and subnetting numericals from lecture slides.',
      deadline: getLocalDateString(-1),
      priority: 'low',
      status: 'completed',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

function isValidTask(item: unknown): item is StudyTask {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.subject === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.deadline === 'string' &&
    (candidate.priority === 'high' || candidate.priority === 'medium' || candidate.priority === 'low') &&
    (candidate.status === 'pending' || candidate.status === 'completed')
  );
}

export function loadTasksFromStorage(): StudyTask[] {
  try {
    const initialized = window.localStorage.getItem(INITIALIZED_FLAG_KEY);
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);

    if (!initialized && raw === null) {
      const seeded = createSeedTasks();
      window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(seeded));
      window.localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
      return seeded;
    }

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks: StudyTask[]): void {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    window.localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
