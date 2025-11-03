
import { useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useNotesStore, Subtask } from '@/store/useNotesStore';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useSupabaseSync = () => {
  const { user } = useAuth();
  const { notes, addNote, updateNote, deleteNote } = useNotesStore();
  const { toast } = useToast();

  // Helper function to safely parse subtasks from JSON
  const parseSubtasks = (subtasks: any): Subtask[] => {
    if (!subtasks) return [];
    if (Array.isArray(subtasks)) {
      return subtasks.map(task => ({
        id: task.id || crypto.randomUUID(),
        title: task.title || '',
        completed: Boolean(task.completed),
        createdAt: task.createdAt ? new Date(task.createdAt) : new Date(),
      }));
    }
    // If it's a JSON string, try to parse it
    if (typeof subtasks === 'string') {
      try {
        const parsed = JSON.parse(subtasks);
        if (Array.isArray(parsed)) {
          return parsed.map(task => ({
            id: task.id || crypto.randomUUID(),
            title: task.title || '',
            completed: Boolean(task.completed),
            createdAt: task.createdAt ? new Date(task.createdAt) : new Date(),
          }));
        }
      } catch (e) {
        console.warn('Failed to parse subtasks JSON:', e);
      }
    }
    return [];
  };

  // Helper function to safely parse attachments from JSON
  const parseAttachments = (attachments: any) => {
    if (!attachments) return [];
    if (Array.isArray(attachments)) return attachments;
    if (typeof attachments === 'string') {
      try {
        const parsed = JSON.parse(attachments);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        console.warn('Failed to parse attachments JSON:', e);
      }
    }
    return [];
  };

  // Sync notes from Supabase to local store
  const syncFromSupabase = useCallback(async () => {
    if (!user) return;

    try {
      console.log('Syncing notes from Supabase for user:', user.id);
      
      const { data: supabaseNotes, error } = await supabase
        .from('notes')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;

      console.log('Retrieved notes from Supabase:', supabaseNotes?.length || 0);

      // Convert Supabase notes to local format
      const convertedNotes = supabaseNotes?.map(note => ({
        id: note.id,
        title: note.title,
        content: note.content || '',
        tags: note.tags || [],
        color: note.color || 'default',
        isPinned: note.is_pinned || false,
        isArchived: note.is_archived || false,
        isTask: note.is_task || false,
        isCompleted: note.is_completed || false,
        priority: note.priority as 'low' | 'medium' | 'high' | 'urgent',
        dueDate: note.due_date ? new Date(note.due_date) : undefined,
        completedAt: note.completed_at ? new Date(note.completed_at) : undefined,
        timeSpent: note.time_spent || 0,
        estimatedTime: note.estimated_time,
        category: note.category,
        notebook: note.notebook,
        contentType: note.content_type as 'text' | 'checklist' | 'richtext' | 'meeting',
        createdAt: new Date(note.created_at),
        updatedAt: new Date(note.updated_at),
        location: note.location,
        progress: note.progress || 0,
        subtasks: parseSubtasks(note.subtasks),
        reminders: note.reminder_time ? [{
          id: crypto.randomUUID(),
          datetime: new Date(note.reminder_time),
          type: 'notification' as const,
          sent: false
        }] : [],
        attachments: parseAttachments(note.attachments),
        sharedWith: [],
        linkedNotes: [],
        collaborators: [],
        recurring: note.recurring_pattern ? {
          frequency: note.recurring_pattern as 'daily' | 'weekly' | 'monthly' | 'yearly',
          interval: 1,
          endDate: undefined
        } : undefined,
      })) || [];

      // Update store with synced notes
      useNotesStore.setState({ notes: convertedNotes });
      console.log('Successfully synced notes to local store:', convertedNotes.length);

    } catch (error: any) {
      console.error('Error syncing from Supabase:', error);
      toast({
        title: "Sync Error",
        description: "Failed to sync notes from cloud storage.",
        variant: "destructive",
      });
    }
  }, [user, toast]);

  // Sync notes to Supabase when local notes change
  const syncToSupabase = useCallback(async (note: any, action: 'create' | 'update' | 'delete') => {
    if (!user) return;

    try {
      console.log(`Syncing note to Supabase - Action: ${action}, Note ID: ${note.id}`);
      
      const noteData = {
        user_id: user.id,
        title: note.title,
        content: note.content,
        tags: note.tags,
        color: note.color,
        is_pinned: note.isPinned,
        is_archived: note.isArchived,
        is_task: note.isTask,
        is_completed: note.isCompleted,
        priority: note.priority,
        due_date: note.dueDate?.toISOString(),
        completed_at: note.completedAt?.toISOString(),
        time_spent: note.timeSpent,
        estimated_time: note.estimatedTime,
        category: note.category,
        notebook: note.notebook,
        content_type: note.contentType,
        location: note.location,
        progress: note.progress || 0,
        subtasks: note.subtasks || [],
        attachments: note.attachments || [],
        reminder_time: note.reminders?.[0]?.datetime?.toISOString(),
        recurring_pattern: note.recurring?.frequency,
        updated_at: new Date().toISOString(),
      };

      switch (action) {
        case 'create':
          const { error: createError } = await supabase
            .from('notes')
            .insert({ ...noteData, id: note.id });
          if (createError) throw createError;
          break;

        case 'update':
          const { error: updateError } = await supabase
            .from('notes')
            .update(noteData)
            .eq('id', note.id);
          if (updateError) throw updateError;
          break;

        case 'delete':
          const { error: deleteError } = await supabase
            .from('notes')
            .delete()
            .eq('id', note.id);
          if (deleteError) throw deleteError;
          break;
      }

      console.log(`Successfully ${action}d note in Supabase:`, note.id);
    } catch (error: any) {
      console.error(`Error ${action}ing note in Supabase:`, error);
      toast({
        title: "Sync Error",
        description: `Failed to ${action} note in cloud storage.`,
        variant: "destructive",
      });
    }
  }, [user, toast]);

  // Initial sync when user logs in
  useEffect(() => {
    if (user) {
      console.log('User authenticated, triggering initial sync');
      syncFromSupabase();
    }
  }, [user, syncFromSupabase]);

  // Real-time subscription to Supabase changes for seamless sync across devices
  useEffect(() => {
    if (!user) return;

    // Helper to convert a Supabase row into local Note format
    const convertRemoteNote = (note: any) => ({
      id: note.id,
      title: note.title,
      content: note.content || '',
      tags: note.tags || [],
      color: note.color || 'default',
      isPinned: note.is_pinned || false,
      isArchived: note.is_archived || false,
      isTask: note.is_task || false,
      isCompleted: note.is_completed || false,
      priority: note.priority as 'low' | 'medium' | 'high' | 'urgent',
      dueDate: note.due_date ? new Date(note.due_date) : undefined,
      completedAt: note.completed_at ? new Date(note.completed_at) : undefined,
      timeSpent: note.time_spent || 0,
      estimatedTime: note.estimated_time,
      category: note.category,
      notebook: note.notebook,
      contentType: (note.content_type || 'text') as 'text' | 'checklist' | 'richtext' | 'meeting',
      createdAt: note.created_at ? new Date(note.created_at) : new Date(),
      updatedAt: note.updated_at ? new Date(note.updated_at) : new Date(),
      location: note.location,
      progress: note.progress || 0,
      subtasks: parseSubtasks(note.subtasks),
      reminders: note.reminder_time ? [{
        id: crypto.randomUUID(),
        datetime: new Date(note.reminder_time),
        type: 'notification' as const,
        sent: false
      }] : [],
      attachments: parseAttachments(note.attachments),
      sharedWith: [],
      linkedNotes: [],
      collaborators: [],
      recurring: note.recurring_pattern ? {
        frequency: note.recurring_pattern as 'daily' | 'weekly' | 'monthly' | 'yearly',
        interval: 1,
        endDate: undefined
      } : undefined,
    });

    // Apply a remote change without triggering sync back to Supabase
    const applyRemoteChange = (incoming: any, type: 'INSERT' | 'UPDATE' | 'DELETE') => {
      const local = useNotesStore.getState().notes;
      const idx = local.findIndex(n => n.id === incoming?.id);

      if (type === 'DELETE') {
        if (idx !== -1) {
          useNotesStore.setState({ notes: local.filter(n => n.id !== incoming.id) });
        }
        return;
      }

      const converted = convertRemoteNote(incoming);
      const remoteUpdatedAt = converted.updatedAt?.getTime?.() || 0;
      const localUpdatedAt = idx !== -1 ? (local[idx].updatedAt?.getTime?.() || 0) : 0;

      // Only accept remote changes if fresher to avoid loops/stomps
      if (remoteUpdatedAt >= localUpdatedAt) {
        if (idx === -1) {
          useNotesStore.setState({ notes: [converted, ...local] });
        } else {
          const next = [...local];
          next[idx] = { ...converted };
          useNotesStore.setState({ notes: next });
        }
      }
    };

    let channel = supabase
      .channel(`notes-changes-${user.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'notes',
        filter: `user_id=eq.${user.id}`,
      }, (payload: any) => {
        try {
          if (payload.eventType === 'INSERT') {
            applyRemoteChange(payload.new, 'INSERT');
          } else if (payload.eventType === 'UPDATE') {
            applyRemoteChange(payload.new, 'UPDATE');
          } else if (payload.eventType === 'DELETE') {
            applyRemoteChange(payload.old, 'DELETE');
          }
        } catch (e) {
          console.warn('Realtime sync handler error:', e);
        }
      })
      .subscribe((status) => {
        console.log('Realtime notes channel status:', status);
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          try {
            // Attempt quick reconnect and resubscribe
            channel.unsubscribe();
          } catch {}
          supabase.realtime.connect();
          channel = supabase
            .channel(`notes-changes-${user.id}`)
            .on('postgres_changes', {
              event: '*',
              schema: 'public',
              table: 'notes',
              filter: `user_id=eq.${user.id}`,
            }, (payload: any) => {
              try {
                if (payload.eventType === 'INSERT') {
                  applyRemoteChange(payload.new, 'INSERT');
                } else if (payload.eventType === 'UPDATE') {
                  applyRemoteChange(payload.new, 'UPDATE');
                } else if (payload.eventType === 'DELETE') {
                  applyRemoteChange(payload.old, 'DELETE');
                }
              } catch (e) {
                console.warn('Realtime sync handler error:', e);
              }
            })
            .subscribe();
        }
      });

    // Resubscribe and resync when coming back online or tab becomes visible
    const handleOnline = () => {
      console.log('Network online: reconnecting realtime and resyncing');
      supabase.realtime.connect();
      syncFromSupabase();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        console.log('Tab visible: ensuring realtime connection and resyncing');
        supabase.realtime.connect();
        syncFromSupabase();
      }
    };
    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      try {
        channel.unsubscribe();
      } catch (e) {
        console.warn('Failed to unsubscribe realtime channel:', e);
      }
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [user]);

  return { syncToSupabase, syncFromSupabase };
};
