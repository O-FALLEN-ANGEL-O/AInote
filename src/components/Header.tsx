
import React from 'react';
import { motion } from 'framer-motion';
import { StickyNote, Plus, User, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

interface HeaderProps {
  onNewNote: () => void;
  onOpenProfile?: () => void;
}

const Header = ({ onNewNote, onOpenProfile }: HeaderProps) => {
  const { user, loading } = useAuth();
  const isGuestMode = !loading && !user;

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <motion.div
              whileHover={{ rotate: 12, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <StickyNote className="h-8 w-8 text-blue-600" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                NotiKeep
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isGuestMode ? 'Your local note companion' : 'Your intelligent note companion'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              onClick={onNewNote}
              size="sm"
              className="shadow-md hover:shadow-lg transition-shadow"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Note
            </Button>

            {isGuestMode ? (
              <Button
                onClick={() => window.location.href = '/auth'}
                variant="outline"
                size="sm"
                className="shadow-md hover:shadow-lg transition-shadow"
              >
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </Button>
            ) : (
              user && onOpenProfile && (
                <Button
                  onClick={onOpenProfile}
                  variant="outline"
                  size="sm"
                  className="shadow-md hover:shadow-lg transition-shadow"
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Button>
              )
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
