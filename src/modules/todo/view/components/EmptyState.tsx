import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FilterType } from '../../viewmodel/useTodoViewModel';

interface EmptyStateProps {
  filter: FilterType;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ filter }) => {
  const getMessage = () => {
    switch (filter) {
      case 'pending':
        return {
          title: 'All done!',
          subtitle: 'You have no pending tasks. Great job!',
        };
      case 'completed':
        return {
          title: 'Nothing completed yet',
          subtitle: 'Complete some tasks to see them here.',
        };
      default:
        return {
          title: 'No todos yet',
          subtitle: 'Tap the + button to create your first todo.',
        };
    }
  };

  const { title, subtitle } = getMessage();

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>
        {filter === 'pending' ? '🎉' : '📝'}
      </Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});
