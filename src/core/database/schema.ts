import { appSchema, tableSchema } from '@nozbe/watermelondb';

export type SyncStatus = 'synced' | 'pending' | 'failed';

export const todoSchema = tableSchema({
  name: 'todos',
  columns: [
    { name: 'title', type: 'string' },
    { name: 'description', type: 'string', isOptional: true },
    { name: 'is_completed', type: 'boolean' },
    { name: 'priority', type: 'string' },
    { name: 'due_date', type: 'number', isOptional: true },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' },
    // Sync fields
    { name: 'server_id', type: 'string', isOptional: true },
    { name: 'local_sync_status', type: 'string' }, // 'synced' | 'pending' | 'failed'
    { name: 'last_synced_at', type: 'number', isOptional: true },
  ],
});

export const schema = appSchema({
  version: 2,
  tables: [todoSchema],
});
