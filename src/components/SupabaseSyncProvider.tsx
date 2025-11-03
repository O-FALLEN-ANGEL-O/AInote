
import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNotesStore } from '@/store/useNotesStore';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';
import { useToast } from '@/hooks/use-toast';

interface SupabaseSyncProviderProps {
  children: React.ReactNode;
}

const SupabaseSyncProvider = ({ children }: SupabaseSyncProviderProps) => {
  const { user, loading } = useAuth();
  const { notes } = useNotesStore();
  const { syncToSupabase, syncFromSupabase } = useSupabaseSync();
  const { toast } = useToast();

  // Determine if in guest mode
  const isGuestMode = !loading && !user;

  // Sync notes when they change locally (only for authenticated users)
  useEffect(() => {
    if (!user || isGuestMode) {
      // Clear sync handler for guest users
      useNotesStore.setState({ syncHandler: undefined });
      return;
    }

    const handleNoteChange = (note: any, action: 'create' | 'update' | 'delete') => {
      syncToSupabase(note, action);
    };

    // Store the handler to be used by the store
    useNotesStore.setState({ syncHandler: handleNoteChange });

    return () => {
      useNotesStore.setState({ syncHandler: undefined });
    };
  }, [user, syncToSupabase, isGuestMode]);

  // Welcome message for new users (only for authenticated users)
  useEffect(() => {
    if (user && !isGuestMode && notes.length === 0) {
      setTimeout(() => {
        toast({
          title: "Welcome to NotiKeep!",
          description: "Start creating notes and they'll automatically sync to the cloud.",
        });
      }, 1000);
    }
  }, [user, notes.length, toast, isGuestMode]);

  // Guest mode notification
  useEffect(() => {
    if (isGuestMode && notes.length === 0) {
      setTimeout(() => {
        toast({
          title: "Welcome to NotiKeep!",
          description: "You're using guest mode. Notes are stored locally. Sign in for cloud sync!",
        });
      }, 1000);
    }
  }, [isGuestMode, notes.length, toast]);

  return <>{children}</>;
};

export default SupabaseSyncProvider;
