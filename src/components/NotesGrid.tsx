
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNotesStore, Note } from '@/store/useNotesStore';
import { useAuth } from '@/hooks/useAuth';
import NoteCard from './NoteCard';
import EmptyState from './EmptyState';
import { StickyNote, Plus } from 'lucide-react';

interface NotesGridProps {
  onEditNote: (note: Note) => void;
}

const NotesGrid = ({ onEditNote }: NotesGridProps) => {
  const { getFilteredNotes, viewMode, searchQuery } = useNotesStore();
  const { user, loading } = useAuth();
  const notes = getFilteredNotes();
  const isGuestMode = !loading && !user;

  // Listen for the custom newNote event
  useEffect(() => {
    const handleNewNote = () => {
      // Dispatch a custom event that the parent can listen to
      window.dispatchEvent(new CustomEvent('createNewNote'));
    };

    window.addEventListener('newNote', handleNewNote);
    return () => window.removeEventListener('newNote', handleNewNote);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  // Different empty states based on context
  const getEmptyState = () => {
    if (searchQuery) {
      return (
        <EmptyState
          icon={StickyNote}
          title="No notes found"
          description={`No notes match "${searchQuery}". Try adjusting your search or create a new note.`}
          actionLabel="Clear search"
          onAction={() => useNotesStore.setState({ searchQuery: '' })}
        />
      );
    }

    if (isGuestMode) {
      return (
        <EmptyState
          icon={StickyNote}
          title="Welcome to NotiKeep!"
          description="You're using guest mode. Your notes are stored locally. Create your first note to get started, or sign in for cloud sync and more features."
          actionLabel="Create your first note"
          onAction={() => {
            window.dispatchEvent(new CustomEvent('createNewNote'));
          }}
        />
      );
    }

    return (
      <EmptyState
        icon={Plus}
        title="No notes yet"
        description="Create your first note to get started with NotiKeep. Your notes will automatically sync to the cloud."
        actionLabel="Create your first note"
        onAction={() => {
          window.dispatchEvent(new CustomEvent('createNewNote'));
        }}
      />
    );
  };

  if (notes.length === 0) {
    return getEmptyState();
  }

  if (viewMode === 'list') {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3 md:space-y-4"
      >
        {notes.map((note) => (
          <motion.div 
            key={note.id} 
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <NoteCard note={note} onEdit={onEditNote} />
          </motion.div>
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 md:gap-4 auto-rows-max"
    >
      {notes.map((note) => (
        <motion.div 
          key={note.id} 
          layout
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
        >
          <NoteCard note={note} onEdit={onEditNote} />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default NotesGrid;
