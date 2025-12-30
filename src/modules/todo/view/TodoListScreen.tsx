import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTodoViewModel } from '../viewmodel/useTodoViewModel';
import { Todo } from '../model/Todo';
import { CreateTodoInput, UpdateTodoInput } from '../../../shared/types';
import { TodoItem, TodoForm, FilterBar, EmptyState } from './components';
import { useAuth } from '../../auth/context/AuthContext';
import { useAuthStore } from '../../auth/store/useAuthStore';

export const TodoListScreen: React.FC = () => {
  const { logout } = useAuth();
  const { user } = useAuthStore();
  const {
    todos,
    isLoading,
    error,
    filter,
    stats,
    setFilter,
    fetchTodos,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
  } = useTodoViewModel();

  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const handleAddPress = useCallback(() => {
    setEditingTodo(null);
    setFormVisible(true);
  }, []);

  const handleEdit = useCallback((todo: Todo) => {
    setEditingTodo(todo);
    setFormVisible(true);
  }, []);

  const handleFormSubmit = useCallback(
    async (data: CreateTodoInput | UpdateTodoInput) => {
      if (editingTodo) {
        await updateTodo(editingTodo.id, data);
      } else {
        await createTodo(data as CreateTodoInput);
      }
    },
    [editingTodo, createTodo, updateTodo]
  );

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert('Delete Todo', 'Are you sure you want to delete this todo?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteTodo(id),
        },
      ]);
    },
    [deleteTodo]
  );

  const handleClearCompleted = useCallback(() => {
    if (stats.completed === 0) return;

    Alert.alert(
      'Clear Completed',
      `Are you sure you want to delete ${stats.completed} completed todo${stats.completed > 1 ? 's' : ''}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: clearCompleted,
        },
      ]
    );
  }, [stats.completed, clearCompleted]);

  const handleLogout = useCallback(() => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: logout,
      },
    ]);
  }, [logout]);

  const renderItem = useCallback(
    ({ item }: { item: Todo }) => (
      <TodoItem
        todo={item}
        onToggle={toggleTodo}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
    ),
    [toggleTodo, handleDelete, handleEdit]
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.userBar}>
        <Text style={styles.userPhone}>
          {user ? `${user.countryCode.toUpperCase()} ${user.phoneNumber}` : 'User'}
        </Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutButton}>Log Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>My Todos</Text>
        {stats.completed > 0 && (
          <TouchableOpacity onPress={handleClearCompleted}>
            <Text style={styles.clearButton}>Clear Done</Text>
          </TouchableOpacity>
        )}
      </View>

      <FilterBar
        currentFilter={filter}
        onFilterChange={setFilter}
        stats={stats}
      />

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {todos.length === 0 ? (
        <EmptyState filter={filter} />
      ) : (
        <FlatList
          data={todos}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={handleAddPress}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <TodoForm
        visible={formVisible}
        todo={editingTodo}
        onClose={() => setFormVisible(false)}
        onSubmit={handleFormSubmit}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  userBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  userPhone: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  logoutButton: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  clearButton: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
  },
  listContent: {
    paddingVertical: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '300',
    marginTop: -2,
  },
});
