import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { StudyTask, TaskFormData, TaskPriority } from '../types/study';
import { getLocalDateString } from '../utils/dateUtils';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  onClose: () => void;
  onSave: (data: TaskFormData, existingId?: string) => void;
}

const SUGGESTED_SUBJECTS = [
  'Data Structures & Algorithms',
  'Operating Systems',
  'Database Management Systems',
  'Computer Networks',
  'Machine Learning',
  'Software Engineering',
  'Discrete Mathematics',
  'Web Technologies',
];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  onClose,
  onSave,
}) => {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [error, setError] = useState('');

  const subjectInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setSubject(editingTask.subject);
      setDescription(editingTask.description);
      setDeadline(editingTask.deadline);
      setPriority(editingTask.priority);
    } else {
      setSubject('');
      setDescription('');
      setDeadline(getLocalDateString(2));
      setPriority('medium');
    }
    setError('');

    const timer = window.setTimeout(() => {
      subjectInputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedSubject = subject.trim();
    const trimmedDescription = description.trim();

    if (!trimmedSubject) {
      setError('Please enter a subject name.');
      subjectInputRef.current?.focus();
      return;
    }

    if (!deadline) {
      setError('Please select a target deadline.');
      return;
    }

    onSave(
      {
        subject: trimmedSubject,
        description: trimmedDescription,
        deadline,
        priority,
      },
      editingTask?.id
    );
    onClose();
  };

  const priorities: { value: TaskPriority; label: string; activeStyle: string }[] = [
    {
      value: 'high',
      label: 'High',
      activeStyle: 'bg-rose-500/15 border-rose-500/60 text-rose-300',
    },
    {
      value: 'medium',
      label: 'Medium',
      activeStyle: 'bg-amber-500/15 border-amber-500/60 text-amber-300',
    },
    {
      value: 'low',
      label: 'Low',
      activeStyle: 'bg-slate-700/60 border-slate-500 text-slate-100',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#111827] border border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-modal-enter">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <h2 id="task-modal-title" className="font-display text-lg font-semibold text-slate-100">
            {editingTask ? 'Edit Study Task' : 'New Study Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg btn-icon-smooth cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="task-subject" className="block text-sm font-medium text-slate-200">
              Subject
            </label>
            <input
              ref={subjectInputRef}
              id="task-subject"
              type="text"
              list="subject-suggestions"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Data Structures & Algorithms"
              maxLength={80}
              className="w-full h-11 px-3.5 bg-[#0B0F17] border border-slate-800 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
            />
            <datalist id="subject-suggestions">
              {SUGGESTED_SUBJECTS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="task-description" className="block text-sm font-medium text-slate-200">
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline chapters to revise, problem sets, or lab deliverables..."
              maxLength={400}
              className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-slate-800 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="task-deadline" className="block text-sm font-medium text-slate-200">
                Deadline
              </label>
              <input
                id="task-deadline"
                type="date"
                value={deadline}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  if (error) setError('');
                }}
                className="w-full h-11 px-3.5 bg-[#0B0F17] border border-slate-800 rounded-lg text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-200">Priority</span>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Task priority">
                {priorities.map((option) => {
                  const isSelected = priority === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setPriority(option.value)}
                      className={`h-11 px-2 text-xs font-medium rounded-lg border btn-smooth cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? option.activeStyle
                          : 'bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-slate-100 bg-slate-800/70 hover:bg-slate-800 rounded-lg btn-smooth whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg btn-smooth btn-primary-glow whitespace-nowrap shrink-0 cursor-pointer"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
