import { CheckCheck, ListTodo } from 'lucide-react';
import type { FilterType } from '../types/todo';

interface EmptyStateProps {
  hasAnyTasks: boolean;
  filter: FilterType;
  onFocusInput: () => void;
  onResetFilter: (nextFilter: FilterType) => void;
}

export function EmptyState({
  hasAnyTasks,
  filter,
  onFocusInput,
  onResetFilter,
}: EmptyStateProps) {
  if (!hasAnyTasks) {
    return (
      <div className="px-6 py-14 sm:py-16 text-center flex flex-col items-center">
        <div
          className="w-12 h-12 rounded-2xl bg-white/70 border border-white/90 shadow-sm flex items-center justify-center text-[var(--color-accent)] mb-4"
          aria-hidden="true"
        >
          <ListTodo className="w-5 h-5" />
        </div>
        <h2
          className="font-display text-lg font-semibold text-slate-900 tracking-tight"
        >
          Your list is clear
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-xs leading-relaxed">
          Add your first task above to keep today&apos;s focus in one calm place.
        </p>
        <button
          type="button"
          onClick={onFocusInput}
          className="focus-ring mt-5 inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-white/75 text-slate-900 text-sm font-medium border border-slate-900/10 transition-colors duration-150 hover:bg-white cursor-pointer whitespace-nowrap"
        >
          Add a task
        </button>
      </div>
    );
  }

  if (filter === 'active') {
    return (
      <div className="px-6 py-12 sm:py-14 text-center flex flex-col items-center">
        <div
          className="w-12 h-12 rounded-2xl bg-white/70 border border-white/90 shadow-sm flex items-center justify-center text-[var(--color-accent)] mb-4"
          aria-hidden="true"
        >
          <CheckCheck className="w-5 h-5" />
        </div>
        <h2
          className="font-display text-lg font-semibold text-slate-900 tracking-tight"
        >
          Everything is complete
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-xs leading-relaxed">
          No active tasks remaining right now.
        </p>
        <button
          type="button"
          onClick={() => onResetFilter('all')}
          className="focus-ring mt-5 inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-white/75 text-slate-900 text-sm font-medium border border-slate-900/10 transition-colors duration-150 hover:bg-white cursor-pointer whitespace-nowrap"
        >
          View all tasks
        </button>
      </div>
    );
  }

  return (
    <div className="px-6 py-12 sm:py-14 text-center flex flex-col items-center">
      <div
        className="w-12 h-12 rounded-2xl bg-white/70 border border-white/90 shadow-sm flex items-center justify-center text-slate-500 mb-4"
        aria-hidden="true"
      >
        <CheckCheck className="w-5 h-5" />
      </div>
      <h2
        className="font-display text-lg font-semibold text-slate-900 tracking-tight"
      >
        No completed tasks yet
      </h2>
      <p className="mt-1.5 text-sm text-slate-600 max-w-xs leading-relaxed">
        Check off a task to move it into your completed view.
      </p>
      <button
        type="button"
        onClick={() => onResetFilter('active')}
        className="focus-ring mt-5 inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-white/75 text-slate-900 text-sm font-medium border border-slate-900/10 transition-colors duration-150 hover:bg-white cursor-pointer whitespace-nowrap"
      >
        View active tasks
      </button>
    </div>
  );
}
