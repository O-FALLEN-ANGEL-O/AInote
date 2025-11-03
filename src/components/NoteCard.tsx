
import React, { useState } from 'react';
import { Pin, MoreVertical, Check, Clock, Tag, Archive } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNotesStore, Note } from '@/store/useNotesStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
}

const colorClasses = {
  blue: 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800',
  green: 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800',
  yellow: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800',
  red: 'bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800',
  purple: 'bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-800',
  default: 'bg-card border-border',
};

const priorityColors = {
  low: 'text-green-600 dark:text-green-400',
  medium: 'text-yellow-600 dark:text-yellow-400',
  high: 'text-orange-600 dark:text-orange-400',
  urgent: 'text-red-600 dark:text-red-400',
};

const NoteCard = ({ note, onEdit }: NoteCardProps) => {
  const { 
    togglePin, 
    toggleComplete, 
    toggleArchive,
    deleteNote, 
    selectedNotes, 
    toggleNoteSelection,
    categories 
  } = useNotesStore();
  const [isHovered, setIsHovered] = useState(false);

  const colorClass = colorClasses[note.color as keyof typeof colorClasses] || colorClasses.default;
  const isSelected = selectedNotes.includes(note.id);
  const category = categories.find(c => c.id === note.category);
  
  const isOverdue = note.dueDate && new Date(note.dueDate) < new Date() && !note.isCompleted;

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.checkbox-container') || 
        (e.target as HTMLElement).closest('.dropdown-container')) {
      return;
    }
    onEdit(note);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2 }}
      className={`relative rounded-lg border p-4 cursor-pointer transition-all duration-200 ${colorClass} ${
        note.isCompleted ? 'opacity-60' : ''
      } ${isSelected ? 'ring-2 ring-blue-500' : ''} ${
        isOverdue ? 'border-red-300 bg-red-50/50 dark:border-red-700 dark:bg-red-950/50' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      {/* Selection Checkbox */}
      <div className="checkbox-container absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => toggleNoteSelection(note.id)}
          className={isHovered || isSelected ? 'opacity-100' : 'opacity-0'}
        />
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 ml-6">
          {category && (
            <Badge variant="outline" className="mb-2 text-xs">
              {category.name}
            </Badge>
          )}
          {note.title && (
            <h3 className={`font-semibold text-lg leading-tight ${
              note.isCompleted ? 'line-through' : ''
            }`}>
              {note.title}
            </h3>
          )}
        </div>
        
        <div className="flex items-center gap-1 ml-2">
          {note.isPinned && (
            <Pin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          )}
          
          {note.isArchived && (
            <Archive className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          )}
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            className="dropdown-container flex items-center gap-1"
          >
            {note.isTask && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleComplete(note.id);
                }}
                className="h-6 w-6 p-0"
              >
                <Check className={`h-3 w-3 ${note.isCompleted ? 'text-green-600' : 'text-muted-foreground'}`} />
              </Button>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => e.stopPropagation()}
                  className="h-6 w-6 p-0"
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => togglePin(note.id)}>
                  {note.isPinned ? 'Unpin' : 'Pin'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleArchive(note.id)}>
                  {note.isArchived ? 'Unarchive' : 'Archive'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => deleteNote(note.id)}>
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      {note.content && (
        <div className={`text-sm text-muted-foreground mb-3 line-clamp-3 ${
          note.isCompleted ? 'line-through' : ''
        }`}>
          {note.content.replace(/<[^>]*>/g, '').substring(0, 150)}
          {note.content.length > 150 && '...'}
        </div>
      )}

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              <Tag className="h-2 w-2 mr-1" />
              {tag}
            </Badge>
          ))}
          {note.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{note.tags.length - 3}
            </Badge>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          {note.priority !== 'low' && (
            <span className={`font-medium ${priorityColors[note.priority]}`}>
              {note.priority.toUpperCase()}
            </span>
          )}
          {note.dueDate && (
            <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
              <Clock className="h-3 w-3" />
              {format(new Date(note.dueDate), 'MMM dd')}
              {isOverdue && ' (Overdue)'}
            </div>
          )}
        </div>
        
        <time dateTime={note.updatedAt.toString()}>
          {format(new Date(note.updatedAt), 'MMM dd')}
        </time>
      </div>
    </motion.div>
  );
};

export default NoteCard;
