
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';
import { useNotesStore, Note } from '@/store/useNotesStore';
import Header from '@/components/Header';
import NotesGrid from '@/components/NotesGrid';
import CalendarView from '@/components/CalendarView';
import NoteEditor from '@/components/NoteEditor';
import FilterBar from '@/components/FilterBar';
import StatsPanel from '@/components/StatsPanel';
import QuickActions from '@/components/QuickActions';
import SettingsPanel from '@/components/SettingsPanel';
import NotebookManager from '@/components/NotebookManager';
import MeetingScheduler from '@/components/MeetingScheduler';
import AdvancedSearch from '@/components/AdvancedSearch';
import UserProfile from '@/components/UserProfile';
import GuestBanner from '@/components/GuestBanner';
import MobileNavigation from '@/components/MobileNavigation';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogIn } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();
  const { syncToSupabase } = useSupabaseSync();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [activeMainTab, setActiveMainTab] = useState('notes');
  const { isDarkMode, viewMode } = useNotesStore();

  // Guest mode - determine if user is using the app without authentication
  const isGuestMode = !loading && !user;

  useEffect(() => {
    // Apply dark mode class to document
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Listen for create new note events from child components
  useEffect(() => {
    const handleCreateNewNote = () => {
      handleNewNote();
    };

    window.addEventListener('createNewNote', handleCreateNewNote);
    return () => window.removeEventListener('createNewNote', handleCreateNewNote);
  }, []);

  const handleNewNote = () => {
    setEditingNote(null);
    setIsEditorOpen(true);
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    setEditingNote(null);
  };

  const handleOpenSettings = () => {
    setIsSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    setIsSettingsOpen(false);
  };

  const handleOpenProfile = () => {
    if (isGuestMode) {
      // Redirect guest users to auth page
      window.location.href = '/auth';
      return;
    }
    setIsProfileOpen(true);
  };

  const handleCloseProfile = () => {
    setIsProfileOpen(false);
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-blue-50/20 dark:to-blue-950/20 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading NotiKeep..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-blue-50/20 dark:to-blue-950/20 pb-20 md:pb-0">
      <Header onNewNote={handleNewNote} onOpenProfile={handleOpenProfile} />
      
      {/* Guest Banner - shown only for non-authenticated users */}
      {isGuestMode && <GuestBanner />}
      
      <main className="container mx-auto px-4 py-4 md:py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-4 md:mb-6"
        >
          <StatsPanel />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-4 md:mb-6"
        >
          <QuickActions 
            onNewNote={handleNewNote}
            onOpenSettings={handleOpenSettings}
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">
          {/* Sidebar - Hidden on mobile, shown in desktop */}
          <div className="hidden lg:block lg:col-span-1 space-y-4 md:space-y-6">
            {!isGuestMode && <NotebookManager />}
            {!isGuestMode && <MeetingScheduler />}
            {isGuestMode && (
              <Card>
                <CardContent className="p-4 text-center">
                  <LogIn className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <h3 className="font-semibold mb-2">Sign in for more features</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Get cloud sync, notebooks, meetings, and more!
                  </p>
                  <Button onClick={() => window.location.href = '/auth'} size="sm" className="w-full">
                    Sign In
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeMainTab} onValueChange={setActiveMainTab} className="w-full">
              {/* Desktop Tab Navigation */}
              <TabsList className={`hidden md:grid w-full ${isGuestMode ? 'grid-cols-2' : 'grid-cols-3'} mb-6`}>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="calendar">Calendar</TabsTrigger>
                {!isGuestMode && <TabsTrigger value="search">Search</TabsTrigger>}
              </TabsList>

              <TabsContent value="notes" className="space-y-4">
                <FilterBar />
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {viewMode === 'calendar' ? (
                    <CalendarView onEditNote={handleEditNote} onNewNote={handleNewNote} />
                  ) : (
                    <NotesGrid onEditNote={handleEditNote} />
                  )}
                </motion.div>
              </TabsContent>

              <TabsContent value="calendar" className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <CalendarView onEditNote={handleEditNote} onNewNote={handleNewNote} />
                </motion.div>
              </TabsContent>

              {!isGuestMode && (
                <TabsContent value="search" className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <AdvancedSearch />
                  </motion.div>
                </TabsContent>
              )}
            </Tabs>
          </div>
        </div>
      </main>

      {/* Mobile Navigation */}
      <MobileNavigation
        activeTab={activeMainTab}
        onTabChange={setActiveMainTab}
        onNewNote={handleNewNote}
        onOpenSettings={handleOpenSettings}
        onOpenProfile={handleOpenProfile}
      />

      <NoteEditor
        isOpen={isEditorOpen}
        onClose={handleCloseEditor}
        note={editingNote}
      />

      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={handleCloseSettings}
      />

      {isProfileOpen && !isGuestMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md">
            <UserProfile onClose={handleCloseProfile} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
