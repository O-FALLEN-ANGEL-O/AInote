
import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNotesStore } from '@/store/useNotesStore';

interface TimeTrackerProps {
  noteId: string;
  initialTime?: number;
}

const TimeTracker = ({ noteId, initialTime = 0 }: TimeTrackerProps) => {
  const { updateNote } = useNotesStore();
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(initialTime);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setTime(time => time + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleStop = () => {
    setIsRunning(false);
    updateNote(noteId, { timeSpent: time });
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <Clock className="h-4 w-4 text-gray-500" />
      <Badge variant="secondary">
        {formatTime(time)}
      </Badge>
      <div className="flex gap-1">
        {!isRunning ? (
          <Button size="sm" variant="outline" onClick={handleStart}>
            <Play className="h-3 w-3" />
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={handlePause}>
            <Pause className="h-3 w-3" />
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={handleStop}>
          <Square className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};

export default TimeTracker;
