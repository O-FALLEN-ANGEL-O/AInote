
import React, { useState } from 'react';
import { Plus, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useNotesStore } from '@/store/useNotesStore';

interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
}

interface SubtasksProps {
  noteId: string;
  subtasks: Subtask[];
}

const Subtasks = ({ noteId, subtasks = [] }: SubtasksProps) => {
  const { updateNote } = useNotesStore();
  const [newSubtask, setNewSubtask] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    
    const newTask: Subtask = {
      id: crypto.randomUUID(),
      title: newSubtask.trim(),
      completed: false,
      createdAt: new Date(),
    };
    
    updateNote(noteId, { subtasks: [...subtasks, newTask] });
    setNewSubtask('');
    setIsAdding(false);
  };

  const toggleSubtask = (subtaskId: string) => {
    const updatedSubtasks = subtasks.map(subtask =>
      subtask.id === subtaskId
        ? { ...subtask, completed: !subtask.completed }
        : subtask
    );
    updateNote(noteId, { subtasks: updatedSubtasks });
  };

  const removeSubtask = (subtaskId: string) => {
    const updatedSubtasks = subtasks.filter(subtask => subtask.id !== subtaskId);
    updateNote(noteId, { subtasks: updatedSubtasks });
  };

  const completedCount = subtasks.filter(s => s.completed).length;
  const progress = subtasks.length > 0 ? (completedCount / subtasks.length) * 100 : 0;

  return (
    <div className="space-y-3">
      {subtasks.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span>{completedCount}/{subtasks.length}</span>
        </div>
      )}

      <div className="space-y-2">
        {subtasks.map(subtask => (
          <div key={subtask.id} className="flex items-center gap-2 group">
            <Checkbox
              checked={subtask.completed}
              onCheckedChange={() => toggleSubtask(subtask.id)}
            />
            <span className={`flex-1 ${subtask.completed ? 'line-through text-gray-500' : ''}`}>
              {subtask.title}
            </span>
            <Button
              size="sm"
              variant="ghost"
              className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
              onClick={() => removeSubtask(subtask.id)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>

      {isAdding ? (
        <div className="flex gap-2">
          <Input
            placeholder="Add subtask..."
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addSubtask()}
            autoFocus
          />
          <Button size="sm" onClick={addSubtask}>
            <Check className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setIsAdding(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsAdding(true)}
          className="text-gray-500 hover:text-gray-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add subtask
        </Button>
      )}
    </div>
  );
};

export default Subtasks;
