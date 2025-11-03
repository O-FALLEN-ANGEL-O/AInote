
import React from 'react';
import { Plus, Download, Upload, Settings, Zap } from 'lucide-react';
import { useNotesStore } from '@/store/useNotesStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface QuickActionsProps {
  onNewNote: () => void;
  onOpenSettings: () => void;
}

const QuickActions = ({ onNewNote, onOpenSettings }: QuickActionsProps) => {
  const { exportNotes, addNote } = useNotesStore();
  const { toast } = useToast();

  const handleExport = () => {
    const data = exportNotes();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notikeep-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export Complete",
      description: "Your notes have been exported successfully.",
    });
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            if (Array.isArray(data)) {
              data.forEach((note) => {
                addNote({
                  ...note,
                  createdAt: new Date(note.createdAt),
                  updatedAt: new Date(note.updatedAt),
                  dueDate: note.dueDate ? new Date(note.dueDate) : undefined,
                  completedAt: note.completedAt ? new Date(note.completedAt) : undefined,
                });
              });
              toast({
                title: "Import Complete",
                description: `${data.length} notes imported successfully.`,
              });
            }
          } catch (error) {
            toast({
              title: "Import Failed",
              description: "Invalid file format. Please select a valid JSON backup file.",
              variant: "destructive",
            });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const createQuickNote = () => {
    addNote({
      title: "Quick Note",
      content: "",
      tags: [],
      color: "default",
      priority: "medium",
      isPinned: false,
      isArchived: false,
      isTask: false,
      isCompleted: false,
      contentType: "text",
    });
    
    toast({
      title: "Quick Note Created",
      description: "A new note has been created for you.",
    });
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Zap className="h-4 w-4" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onNewNote} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Note
          </Button>
          
          <Button onClick={createQuickNote} variant="outline" size="sm">
            <Zap className="h-4 w-4 mr-2" />
            Quick Note
          </Button>
          
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          
          <Button onClick={handleImport} variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          
          <Button onClick={onOpenSettings} variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActions;
