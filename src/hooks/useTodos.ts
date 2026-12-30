import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FilterType, TodoItem, UndoPayload } from '../types/todo';

const STORAGE_KEY = 'clearpane.tasks.v1';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isValidTodoItem(value: unknown): value is TodoItem {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.text === 'string' &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.createdAt === 'number' &&
    typeof candidate.updatedAt === 'number'
  );
}

function loadTasksFromStorage(): TodoItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTodoItem);
  } catch {
    return [];
  }
}

export function useTodos() {
  const [tasks, setTasks] = useState<TodoItem[]>(() => loadTasksFromStorage());
  const [filter, setFilter] = useState<FilterType>('all');
  const [announcement, setAnnouncement] = useState<string>('');
  const [undoState, setUndoState] = useState<UndoPayload | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const scheduleUndo = useCallback((message: string, snapshot: TodoItem[]) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoState({ message, tasksSnapshot: snapshot });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissUndo = useCallback(() => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setUndoState(null);
  }, []);

  const addTask = useCallback((rawText: string): boolean => {
    const trimmed = rawText.trim();
    if (!trimmed) return false;
    const now = Date.now();
    const newTask: TodoItem = {
      id: createId(),
      text: trimmed,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    setAnnouncement(`Added task: ${trimmed}`);
    return true;
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextCompleted = !task.completed;
        setAnnouncement(
          nextCompleted
            ? `Marked "${task.text}" as complete`
            : `Marked "${task.text}" as active`,
        );
        return {
          ...task,
          completed: nextCompleted,
          updatedAt: Date.now(),
        };
      }),
    );
  }, []);

  const updateTask = useCallback((id: string, rawText: string): boolean => {
    const trimmed = rawText.trim();
    if (!trimmed) return false;
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        if (task.text === trimmed) return task;
        setAnnouncement(`Updated task to: ${trimmed}`);
        return {
          ...task,
          text: trimmed,
          updatedAt: Date.now(),
        };
      }),
    );
    return true;
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => {
        const target = prev.find((task) => task.id === id);
        if (!target) return prev;
        scheduleUndo(`Deleted "${target.text}"`, prev);
        setAnnouncement(`Deleted task: ${target.text}`);
        return prev.filter((task) => task.id !== id);
      });
    },
    [scheduleUndo],
  );

  const clearCompleted = useCallback(() => {
    setTasks((prev) => {
      const completedCount = prev.filter((task) => task.completed).length;
      if (completedCount === 0) return prev;
      scheduleUndo(
        `Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}`,
        prev,
      );
      setAnnouncement(
        `Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}`,
      );
      return prev.filter((task) => !task.completed);
    });
  }, [scheduleUndo]);

  const undoLastAction = useCallback(() => {
    setUndoState((current) => {
      if (!current) return null;
      setTasks(current.tasksSnapshot);
      setAnnouncement('Restored previous tasks');
      return null;
    });
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  const remainingCount = useMemo(
    () => tasks.filter((task) => !task.completed).length,
    [tasks],
  );

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  );

  const filteredTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter((task) => !task.completed);
    if (filter === 'completed') return tasks.filter((task) => task.completed);
    return tasks;
  }, [tasks, filter]);

  return {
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
  };
}
