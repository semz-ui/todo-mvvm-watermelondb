import { Q, Database } from '@nozbe/watermelondb';
import { Todo } from '../model/Todo';
import { CreateTodoInput, UpdateTodoInput, Priority } from '../../../shared/types';
import { SyncStatus } from '../../../core/database/schema';
import { syncService } from '../../../core/sync/SyncService';
import { apolloClient } from '../../../core/graphql/client';
import { CREATE_TODO, UPDATE_TODO } from '../../../core/graphql/operations';
import {
  CreateTodoMutation,
  UpdateTodoMutation,
  CreateTodoInput as GraphQLCreateInput,
  UpdateTodoInput as GraphQLUpdateInput,
} from '../../../core/graphql/types';

export class TodoRepository {
  private database: Database;
  private collection;

  constructor(database: Database) {
    this.database = database;
    this.collection = database.get<Todo>('todos');
  }

  async getAll(): Promise<Todo[]> {
    return await this.collection.query().fetch();
  }

  async getPending(): Promise<Todo[]> {
    return await this.collection
      .query(Q.where('is_completed', false))
      .fetch();
  }

  async getCompleted(): Promise<Todo[]> {
    return await this.collection
      .query(Q.where('is_completed', true))
      .fetch();
  }

  async getByPriority(priority: Priority): Promise<Todo[]> {
    return await this.collection
      .query(Q.where('priority', priority))
      .fetch();
  }

  async getById(id: string): Promise<Todo | null> {
    try {
      return await this.collection.find(id);
    } catch {
      return null;
    }
  }

  async getPendingSync(): Promise<Todo[]> {
    return await this.collection
      .query(Q.where('local_sync_status', Q.oneOf(['pending', 'failed'])))
      .fetch();
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    const isOnline = await syncService.isOnline();

    // Always create locally first
    const todo = await this.database.write(async () => {
      return await this.collection.create((record) => {
        record.title = input.title;
        record.description = input.description || '';
        record.isCompleted = false;
        record.priority = input.priority || 'medium';
        record.dueDate = input.dueDate ? input.dueDate.getTime() : undefined;
        record.localSyncStatus = 'pending' as SyncStatus;
      });
    });

    // If online, also sync to server
    if (isOnline) {
      await this.syncCreateToServer(todo, input);
    }

    return todo;
  }

  private async syncCreateToServer(todo: Todo, input: CreateTodoInput): Promise<void> {
    try {
      const graphqlInput: GraphQLCreateInput = {
        title: input.title,
        description: input.description,
        priority: input.priority,
        dueDate: input.dueDate?.toISOString(),
      };

      const { data } = await apolloClient.mutate<CreateTodoMutation>({
        mutation: CREATE_TODO,
        variables: { input: graphqlInput },
      });

      if (data?.createTodo) {
        await syncService.markAsSynced(todo, data.createTodo.id);
      }
    } catch (error) {
      console.error('[Repository] Failed to sync create to server:', error);
      // Todo remains with 'pending' status, will be synced later
    }
  }

  async update(id: string, input: UpdateTodoInput): Promise<Todo | null> {
    const todo = await this.getById(id);
    if (!todo) return null;

    const isOnline = await syncService.isOnline();

    // Update locally first
    const updatedTodo = await this.database.write(async () => {
      return await todo.update((record) => {
        if (input.title !== undefined) record.title = input.title;
        if (input.description !== undefined) record.description = input.description;
        if (input.isCompleted !== undefined) record.isCompleted = input.isCompleted;
        if (input.priority !== undefined) record.priority = input.priority;
        if (input.dueDate !== undefined) record.dueDate = input.dueDate.getTime();
        record.localSyncStatus = 'pending' as SyncStatus;
      });
    });

    // If online and has server ID, sync to server
    if (isOnline && updatedTodo.serverId) {
      await this.syncUpdateToServer(updatedTodo, input);
    }

    return updatedTodo;
  }

  private async syncUpdateToServer(todo: Todo, input: UpdateTodoInput): Promise<void> {
    if (!todo.serverId) return;

    try {
      const graphqlInput: GraphQLUpdateInput = {
        title: input.title,
        description: input.description,
        isCompleted: input.isCompleted,
        priority: input.priority,
        dueDate: input.dueDate?.toISOString(),
      };

      const { data } = await apolloClient.mutate<UpdateTodoMutation>({
        mutation: UPDATE_TODO,
        variables: { id: todo.serverId, input: graphqlInput },
      });

      if (data?.updateTodo) {
        await this.database.write(async () => {
          await todo.update((record) => {
            record.localSyncStatus = 'synced' as SyncStatus;
            record.lastSyncedAt = Date.now();
          });
        });
      }
    } catch (error) {
      console.error('[Repository] Failed to sync update to server:', error);
      // Todo remains with 'pending' status, will be synced later
    }
  }

  async toggleComplete(id: string): Promise<Todo | null> {
    const todo = await this.getById(id);
    if (!todo) return null;

    const isOnline = await syncService.isOnline();

    const updatedTodo = await this.database.write(async () => {
      return await todo.update((record) => {
        record.isCompleted = !record.isCompleted;
        record.localSyncStatus = 'pending' as SyncStatus;
      });
    });

    // If online and has server ID, sync to server
    if (isOnline && updatedTodo.serverId) {
      await this.syncUpdateToServer(updatedTodo, { isCompleted: updatedTodo.isCompleted });
    }

    return updatedTodo;
  }

  async delete(id: string): Promise<boolean> {
    const todo = await this.getById(id);
    if (!todo) return false;

    const isOnline = await syncService.isOnline();
    const serverId = todo.serverId;

    // Delete locally
    await this.database.write(async () => {
      await todo.markAsDeleted();
    });

    // If online and was synced to server, delete on server too
    if (isOnline && serverId) {
      await syncService.deleteOnServer(serverId);
    }

    return true;
  }

  async deleteAll(): Promise<void> {
    const todos = await this.collection.query().fetch();
    const isOnline = await syncService.isOnline();

    await this.database.write(async () => {
      for (const todo of todos) {
        await todo.markAsDeleted();
      }
    });

    // If online, delete all synced items from server
    if (isOnline) {
      for (const todo of todos) {
        if (todo.serverId) {
          await syncService.deleteOnServer(todo.serverId);
        }
      }
    }
  }

  async deleteCompleted(): Promise<void> {
    const completedTodos = await this.collection
      .query(Q.where('is_completed', true))
      .fetch();

    const isOnline = await syncService.isOnline();

    await this.database.write(async () => {
      for (const todo of completedTodos) {
        await todo.markAsDeleted();
      }
    });

    // If online, delete completed items from server
    if (isOnline) {
      for (const todo of completedTodos) {
        if (todo.serverId) {
          await syncService.deleteOnServer(todo.serverId);
        }
      }
    }
  }

  async manualSync(): Promise<void> {
    await syncService.syncPendingItems();
  }
}
