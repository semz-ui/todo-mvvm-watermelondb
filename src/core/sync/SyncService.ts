import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import { Todo } from '../../modules/todo/model/Todo';
import { apolloClient } from '../graphql/client';
import { CREATE_TODO, UPDATE_TODO, DELETE_TODO } from '../graphql/operations';
import {
  CreateTodoMutation,
  UpdateTodoMutation,
  DeleteTodoMutation,
  CreateTodoInput as GraphQLCreateInput,
  UpdateTodoInput as GraphQLUpdateInput,
} from '../graphql/types';
import { checkNetworkStatus, subscribeToNetworkChanges } from '../network';
import { SyncStatus } from '../database/schema';

export class SyncService {
  private static instance: SyncService;
  private isSyncing = false;
  private unsubscribeNetwork: (() => void) | null = null;

  private constructor() {
    this.setupNetworkListener();
  }

  static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  private setupNetworkListener() {
    this.unsubscribeNetwork = subscribeToNetworkChanges(async (status) => {
      if (status.isConnected && status.isInternetReachable) {
        console.log('[Sync] Network available, syncing pending items...');
        await this.syncPendingItems();
      }
    });
  }

  async isOnline(): Promise<boolean> {
    const status = await checkNetworkStatus();
    return status.isConnected && status.isInternetReachable === true;
  }

  async syncPendingItems(): Promise<void> {
    if (this.isSyncing) {
      console.log('[Sync] Already syncing, skipping...');
      return;
    }

    const online = await this.isOnline();
    if (!online) {
      console.log('[Sync] Offline, skipping sync...');
      return;
    }

    this.isSyncing = true;

    try {
      const collection = database.get<Todo>('todos');
      const pendingTodos = await collection
        .query(Q.where('local_sync_status', Q.oneOf(['pending', 'failed'])))
        .fetch();

      console.log(`[Sync] Found ${pendingTodos.length} items to sync`);

      for (const todo of pendingTodos) {
        await this.syncTodo(todo);
      }
    } catch (error) {
      console.error('[Sync] Error syncing pending items:', error);
    } finally {
      this.isSyncing = false;
    }
  }

  private async syncTodo(todo: Todo): Promise<void> {
    try {
      if (todo.serverId) {
        // Update existing server record
        await this.updateOnServer(todo);
      } else {
        // Create new record on server
        await this.createOnServer(todo);
      }
    } catch (error) {
      console.error(`[Sync] Failed to sync todo ${todo.id}:`, error);
      await this.markAsFailed(todo);
    }
  }

  private async createOnServer(todo: Todo): Promise<void> {
    const input: GraphQLCreateInput = {
      title: todo.title,
      description: todo.description || undefined,
      priority: todo.priority,
      dueDate: todo.dueDate ? new Date(todo.dueDate).toISOString() : undefined,
    };

    const { data } = await apolloClient.mutate<CreateTodoMutation>({
      mutation: CREATE_TODO,
      variables: { input },
    });

    if (data?.createTodo) {
      await database.write(async () => {
        await todo.update((record) => {
          record.serverId = data.createTodo.id;
          record.localSyncStatus = 'synced' as SyncStatus;
          record.lastSyncedAt = Date.now();
        });
      });
      console.log(`[Sync] Created todo on server: ${data.createTodo.id}`);
    }
  }

  private async updateOnServer(todo: Todo): Promise<void> {
    if (!todo.serverId) return;

    const input: GraphQLUpdateInput = {
      title: todo.title,
      description: todo.description || undefined,
      isCompleted: todo.isCompleted,
      priority: todo.priority,
      dueDate: todo.dueDate ? new Date(todo.dueDate).toISOString() : undefined,
    };

    const { data } = await apolloClient.mutate<UpdateTodoMutation>({
      mutation: UPDATE_TODO,
      variables: { id: todo.serverId, input },
    });

    if (data?.updateTodo) {
      await database.write(async () => {
        await todo.update((record) => {
          record.localSyncStatus = 'synced' as SyncStatus;
          record.lastSyncedAt = Date.now();
        });
      });
      console.log(`[Sync] Updated todo on server: ${todo.serverId}`);
    }
  }

  async deleteOnServer(serverId: string): Promise<boolean> {
    try {
      const { data } = await apolloClient.mutate<DeleteTodoMutation>({
        mutation: DELETE_TODO,
        variables: { id: serverId },
      });
      return data?.deleteTodo ?? false;
    } catch (error) {
      console.error(`[Sync] Failed to delete todo on server: ${serverId}`, error);
      return false;
    }
  }

  private async markAsFailed(todo: Todo): Promise<void> {
    await database.write(async () => {
      await todo.update((record) => {
        record.localSyncStatus = 'failed' as SyncStatus;
      });
    });
  }

  async markAsSynced(todo: Todo, serverId: string): Promise<void> {
    await database.write(async () => {
      await todo.update((record) => {
        record.serverId = serverId;
        record.localSyncStatus = 'synced' as SyncStatus;
        record.lastSyncedAt = Date.now();
      });
    });
  }

  async markAsPending(todo: Todo): Promise<void> {
    await database.write(async () => {
      await todo.update((record) => {
        record.localSyncStatus = 'pending' as SyncStatus;
      });
    });
  }

  destroy() {
    if (this.unsubscribeNetwork) {
      this.unsubscribeNetwork();
    }
  }
}

export const syncService = SyncService.getInstance();
