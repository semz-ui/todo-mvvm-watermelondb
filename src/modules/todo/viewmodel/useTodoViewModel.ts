import { create } from 'zustand';
import { TodoRepository } from '../repository/TodoRepository';
import { Todo } from '../model/Todo';
import { CreateTodoInput, UpdateTodoInput } from '../../../shared/types';
import { database } from '../../../core/database';

export type FilterType = 'all' | 'pending' | 'completed';

interface TodoState {
  allTodos: Todo[];
  filteredTodos: Todo[];
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  filter: FilterType;
  setFilter: (filter: FilterType) => void;
  fetchTodos: () => Promise<void>;
  createTodo: (input: CreateTodoInput) => Promise<void>;
  updateTodo: (id: string, input: UpdateTodoInput) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  clearCompleted: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const repository = new TodoRepository(database);

const filterTodos = (todos: Todo[], filter: FilterType): Todo[] => {
  switch (filter) {
    case 'pending':
      return todos.filter((t) => !t.isCompleted);
    case 'completed':
      return todos.filter((t) => t.isCompleted);
    default:
      return todos;
  }
};

export const useTodoStore = create<TodoState>((set, get) => ({
  allTodos: [],
  filteredTodos: [],
  isLoading: true,
  isSyncing: false,
  error: null,
  filter: 'all',

  setFilter: (filter: FilterType) => {
    const { allTodos } = get();
    set({ filter, filteredTodos: filterTodos(allTodos, filter) });
  },

  fetchTodos: async () => {
    try {
      set({ isLoading: true, error: null });
      const { filter } = get();
      const allTodos = await repository.getAll();
      const filteredTodos = filterTodos(allTodos, filter);
      set({ allTodos, filteredTodos, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch todos',
      });
    }
  },

  createTodo: async (input: CreateTodoInput) => {
    try {
      set({ error: null });
      await repository.create(input);
      await get().fetchTodos();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create todo',
      });
    }
  },

  updateTodo: async (id: string, input: UpdateTodoInput) => {
    try {
      set({ error: null });
      await repository.update(id, input);
      await get().fetchTodos();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update todo',
      });
    }
  },

  toggleTodo: async (id: string) => {
    try {
      set({ error: null });
      await repository.toggleComplete(id);
      await get().fetchTodos();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to toggle todo',
      });
    }
  },

  deleteTodo: async (id: string) => {
    try {
      set({ error: null });
      await repository.delete(id);
      await get().fetchTodos();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete todo',
      });
    }
  },

  clearCompleted: async () => {
    try {
      set({ error: null });
      await repository.deleteCompleted();
      await get().fetchTodos();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to clear completed',
      });
    }
  },

  syncNow: async () => {
    try {
      set({ isSyncing: true, error: null });
      await repository.manualSync();
      await get().fetchTodos();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to sync',
      });
    } finally {
      set({ isSyncing: false });
    }
  },
}));

export function useTodoViewModel() {
  const store = useTodoStore();

  const stats = {
    total: store.allTodos.length,
    completed: store.allTodos.filter((t) => t.isCompleted).length,
    pending: store.allTodos.filter((t) => !t.isCompleted).length,
  };

  const pendingSyncCount = store.allTodos.filter((t) => t.needsSync).length;

  return {
    todos: store.filteredTodos,
    isLoading: store.isLoading,
    isSyncing: store.isSyncing,
    error: store.error,
    filter: store.filter,
    stats,
    pendingSyncCount,
    setFilter: store.setFilter,
    fetchTodos: store.fetchTodos,
    createTodo: store.createTodo,
    updateTodo: store.updateTodo,
    toggleTodo: store.toggleTodo,
    deleteTodo: store.deleteTodo,
    clearCompleted: store.clearCompleted,
    syncNow: store.syncNow,
  };
}
