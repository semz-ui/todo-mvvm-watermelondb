import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { useNetworkStatus } from '../network';
import { syncService } from './SyncService';

interface SyncContextValue {
  isOnline: boolean;
  isInternetReachable: boolean | null;
  isSyncing: boolean;
  pendingSyncCount: number;
  syncNow: () => Promise<void>;
  onSyncComplete: (callback: () => void) => () => void;
}

const SyncContext = createContext<SyncContextValue | null>(null);

interface SyncProviderProps {
  children: ReactNode;
}

export function SyncProvider({ children }: SyncProviderProps) {
  const networkStatus = useNetworkStatus();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncCallbacks, setSyncCallbacks] = useState<Set<() => void>>(new Set());

  const onSyncComplete = useCallback((callback: () => void) => {
    setSyncCallbacks((prev) => new Set(prev).add(callback));
    return () => {
      setSyncCallbacks((prev) => {
        const next = new Set(prev);
        next.delete(callback);
        return next;
      });
    };
  }, []);

  // Sync when coming back online
  useEffect(() => {
    if (networkStatus.isConnected && networkStatus.isInternetReachable) {
      handleSync();
    }
  }, [networkStatus.isConnected, networkStatus.isInternetReachable]);

  const handleSync = async () => {
    if (isSyncing) return;

    setIsSyncing(true);
    try {
      await syncService.syncPendingItems();
      syncCallbacks.forEach((cb) => cb());
    } catch (error) {
      console.error('[SyncProvider] Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const value: SyncContextValue = {
    isOnline: networkStatus.isConnected,
    isInternetReachable: networkStatus.isInternetReachable,
    isSyncing,
    pendingSyncCount: 0,
    syncNow: handleSync,
    onSyncComplete,
  };

  return (
    <SyncContext.Provider value={value}>
      {children}
    </SyncContext.Provider>
  );
}

export function useSyncContext(): SyncContextValue {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSyncContext must be used within a SyncProvider');
  }
  return context;
}
