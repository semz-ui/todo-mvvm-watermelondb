import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { ApolloProvider } from '@apollo/client/react';
import { AppNavigator } from './navigation';
import { apolloClient } from './core/graphql';
import { SyncProvider } from './core/sync';
import { AuthProvider, useAuth } from './modules/auth';
import { AuthNavigator } from './modules/auth/view';

function AppContent() {
  const { status, isAuthenticated } = useAuth();

  if (status === 'loading') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  return (
    <SyncProvider>
      <AppNavigator />
    </SyncProvider>
  );
}

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <StatusBar style="dark" />
        <AppContent />
      </AuthProvider>
    </ApolloProvider>
  );
}
