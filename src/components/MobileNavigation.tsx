
import React from 'react';
import { motion } from 'framer-motion';
import { Home, Search, Calendar, Settings, User, LogIn, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

interface MobileNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onNewNote: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

const MobileNavigation = ({ 
  activeTab, 
  onTabChange, 
  onNewNote,
  onOpenSettings,
  onOpenProfile 
}: MobileNavigationProps) => {
  const { user, loading } = useAuth();
  const isGuestMode = !loading && !user;

  const navItems = [
    { id: 'notes', label: 'Notes', icon: Home },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    ...(isGuestMode ? [] : [{ id: 'search', label: 'Search', icon: Search }]),
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 z-50 md:hidden">
      <div className="flex items-center justify-around py-2 px-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center space-y-1 p-2 rounded-lg transition-colors ${
              activeTab === item.id 
                ? 'text-blue-600 bg-blue-50 dark:bg-blue-950/50' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
        
        {/* New Note Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onNewNote}
          className="flex flex-col items-center space-y-1 p-2 bg-blue-600 text-white rounded-lg"
        >
          <Plus className="h-5 w-5" />
          <span className="text-xs font-medium">New</span>
        </motion.button>

        {/* Profile/Settings */}
        <button
          onClick={isGuestMode ? () => window.location.href = '/auth' : onOpenProfile}
          className="flex flex-col items-center space-y-1 p-2 text-gray-500 dark:text-gray-400 rounded-lg"
        >
          {isGuestMode ? <LogIn className="h-5 w-5" /> : <User className="h-5 w-5" />}
          <span className="text-xs font-medium">{isGuestMode ? 'Sign In' : 'Profile'}</span>
        </button>
      </div>
    </div>
  );
};

export default MobileNavigation;
