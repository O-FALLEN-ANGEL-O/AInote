
import React, { useState } from 'react';
import { Plus, Book, Users, Lock, Edit2, Trash2, FolderPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNotesStore } from '@/store/useNotesStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const NotebookManager = () => {
  const { notebooks, addNotebook, updateNotebook, deleteNotebook, selectedNotebook, setSelectedNotebook, notes } = useNotesStore();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingNotebook, setEditingNotebook] = useState<string | null>(null);
  const [newNotebook, setNewNotebook] = useState({
    name: '',
    description: '',
    color: 'blue',
    isShared: false,
  });

  const handleCreateNotebook = () => {
    if (!newNotebook.name.trim()) return;
    
    addNotebook(newNotebook);
    setNewNotebook({ name: '', description: '', color: 'blue', isShared: false });
    setIsCreateOpen(false);
  };

  const getNotebookNoteCount = (notebookId: string) => {
    return notes.filter(note => note.notebook === notebookId && !note.isArchived).length;
  };

  const colors = [
    { name: 'Blue', value: 'blue', class: 'bg-blue-500' },
    { name: 'Green', value: 'green', class: 'bg-green-500' },
    { name: 'Purple', value: 'purple', class: 'bg-purple-500' },
    { name: 'Red', value: 'red', class: 'bg-red-500' },
    { name: 'Orange', value: 'orange', class: 'bg-orange-500' },
    { name: 'Gray', value: 'gray', class: 'bg-gray-500' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Book className="h-5 w-5" />
          Notebooks
        </h3>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Notebook
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Notebook</DialogTitle>
              <DialogDescription>
                Organize your notes into notebooks for better management.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Notebook Name</Label>
                <Input
                  id="name"
                  placeholder="Enter notebook name..."
                  value={newNotebook.name}
                  onChange={(e) => setNewNotebook(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Optional description..."
                  value={newNotebook.description}
                  onChange={(e) => setNewNotebook(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div>
                <Label>Color</Label>
                <div className="flex gap-2 mt-1">
                  {colors.map(color => (
                    <button
                      key={color.value}
                      className={`w-6 h-6 rounded-full ${color.class} ${
                        newNotebook.color === color.value ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                      }`}
                      onClick={() => setNewNotebook(prev => ({ ...prev, color: color.value }))}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="shared"
                  checked={newNotebook.isShared}
                  onCheckedChange={(checked) => setNewNotebook(prev => ({ ...prev, isShared: checked }))}
                />
                <Label htmlFor="shared">Shared Notebook</Label>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreateNotebook} className="flex-1">
                  Create Notebook
                </Button>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        <Card 
          className={`cursor-pointer transition-colors ${
            selectedNotebook === 'all' ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950' : ''
          }`}
          onClick={() => setSelectedNotebook('all')}
        >
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderPlus className="h-4 w-4" />
                <span className="font-medium">All Notes</span>
              </div>
              <Badge variant="secondary">
                {notes.filter(note => !note.isArchived).length}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {notebooks.map(notebook => (
          <motion.div
            key={notebook.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card 
              className={`cursor-pointer transition-colors ${
                selectedNotebook === notebook.id ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950' : ''
              }`}
              onClick={() => setSelectedNotebook(notebook.id)}
            >
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full bg-${notebook.color}-500`} />
                    <div>
                      <div className="font-medium">{notebook.name}</div>
                      {notebook.description && (
                        <div className="text-xs text-gray-500">{notebook.description}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {notebook.isShared && (
                      <Users className="h-3 w-3 text-blue-500" />
                    )}
                    <Badge variant="secondary">
                      {getNotebookNoteCount(notebook.id)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default NotebookManager;
