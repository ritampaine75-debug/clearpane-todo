import { useEffect, useRef, useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import type { TodoItem } from '../types/todo';

interface TaskRowProps {
  task: TodoItem;
  onToggle: (id: string) => void;
  onUpdate: (id: string, text: string) => boolean;
  onDelete: (id: string) => void;
}

export function TaskRow({ task, onToggle, onUpdate, onDelete }: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const [editError, setEditError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const shouldRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    } else if (!isEditing && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  const startEditing = () => {
    setDraft(task.text);
    setEditError('');
    setIsEditing(true);
  };

  const cancelEditing = (restoreFocus = true) => {
    shouldRestoreFocusRef.current = restoreFocus;
    setDraft(task.text);
    setEditError('');
    setIsEditing(false);
  };

  const commitEdit = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      setEditError('Task cannot be empty.');
      inputRef.current?.focus();
      return;
    }
    onUpdate(task.id, trimmed);
    shouldRestoreFocusRef.current = true;
    setEditError('');
    setIsEditing(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    commitEdit();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing(true);
    }
  };

  return (
    <li className="task-enter group px-3 sm:px-5 py-2.5 sm:py-3 transition-colors duration-150 hover:bg-white/40">
      {isEditing ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2" noValidate>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label htmlFor={`edit-task-${task.id}`} className="sr-only">
              Edit task text
            </label>
            <input
              ref={inputRef}
              id={`edit-task-${task.id}`}
              type="text"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                if (editError) setEditError('');
              }}
              onKeyDown={handleKeyDown}
              aria-invalid={editError ? 'true' : undefined}
              aria-describedby={editError ? `edit-error-${task.id}` : undefined}
              className="glass-input flex-1 min-w-0 rounded-xl px-3.5 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-500"
              placeholder="Update task..."
            />
            <div className="flex items-center justify-end gap-1.5 shrink-0">
              <button
                type="submit"
                className="focus-ring inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[var(--color-accent)] text-white text-sm font-medium transition-colors duration-150 hover:bg-[var(--color-accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                Save
              </button>
              <button
                type="button"
                onClick={() => cancelEditing(true)}
                className="focus-ring inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/60 text-slate-700 text-sm font-medium border border-slate-900/10 transition-colors duration-150 hover:bg-white/90 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                Cancel
              </button>
            </div>
          </div>
          {editError ? (
            <p
              id={`edit-error-${task.id}`}
              role="alert"
              className="text-xs font-medium text-rose-700 pl-1"
            >
              {editError}
            </p>
          ) : (
            <p className="text-xs text-slate-500 pl-1">
              Press Enter to save, or Escape to cancel
            </p>
          )}
        </form>
      ) : (
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Accessible completion toggle with generous mobile hit target */}
          <button
            type="button"
            role="checkbox"
            aria-checked={task.completed}
            aria-label={
              task.completed
                ? `Mark "${task.text}" as incomplete`
                : `Mark "${task.text}" as complete`
            }
            onClick={() => onToggle(task.id)}
            className="focus-ring inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] -ml-1.5 rounded-full shrink-0 cursor-pointer"
          >
            <span
              className={`inline-flex items-center justify-center w-[22px] h-[22px] rounded-full border transition-all duration-150 ${
                task.completed
                  ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white shadow-sm'
                  : 'bg-white/75 border-slate-900/25 text-transparent hover:border-[var(--color-accent)] hover:bg-white'
              }`}
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            </span>
          </button>

          {/* Task label — double-click to edit inline */}
          <div className="flex-1 min-w-0 py-1">
            <span
              onDoubleClick={startEditing}
              title="Double-click to edit"
              className={`block text-[15px] leading-snug break-words select-text transition-colors duration-150 ${
                task.completed
                  ? 'line-through decoration-slate-400/90 text-slate-500'
                  : 'text-slate-900'
              }`}
            >
              {task.text}
            </span>
            <span className="sr-only">{task.completed ? ' (completed)' : ' (active)'}</span>
          </div>

          {/* Inline actions */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              ref={editButtonRef}
              type="button"
              onClick={startEditing}
              aria-label={`Edit "${task.text}"`}
              title="Edit task"
              className="focus-ring inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-[36px] sm:min-h-[36px] rounded-xl text-slate-500 transition-colors duration-150 hover:text-slate-900 hover:bg-slate-900/[0.06] cursor-pointer sm:opacity-75 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete "${task.text}"`}
              title="Delete task"
              className="focus-ring inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-[36px] sm:min-h-[36px] rounded-xl text-slate-500 transition-colors duration-150 hover:text-rose-700 hover:bg-rose-600/[0.09] cursor-pointer sm:opacity-75 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
