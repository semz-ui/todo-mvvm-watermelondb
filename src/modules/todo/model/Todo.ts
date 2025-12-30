import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text } from '@nozbe/watermelondb/decorators';
import { Priority } from '../../../shared/types';
import { SyncStatus } from '../../../core/database/schema';

export class Todo extends Model {
  static table = 'todos';

  @text('title') title!: string;
  @text('description') description?: string;
  @field('is_completed') isCompleted!: boolean;
  @text('priority') priority!: Priority;
  @field('due_date') dueDate?: number;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // Sync fields
  @text('server_id') serverId?: string;
  @text('local_sync_status') localSyncStatus!: SyncStatus;
  @field('last_synced_at') lastSyncedAt?: number;

  get dueDateAsDate(): Date | undefined {
    return this.dueDate ? new Date(this.dueDate) : undefined;
  }

  get needsSync(): boolean {
    return this.localSyncStatus === 'pending' || this.localSyncStatus === 'failed';
  }
}
