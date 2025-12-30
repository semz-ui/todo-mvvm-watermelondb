# MVVM & Modular Architecture with WatermelonDB in React Native

## Overview

This document outlines my understanding of **MVVM (Model-View-ViewModel)** architecture, **modular design principles**, and a practical implementation strategy for integrating **WatermelonDB** into a React Native application.

---

## MVVM Architecture

### What is MVVM?

MVVM separates concerns into three distinct layers:

| Layer | Responsibility |
|-------|----------------|
| **Model** | Data layer — business logic, database entities, API responses |
| **View** | UI layer — React Native components that render the UI |
| **ViewModel** | Presentation logic — transforms data for the View, handles user actions |

### Benefits

- **Testability**: ViewModels can be unit tested independently of the UI
- **Separation of Concerns**: Clear boundaries between data, logic, and presentation
- **Reusability**: ViewModels can be reused across different Views
- **Maintainability**: Changes to one layer don't cascade to others

### MVVM in React Native

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│    View     │ ←──→ │  ViewModel   │ ←──→ │    Model    │
│  (Screens/  │      │   (Hooks/    │      │ (Database/  │
│ Components) │      │   Stores)    │      │    API)     │
└─────────────┘      └──────────────┘      └─────────────┘
```

In React Native, this typically translates to:
- **View**: Functional components (`.tsx` files)
- **ViewModel**: Custom hooks or state management (Zustand, MobX, Context)
- **Model**: WatermelonDB models, repositories, API services

---

## Modular Architecture

### Core Principles

1. **Feature-based modules**: Each feature is self-contained
2. **Clear dependencies**: Modules declare explicit dependencies
3. **Shared core**: Common utilities, types, and base classes in a core module
4. **Loose coupling**: Modules communicate through well-defined interfaces

### Recommended Folder Structure

```
src/
├── core/                    # Shared infrastructure
│   ├── database/            # WatermelonDB setup & base classes
│   ├── navigation/          # Navigation configuration
│   ├── theme/               # Design tokens, styles
│   └── utils/               # Shared utilities
│
├── features/                # Feature modules
│   ├── auth/
│   │   ├── models/          # WatermelonDB models
│   │   ├── viewmodels/      # Custom hooks / stores
│   │   ├── views/           # Screens & components
│   │   └── index.ts         # Public API
│   │
│   ├── tasks/
│   │   ├── models/
│   │   ├── viewmodels/
│   │   ├── views/
│   │   └── index.ts
│   │
│   └── settings/
│       ├── models/
│       ├── viewmodels/
│       ├── views/
│       └── index.ts
│
└── app/                     # App entry point & composition
    ├── App.tsx
    └── providers.tsx
```

---

## WatermelonDB Implementation

### Why WatermelonDB?

- **Lazy loading**: Only loads data when needed — ideal for large datasets
- **Observable queries**: Reactive data that automatically updates UI
- **Offline-first**: Full offline support with sync capabilities
- **Performance**: Built on SQLite, optimized for React Native

### Step 1: Installation

```bash
npm install @nozbe/watermelondb @nozbe/with-observables
npm install --save-dev @babel/plugin-proposal-decorators
```

### Step 2: Database Schema (core/database/schema.ts)

```typescript
import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'tasks',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'description', type: 'string', isOptional: true },
        { name: 'is_completed', type: 'boolean' },
        { name: 'due_date', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});
```

### Step 3: Model Definition (features/tasks/models/Task.ts)

```typescript
import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';

export class Task extends Model {
  static table = 'tasks';

  @field('title') title!: string;
  @field('description') description?: string;
  @field('is_completed') isCompleted!: boolean;
  @date('due_date') dueDate?: Date;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  async markAsCompleted() {
    await this.update((task) => {
      task.isCompleted = true;
    });
  }
}
```

### Step 4: Database Initialization (core/database/index.ts)

```typescript
import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import { Task } from '../../features/tasks/models/Task';

const adapter = new SQLiteAdapter({
  schema,
  dbName: 'myapp',
  jsi: true, // Enable JSI for better performance
  onSetUpError: (error) => {
    console.error('Database setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Task],
});
```

### Step 5: ViewModel Hook (features/tasks/viewmodels/useTasksViewModel.ts)

```typescript
import { useEffect, useState } from 'react';
import { database } from '../../../core/database';
import { Task } from '../models/Task';
import { Q } from '@nozbe/watermelondb';

export function useTasksViewModel() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const tasksCollection = database.get<Task>('tasks');

    // Observable query - auto-updates when data changes
    const subscription = tasksCollection
      .query(Q.sortBy('created_at', Q.desc))
      .observe()
      .subscribe((result) => {
        setTasks(result);
        setIsLoading(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  const addTask = async (title: string, description?: string) => {
    await database.write(async () => {
      await database.get<Task>('tasks').create((task) => {
        task.title = title;
        task.description = description;
        task.isCompleted = false;
      });
    });
  };

  const toggleTask = async (task: Task) => {
    await database.write(async () => {
      await task.update((t) => {
        t.isCompleted = !t.isCompleted;
      });
    });
  };

  const deleteTask = async (task: Task) => {
    await database.write(async () => {
      await task.markAsDeleted();
    });
  };

  return {
    tasks,
    isLoading,
    addTask,
    toggleTask,
    deleteTask,
  };
}
```

### Step 6: View Component (features/tasks/views/TaskListScreen.tsx)

```typescript
import React from 'react';
import { View, FlatList, Text, TouchableOpacity } from 'react-native';
import { useTasksViewModel } from '../viewmodels/useTasksViewModel';

export function TaskListScreen() {
  const { tasks, isLoading, toggleTask, deleteTask } = useTasksViewModel();

  if (isLoading) {
    return <Text>Loading...</Text>;
  }

  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => toggleTask(item)}>
          <View style={{ padding: 16, flexDirection: 'row' }}>
            <Text style={{
              textDecorationLine: item.isCompleted ? 'line-through' : 'none'
            }}>
              {item.title}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}
```

---

## Data Flow Summary

```
┌────────────────────────────────────────────────────────────┐
│                         VIEW                                │
│                   TaskListScreen.tsx                        │
│    Renders UI, calls ViewModel methods on user action       │
└─────────────────────────┬──────────────────────────────────┘
                          │
                          ▼
┌────────────────────────────────────────────────────────────┐
│                      VIEWMODEL                              │
│                  useTasksViewModel.ts                       │
│   Exposes state (tasks, isLoading) & actions (addTask)      │
│   Subscribes to observable queries from Model               │
└─────────────────────────┬──────────────────────────────────┘
                          │
                          ▼
┌────────────────────────────────────────────────────────────┐
│                        MODEL                                │
│              Task.ts + WatermelonDB                         │
│   Defines schema, handles persistence, emits changes        │
└────────────────────────────────────────────────────────────┘
```

---

## Key Takeaways

1. **MVVM provides clear separation** — UI logic stays in ViewModels, not in components
2. **Modular architecture scales** — Features remain independent and maintainable
3. **WatermelonDB's observables integrate naturally** — Reactive queries fit perfectly with React's paradigm
4. **Offline-first by default** — WatermelonDB handles persistence automatically
5. **Performance at scale** — Lazy loading ensures smooth UX even with large datasets

---

## Next Steps

- [ ] Set up sync adapter for backend integration
- [ ] Add migrations strategy for schema changes
- [ ] Implement repository pattern for complex queries
- [ ] Add comprehensive error handling and logging

---

*Document prepared to demonstrate understanding of modern React Native architecture patterns.*
