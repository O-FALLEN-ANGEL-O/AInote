
import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LogIn, Cloud, Users, Calendar } from 'lucide-react';

const GuestBanner = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-blue-50 dark:bg-blue-950/20 border-b border-blue-200 dark:border-blue-800"
    >
      <div className="container mx-auto px-4 py-4">
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-blue-200 dark:border-blue-800">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  You're using NotiKeep as a guest
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Your notes are stored locally. Sign in to unlock cloud sync, collaboration, and more features.
                </p>
                <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Cloud className="h-3 w-3" />
                    <span>Cloud Sync</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>Collaboration</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>Meeting Scheduler</span>
                  </div>
                  <span>+ More</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={() => window.location.href = '/auth'}
                  className="shadow-md hover:shadow-lg transition-shadow"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};

export default GuestBanner;
