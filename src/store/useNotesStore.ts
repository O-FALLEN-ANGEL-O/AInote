import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  color: string;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: Date;
  isTask: boolean;
  isCompleted: boolean;
  category?: string;
  completedAt?: Date;
  subtasks?: Subtask[];
  reminders?: Reminder[];
  timeSpent?: number; // in seconds
  estimatedTime?: number; // in minutes
  assignedTo?: string;
  sharedWith?: string[];
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: Date;
  };
  attachments?: Attachment[];
  notebook?: string;
  linkedNotes?: string[];
  location?: string;
  url?: string;
  sourceUrl?: string;
  isPublic?: boolean;
  collaborators?: Collaborator[];
  lastSyncedAt?: Date;
  contentType: 'text' | 'checklist' | 'richtext' | 'meeting';
  progress?: number; // 0-100 for tasks
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
}

export interface Reminder {
  id: string;
  datetime: Date;
  type: 'notification' | 'email';
  sent: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: Date;
}

export interface Collaborator {
  id: string;
  email: string;
  name: string;
  role: 'viewer' | 'editor' | 'owner';
  addedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: Date;
}

export interface Notebook {
  id: string;
  name: string;
  color: string;
  description?: string;
  isShared: boolean;
  createdAt: Date;
  parentId?: string;
}

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  attendees: string[];
  noteId?: string;
  isRecurring: boolean;
  meetingUrl?: string;
}

interface NotesState {
  notes: Note[];
  categories: Category[];
  notebooks: Notebook[];
  meetings: Meeting[];
  searchQuery: string;
  selectedTags: string[];
  selectedNotes: string[];
  selectedCategory: string;
  viewMode: 'grid' | 'list' | 'kanban' | 'calendar';
  isDarkMode: boolean;
  showArchived: boolean;
  filterPriority: string;
  filterStatus: 'all' | 'completed' | 'pending' | 'overdue';
  sortBy: 'updated' | 'created' | 'dueDate' | 'priority';
  selectedNotebook: string;
  syncHandler?: (note: any, action: 'create' | 'update' | 'delete') => void;
  
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  deleteMultipleNotes: (ids: string[]) => void;
  togglePin: (id: string) => void;
  toggleComplete: (id: string) => void;
  toggleCompleteMultiple: (ids: string[]) => void;
  toggleArchive: (id: string) => void;
  toggleArchiveMultiple: (ids: string[]) => void;
  setSearchQuery: (query: string) => void;
  setSelectedTags: (tags: string[]) => void;
  setSelectedNotes: (notes: string[]) => void;
  setSelectedCategory: (category: string) => void;
  toggleNoteSelection: (id: string) => void;
  clearSelection: () => void;
  setViewMode: (mode: 'grid' | 'list' | 'kanban' | 'calendar') => void;
  toggleDarkMode: () => void;
  setShowArchived: (show: boolean) => void;
  setFilterPriority: (priority: string) => void;
  setFilterStatus: (status: 'all' | 'completed' | 'pending' | 'overdue') => void;
  setSortBy: (sortBy: 'updated' | 'created' | 'dueDate' | 'priority') => void;
  setSelectedNotebook: (notebook: string) => void;
  
  addCategory: (category: Omit<Category, 'id' | 'createdAt'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  addNotebook: (notebook: Omit<Notebook, 'id' | 'createdAt'>) => void;
  updateNotebook: (id: string, updates: Partial<Notebook>) => void;
  deleteNotebook: (id: string) => void;
  
  addMeeting: (meeting: Omit<Meeting, 'id'>) => void;
  updateMeeting: (id: string, updates: Partial<Meeting>) => void;
  deleteMeeting: (id: string) => void;
  
  linkNotes: (noteId1: string, noteId2: string) => void;
  unlinkNotes: (noteId1: string, noteId2: string) => void;
  addCollaborator: (noteId: string, collaborator: Omit<Collaborator, 'id' | 'addedAt'>) => void;
  removeCollaborator: (noteId: string, collaboratorId: string) => void;
  
  getFilteredNotes: () => Note[];
  getStats: () => {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    categories: { [key: string]: number };
    totalTimeSpent: number;
    avgCompletionTime: number;
  };
  exportNotes: () => string;
  duplicateNote: (id: string) => void;
  createRecurringTask: (noteId: string, frequency: 'daily' | 'weekly' | 'monthly') => void;
  searchNotes: (query: string) => Note[];
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: [],
      categories: [
        { id: '1', name: 'Work', color: 'blue', icon: 'briefcase', createdAt: new Date() },
        { id: '2', name: 'Personal', color: 'green', icon: 'user', createdAt: new Date() },
        { id: '3', name: 'Shopping', color: 'yellow', icon: 'shopping-cart', createdAt: new Date() },
      ],
      notebooks: [
        { id: '1', name: 'General', color: 'gray', description: 'General notes', isShared: false, createdAt: new Date() },
        { id: '2', name: 'Work Projects', color: 'blue', description: 'Work-related notes', isShared: true, createdAt: new Date() },
        { id: '3', name: 'Personal', color: 'green', description: 'Personal notes and ideas', isShared: false, createdAt: new Date() },
      ],
      meetings: [],
      searchQuery: '',
      selectedTags: [],
      selectedNotes: [],
      selectedCategory: 'all',
      viewMode: 'grid',
      isDarkMode: false,
      showArchived: false,
      filterPriority: 'all',
      filterStatus: 'all',
      sortBy: 'updated',
      selectedNotebook: 'all',
      syncHandler: undefined,
      
      addNote: (noteData) => {
        const noteId = crypto.randomUUID();
        const newNote: Note = {
          ...noteData,
          id: noteId,
          createdAt: new Date(),
          updatedAt: new Date(),
          subtasks: noteData.subtasks || [],
          reminders: noteData.reminders || [],
          timeSpent: noteData.timeSpent || 0,
          sharedWith: noteData.sharedWith || [],
          attachments: noteData.attachments || [],
          linkedNotes: noteData.linkedNotes || [],
          collaborators: noteData.collaborators || [],
          contentType: noteData.contentType || 'text',
          progress: noteData.progress || 0,
        };
        
        set((state) => ({ notes: [newNote, ...state.notes] }));
        
        // Trigger sync to Supabase
        const { syncHandler } = get();
        if (syncHandler) {
          syncHandler(newNote, 'create');
        }
        
        return noteId;
      },
      
      updateNote: (id, updates) => {
        const updatedNote = get().notes.find(note => note.id === id);
        if (!updatedNote) return;
        
        const noteUpdate = {
          ...updatedNote,
          ...updates, 
          updatedAt: new Date(),
          completedAt: updates.isCompleted && !updatedNote.isCompleted ? new Date() : 
                     !updates.isCompleted && updatedNote.isCompleted ? undefined : updatedNote.completedAt
        };
        
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? noteUpdate : note
          ),
        }));
        
        // Trigger sync to Supabase
        const { syncHandler } = get();
        if (syncHandler) {
          syncHandler(noteUpdate, 'update');
        }
      },
      
      deleteNote: (id) => {
        const noteToDelete = get().notes.find(note => note.id === id);
        
        set((state) => ({
          notes: state.notes.filter((note) => note.id !== id),
          selectedNotes: state.selectedNotes.filter((noteId) => noteId !== id),
        }));
        
        // Trigger sync to Supabase
        const { syncHandler } = get();
        if (syncHandler && noteToDelete) {
          syncHandler(noteToDelete, 'delete');
        }
      },

      deleteMultipleNotes: (ids) => {
        set((state) => ({
          notes: state.notes.filter((note) => !ids.includes(note.id)),
          selectedNotes: [],
        }));
      },
      
      togglePin: (id) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, isPinned: !note.isPinned } : note
          ),
        }));
      },
      
      toggleComplete: (id) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { 
              ...note, 
              isCompleted: !note.isCompleted,
              completedAt: !note.isCompleted ? new Date() : undefined,
              updatedAt: new Date()
            } : note
          ),
        }));
      },

      toggleCompleteMultiple: (ids) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            ids.includes(note.id) ? { 
              ...note, 
              isCompleted: !note.isCompleted,
              completedAt: !note.isCompleted ? new Date() : undefined,
              updatedAt: new Date()
            } : note
          ),
          selectedNotes: [],
        }));
      },

      toggleArchive: (id) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, isArchived: !note.isArchived, updatedAt: new Date() } : note
          ),
        }));
      },

      toggleArchiveMultiple: (ids) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            ids.includes(note.id) ? { ...note, isArchived: !note.isArchived, updatedAt: new Date() } : note
          ),
          selectedNotes: [],
        }));
      },

      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedTags: (tags) => set({ selectedTags: tags }),
      setSelectedNotes: (notes) => set({ selectedNotes: notes }),
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      toggleNoteSelection: (id) => set((state) => ({
        selectedNotes: state.selectedNotes.includes(id)
          ? state.selectedNotes.filter(noteId => noteId !== id)
          : [...state.selectedNotes, id]
      })),
      clearSelection: () => set({ selectedNotes: [] }),
      setViewMode: (mode) => set({ viewMode: mode }),
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      setShowArchived: (show) => set({ showArchived: show }),
      setFilterPriority: (priority) => set({ filterPriority: priority }),
      setFilterStatus: (status) => set({ filterStatus: status }),
      setSortBy: (sortBy) => set({ sortBy: sortBy }),
      setSelectedNotebook: (notebook) => set({ selectedNotebook: notebook }),

      addCategory: (categoryData) => {
        const newCategory: Category = {
          ...categoryData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        };
        set((state) => ({ categories: [...state.categories, newCategory] }));
      },

      updateCategory: (id, updates) => {
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === id ? { ...category, ...updates } : category
          ),
        }));
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter((category) => category.id !== id),
          notes: state.notes.map((note) => 
            note.category === id ? { ...note, category: undefined } : note
          ),
        }));
      },

      addNotebook: (notebookData) => {
        const newNotebook: Notebook = {
          ...notebookData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        };
        set((state) => ({ notebooks: [...state.notebooks, newNotebook] }));
      },

      updateNotebook: (id, updates) => {
        set((state) => ({
          notebooks: state.notebooks.map((notebook) =>
            notebook.id === id ? { ...notebook, ...updates } : notebook
          ),
        }));
      },

      deleteNotebook: (id) => {
        set((state) => ({
          notebooks: state.notebooks.filter((notebook) => notebook.id !== id),
          notes: state.notes.map((note) => 
            note.notebook === id ? { ...note, notebook: undefined } : note
          ),
        }));
      },

      addMeeting: (meetingData) => {
        const newMeeting: Meeting = {
          ...meetingData,
          id: crypto.randomUUID(),
        };
        set((state) => ({ meetings: [...state.meetings, newMeeting] }));
      },

      updateMeeting: (id, updates) => {
        set((state) => ({
          meetings: state.meetings.map((meeting) =>
            meeting.id === id ? { ...meeting, ...updates } : meeting
          ),
        }));
      },

      deleteMeeting: (id) => {
        set((state) => ({
          meetings: state.meetings.filter((meeting) => meeting.id !== id),
        }));
      },

      linkNotes: (noteId1, noteId2) => {
        set((state) => ({
          notes: state.notes.map((note) => {
            if (note.id === noteId1) {
              return {
                ...note,
                linkedNotes: [...(note.linkedNotes || []), noteId2],
                updatedAt: new Date()
              };
            }
            if (note.id === noteId2) {
              return {
                ...note,
                linkedNotes: [...(note.linkedNotes || []), noteId1],
                updatedAt: new Date()
              };
            }
            return note;
          }),
        }));
      },

      unlinkNotes: (noteId1, noteId2) => {
        set((state) => ({
          notes: state.notes.map((note) => {
            if (note.id === noteId1) {
              return {
                ...note,
                linkedNotes: (note.linkedNotes || []).filter(id => id !== noteId2),
                updatedAt: new Date()
              };
            }
            if (note.id === noteId2) {
              return {
                ...note,
                linkedNotes: (note.linkedNotes || []).filter(id => id !== noteId1),
                updatedAt: new Date()
              };
            }
            return note;
          }),
        }));
      },

      addCollaborator: (noteId, collaboratorData) => {
        const newCollaborator: Collaborator = {
          ...collaboratorData,
          id: crypto.randomUUID(),
          addedAt: new Date(),
        };
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === noteId
              ? {
                  ...note,
                  collaborators: [...(note.collaborators || []), newCollaborator],
                  updatedAt: new Date()
                }
              : note
          ),
        }));
      },

      removeCollaborator: (noteId, collaboratorId) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === noteId
              ? {
                  ...note,
                  collaborators: (note.collaborators || []).filter(c => c.id !== collaboratorId),
                  updatedAt: new Date()
                }
              : note
          ),
        }));
      },
      
      getFilteredNotes: () => {
        const { 
          notes, 
          searchQuery, 
          selectedTags, 
          selectedCategory,
          showArchived, 
          filterPriority, 
          filterStatus,
          sortBy,
          selectedNotebook
        } = get();
        
        let filtered = notes.filter((note) => {
          const matchesSearch = !searchQuery || 
            note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
            
          const matchesTags = selectedTags.length === 0 ||
            selectedTags.some(tag => note.tags.includes(tag));

          const matchesCategory = selectedCategory === 'all' || note.category === selectedCategory;

          const matchesArchived = note.isArchived === showArchived;

          const matchesPriority = filterPriority === 'all' || note.priority === filterPriority;

          const matchesNotebook = selectedNotebook === 'all' || note.notebook === selectedNotebook;

          const matchesStatus = (() => {
            if (filterStatus === 'completed') return note.isCompleted;
            if (filterStatus === 'pending') return !note.isCompleted;
            if (filterStatus === 'overdue') {
              return note.dueDate && new Date(note.dueDate) < new Date() && !note.isCompleted;
            }
            return true;
          })();
            
          return matchesSearch && matchesTags && matchesCategory && matchesArchived && matchesPriority && matchesStatus && matchesNotebook;
        });

        // Sort notes
        filtered.sort((a, b) => {
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;

          switch (sortBy) {
            case 'created':
              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            case 'dueDate':
              if (!a.dueDate && !b.dueDate) return 0;
              if (!a.dueDate) return 1;
              if (!b.dueDate) return -1;
              return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
            case 'priority':
              const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
              return priorityOrder[b.priority] - priorityOrder[a.priority];
            default:
              return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          }
        });

        return filtered;
      },

      getStats: () => {
        const { notes, categories } = get();
        const activeNotes = notes.filter(note => !note.isArchived);
        
        const totalTimeSpent = activeNotes.reduce((sum, note) => sum + (note.timeSpent || 0), 0);
        const completedNotes = activeNotes.filter(note => note.isCompleted);
        const avgCompletionTime = completedNotes.length > 0 
          ? completedNotes.reduce((sum, note) => sum + (note.timeSpent || 0), 0) / completedNotes.length
          : 0;
        
        const stats = {
          total: activeNotes.length,
          completed: completedNotes.length,
          pending: activeNotes.filter(note => !note.isCompleted).length,
          overdue: activeNotes.filter(note => 
            note.dueDate && new Date(note.dueDate) < new Date() && !note.isCompleted
          ).length,
          categories: {} as { [key: string]: number },
          totalTimeSpent,
          avgCompletionTime
        };

        categories.forEach(category => {
          stats.categories[category.name] = activeNotes.filter(note => 
            note.category === category.id
          ).length;
        });

        return stats;
      },

      exportNotes: () => {
        const { notes } = get();
        return JSON.stringify(notes, null, 2);
      },

      duplicateNote: (id) => {
        const { notes } = get();
        const note = notes.find(n => n.id === id);
        if (note) {
          const duplicatedNote: Note = {
            ...note,
            id: crypto.randomUUID(),
            title: `${note.title} (Copy)`,
            createdAt: new Date(),
            updatedAt: new Date(),
            isCompleted: false,
            completedAt: undefined,
          };
          set((state) => ({ notes: [duplicatedNote, ...state.notes] }));
        }
      },

      createRecurringTask: (noteId, frequency) => {
        const { notes } = get();
        const note = notes.find(n => n.id === noteId);
        if (note) {
          const recurring = {
            frequency,
            interval: 1,
            endDate: undefined,
          };
          set((state) => ({
            notes: state.notes.map(n =>
              n.id === noteId ? { ...n, recurring } : n
            ),
          }));
        }
      },

      searchNotes: (query) => {
        const { notes } = get();
        if (!query.trim()) return notes;
        
        return notes.filter(note =>
          note.title.toLowerCase().includes(query.toLowerCase()) ||
          note.content.toLowerCase().includes(query.toLowerCase()) ||
          note.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        );
      },
    }),
    {
      name: 'notikeep-storage',
    }
  )
);
