
import React, { useState, useEffect } from 'react';
import { X, Save, Tag, Calendar, Flag, Palette, FolderOpen, Users, Clock, FileText, Book, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotesStore, Note } from '@/store/useNotesStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import Subtasks from './Subtasks';
import Reminders from './Reminders';
import TimeTracker from './TimeTracker';
import Templates from './Templates';

interface NoteEditorProps {
  isOpen: boolean;
  onClose: () => void;
  note?: Note | null;
}

const colors = [
  { name: 'Default', value: 'default' },
  { name: 'Blue', value: 'blue' },
  { name: 'Green', value: 'green' },
  { name: 'Yellow', value: 'yellow' },
  { name: 'Red', value: 'red' },
  { name: 'Purple', value: 'purple' },
];

const priorities = [
  { name: 'Low', value: 'low' },
  { name: 'Medium', value: 'medium' },
  { name: 'High', value: 'high' },
  { name: 'Urgent', value: 'urgent' },
];

const contentTypes = [
  { name: 'Text Note', value: 'text' },
  { name: 'Checklist', value: 'checklist' },
  { name: 'Rich Text', value: 'richtext' },
  { name: 'Meeting Notes', value: 'meeting' },
];

const NoteEditor = ({ isOpen, onClose, note }: NoteEditorProps) => {
  const { addNote, updateNote, categories, notebooks } = useNotesStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [color, setColor] = useState('default');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('low');
  const [isTask, setIsTask] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState<string>('');
  const [notebook, setNotebook] = useState<string>('');
  const [contentType, setContentType] = useState<'text' | 'checklist' | 'richtext' | 'meeting'>('text');
  const [newTag, setNewTag] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [location, setLocation] = useState('');
  const [url, setUrl] = useState('');
  const [progress, setProgress] = useState([0]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags);
      setColor(note.color);
      setPriority(note.priority);
      setIsTask(note.isTask);
      setDueDate(note.dueDate ? new Date(note.dueDate).toISOString().split('T')[0] : '');
      setCategory(note.category || '');
      setNotebook(note.notebook || '');
      setContentType(note.contentType || 'text');
      setEstimatedTime(note.estimatedTime?.toString() || '');
      setAssignedTo(note.assignedTo || '');
      setLocation(note.location || '');
      setUrl(note.url || '');
      setProgress([note.progress || 0]);
    } else {
      // Reset form for new note
      setTitle('');
      setContent('');
      setTags([]);
      setColor('default');
      setPriority('low');
      setIsTask(false);
      setDueDate('');
      setCategory('');
      setNotebook('');
      setContentType('text');
      setEstimatedTime('');
      setAssignedTo('');
      setLocation('');
      setUrl('');
      setProgress([0]);
      setShowTemplates(false);
    }
  }, [note, isOpen]);

  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;

    const noteData = {
      title: title.trim(),
      content: content.trim(),
      tags,
      color,
      priority,
      isTask,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      category: category || undefined,
      notebook: notebook || undefined,
      contentType,
      estimatedTime: estimatedTime ? parseInt(estimatedTime) : undefined,
      assignedTo: assignedTo || undefined,
      location: location || undefined,
      url: url || undefined,
      progress: progress[0],
      isPinned: note?.isPinned || false,
      isArchived: note?.isArchived || false,
      isCompleted: note?.isCompleted || false,
      subtasks: note?.subtasks || [],
      reminders: note?.reminders || [],
      timeSpent: note?.timeSpent || 0,
      sharedWith: note?.sharedWith || [],
      attachments: note?.attachments || [],
      linkedNotes: note?.linkedNotes || [],
      collaborators: note?.collaborators || [],
    };

    if (note) {
      updateNote(note.id, noteData);
    } else {
      addNote(noteData);
    }

    onClose();
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  if (showTemplates && !note) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowTemplates(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background rounded-lg border shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Choose Template</h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowTemplates(false)}>
                    Skip
                  </Button>
                  <Button variant="ghost" size="sm" onClick={onClose}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
                <Templates onClose={() => setShowTemplates(false)} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-background rounded-lg border shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">
                {note ? 'Edit Note' : 'New Note'}
              </h2>
              <div className="flex gap-2">
                {!note && (
                  <Button variant="outline" size="sm" onClick={() => setShowTemplates(true)}>
                    <FileText className="h-4 w-4 mr-2" />
                    Templates
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="overflow-y-auto max-h-[calc(90vh-8rem)]">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="w-full grid grid-cols-4">
                  <TabsTrigger value="basic">Basic</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced</TabsTrigger>
                  <TabsTrigger value="subtasks">Subtasks</TabsTrigger>
                  <TabsTrigger value="reminders">Reminders</TabsTrigger>
                </TabsList>

                <div className="p-4">
                  <TabsContent value="basic" className="space-y-4">
                    <Input
                      placeholder="Note title..."
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="text-lg font-semibold"
                    />

                    <Textarea
                      placeholder="Start writing..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="min-h-32 resize-none"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Notebook</Label>
                        <Select value={notebook} onValueChange={setNotebook}>
                          <SelectTrigger>
                            <Book className="h-4 w-4 mr-2" />
                            <SelectValue placeholder="Select notebook" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No Notebook</SelectItem>
                            {notebooks.map((nb) => (
                              <SelectItem key={nb.id} value={nb.id}>
                                {nb.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Content Type</Label>
                        <Select value={contentType} onValueChange={(value: any) => setContentType(value)}>
                          <SelectTrigger>
                            <FileText className="h-4 w-4 mr-2" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {contentTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={category} onValueChange={setCategory}>
                          <SelectTrigger>
                            <FolderOpen className="h-4 w-4 mr-2" />
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No Category</SelectItem>
                            {categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Priority</Label>
                        <Select value={priority} onValueChange={(value: any) => setPriority(value)}>
                          <SelectTrigger>
                            <Flag className="h-4 w-4 mr-2" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {priorities.map((p) => (
                              <SelectItem key={p.value} value={p.value}>
                                {p.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Color</Label>
                        <Select value={color} onValueChange={setColor}>
                          <SelectTrigger>
                            <Palette className="h-4 w-4 mr-2" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {colors.map((c) => (
                              <SelectItem key={c.value} value={c.value}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Tags</Label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="cursor-pointer"
                            onClick={() => removeTag(tag)}
                          >
                            <Tag className="h-3 w-3 mr-1" />
                            {tag}
                            <X className="h-3 w-3 ml-1" />
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add tag..."
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addTag()}
                        />
                        <Button onClick={addTag} variant="outline" size="sm">
                          Add
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="advanced" className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is-task"
                          checked={isTask}
                          onCheckedChange={setIsTask}
                        />
                        <Label htmlFor="is-task">This is a task</Label>
                      </div>

                      {isTask && (
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4" />
                          <Input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-auto"
                          />
                        </div>
                      )}
                    </div>

                    {isTask && (
                      <div className="space-y-2">
                        <Label>Progress: {progress[0]}%</Label>
                        <div className="flex items-center space-x-4">
                          <Progress value={progress[0]} className="flex-1" />
                          <Slider
                            value={progress}
                            onValueChange={setProgress}
                            max={100}
                            step={5}
                            className="flex-1"
                          />
                          <span className="text-sm text-gray-500 w-12">{progress[0]}%</span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Estimated Time (minutes)</Label>
                        <Input
                          type="number"
                          placeholder="30"
                          value={estimatedTime}
                          onChange={(e) => setEstimatedTime(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Assigned To</Label>
                        <Input
                          placeholder="Enter email or name"
                          value={assignedTo}
                          onChange={(e) => setAssignedTo(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Location</Label>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4" />
                          <Input
                            placeholder="Meeting room, address, etc."
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>URL/Link</Label>
                        <Input
                          placeholder="https://..."
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                        />
                      </div>
                    </div>

                    {note && (
                      <div className="space-y-2">
                        <Label>Time Tracking</Label>
                        <TimeTracker noteId={note.id} initialTime={note.timeSpent} />
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="subtasks" className="space-y-4">
                    {note ? (
                      <Subtasks noteId={note.id} subtasks={note.subtasks || []} />
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        Save the note first to add subtasks
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="reminders" className="space-y-4">
                    {note ? (
                      <Reminders noteId={note.id} reminders={note.reminders || []} />
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        Save the note first to add reminders
                      </div>
                    )}
                  </TabsContent>
                </div>
              </Tabs>
            </div>

            <div className="flex items-center justify-end gap-2 p-4 border-t">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NoteEditor;
