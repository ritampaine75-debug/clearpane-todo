import { useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw, X } from 'lucide-react';
import { EmptyState } from './components/EmptyState';
import { TaskRow } from './components/TaskRow';
import { useTodos } from './hooks/useTodos';
import type { FilterType } from './types/todo';

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export default function App() {
  const {
    tasks,
    filteredTasks,
    filter,
    setFilter,
    remainingCount,
    completedCount,
    announcement,
    undoState,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    clearCompleted,
    undoLastAction,
    dismissUndo,
  } = useTodos();

  const [newTaskText, setNewTaskText] = useState('');
  const [inputError, setInputError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }).format(new Date());
    } catch {
      return new Date().toDateString();
    }
  }, []);

  const totalCount = tasks.length;
  const completionRatio = totalCount > 0 ? completedCount / totalCount : 0;

  const remainingLabel = `${remainingCount} ${remainingCount === 1 ? 'task' : 'tasks'} left`;

  const handleAddSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const added = addTask(newTaskText);
    if (!added) {
      setInputError('Enter a task description before adding.');
      inputRef.current?.focus();
      return;
    }
    setNewTaskText('');
    setInputError('');
    if (filter === 'completed') {
      setFilter('all');
    }
    inputRef.current?.focus();
  };

  const focusNewTaskInput = () => {
    inputRef.current?.focus();
  };

  return (
    <div className="relative min-h-[100svh] flex flex-col">
      {/* Ambient layered gradient backdrop for glass refraction */}
      <div className="ambient-canvas" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="orb-drift-a absolute -top-24 -left-16 h-[28rem] w-[28rem] rounded-full bg-sky-200/55 blur-3xl" />
        <div className="orb-drift-b absolute top-1/3 -right-24 h-[30rem] w-[30rem] rounded-full bg-teal-200/45 blur-3xl" />
        <div className="orb-drift-a absolute -bottom-28 left-1/4 h-[26rem] w-[26rem] rounded-full bg-indigo-200/45 blur-3xl" />
      </div>
      <div className="ambient-grain" aria-hidden="true" />

      {/* Screen-reader live status region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Main centered workspace */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-10 pb-24 sm:pt-16 sm:pb-20 flex flex-col">
        {/* Clean editorial header */}
        <header className="mb-6 sm:mb-8 flex items-end justify-between gap-4 px-1">
          <div className="min-w-0">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Clearpane
            </h1>
            <p className="mt-1 text-sm text-slate-600">{formattedDate}</p>
          </div>
          <p
            className="text-sm font-medium text-slate-700 tabular-nums whitespace-nowrap shrink-0 pb-0.5"
            aria-label={`${remainingLabel} out of ${totalCount} total`}
          >
            {remainingLabel}
          </p>
        </header>

        {/* Primary frosted-glass task panel */}
        <section
          aria-label="To-do list workspace"
          className="glass-panel rounded-[26px] overflow-hidden"
        >
          {/* Add task form */}
          <form
            onSubmit={handleAddSubmit}
            noValidate
            className="p-4 sm:p-6 border-b border-slate-900/[0.07]"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="new-task-input" className="sr-only">
                New task
              </label>
              <input
                ref={inputRef}
                id="new-task-input"
                type="text"
                value={newTaskText}
                onChange={(event) => {
                  setNewTaskText(event.target.value);
                  if (inputError) setInputError('');
                }}
                placeholder="What needs to get done?"
                autoComplete="off"
                aria-invalid={inputError ? 'true' : undefined}
                aria-describedby={inputError ? 'new-task-error' : undefined}
                className="glass-input flex-1 min-w-0 min-h-[46px] rounded-2xl px-4 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="focus-ring inline-flex items-center justify-center gap-1.5 min-h-[46px] px-5 py-2.5 rounded-2xl bg-[var(--color-accent)] text-white text-sm font-semibold shadow-sm transition-colors duration-150 hover:bg-[var(--color-accent-hover)] active:scale-[0.99] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                Add
              </button>
            </div>
            {inputError && (
              <p
                id="new-task-error"
                role="alert"
                className="mt-2 text-xs font-medium text-rose-700 pl-1"
              >
                {inputError}
              </p>
            )}
          </form>

          {/* Interactive filter tabs and unboxed summary metadata */}
          <div className="px-4 sm:px-6 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-900/[0.06] bg-white/25">
            <div
              role="group"
              aria-label="Filter tasks"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/[0.05] self-start sm:self-auto"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFilter(option.value)}
                    className={`focus-ring min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white/90 text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5 text-xs text-slate-600 tabular-nums">
              <span>
                {completedCount} of {totalCount} done
              </span>
              {completedCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={clearCompleted}
                    className="focus-ring rounded px-1.5 py-1 -mx-1 font-medium text-slate-700 underline decoration-slate-400/70 underline-offset-2 transition-colors duration-150 hover:text-rose-700 hover:decoration-rose-500/70 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear completed
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Hairline progress bar indicating task completion */}
          {totalCount > 0 && (
            <div className="h-[2px] w-full bg-slate-900/[0.05] overflow-hidden" aria-hidden="true">
              <div
                className="h-full w-full origin-left bg-[var(--color-accent)]/75 transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${completionRatio})` }}
              />
            </div>
          )}

          {/* Task list or empty state */}
          {filteredTasks.length > 0 ? (
            <ul aria-label="Tasks" className="divide-y divide-slate-900/[0.06]">
              {filteredTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  onUpdate={updateTask}
                  onDelete={deleteTask}
                />
              ))}
            </ul>
          ) : (
            <EmptyState
              hasAnyTasks={totalCount > 0}
              filter={filter}
              onFocusInput={focusNewTaskInput}
              onResetFilter={setFilter}
            />
          )}
        </section>

        {/* Quiet usage note */}
        <footer className="mt-5 px-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-slate-600/90 text-center">
          <span>Saved automatically in this browser</span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span>Double-click any task to edit</span>
        </footer>
      </main>

      {/* Accessible floating undo toast */}
      {undoState && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter glass-toast fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 max-w-[calc(100vw-2rem)] rounded-2xl px-4 py-2.5 text-sm text-white"
        >
          <span className="truncate">{undoState.message}</span>
          <button
            type="button"
            onClick={undoLastAction}
            className="focus-ring inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-sky-200 hover:bg-white/10 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Undo
          </button>
          <button
            type="button"
            onClick={dismissUndo}
            aria-label="Dismiss notification"
            className="focus-ring inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors duration-150 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
