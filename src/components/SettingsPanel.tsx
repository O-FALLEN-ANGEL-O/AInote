import React, { useState } from 'react';
import { X, Palette, FolderOpen, Trash2, Plus, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotesStore, Category as CategoryType } from '@/store/useNotesStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const icons = [
  'briefcase', 'user', 'shopping-cart', 'home', 'heart', 'star',
  'book', 'music', 'camera', 'plane', 'car', 'coffee'
];

const colors = [
  'blue', 'green', 'yellow', 'red', 'purple', 'pink',
  'indigo', 'cyan', 'orange', 'gray'
];

const SettingsPanel = ({ isOpen, onClose }: SettingsPanelProps) => {
  const { 
    categories, 
    addCategory, 
    updateCategory, 
    deleteCategory,
    notes 
  } = useNotesStore();
  const { toast } = useToast();
  
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('blue');
  const [newCategoryIcon, setNewCategoryIcon] = useState('briefcase');
  const [editingCategory, setEditingCategory] = useState<CategoryType | null>(null);

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    
    addCategory({
      name: newCategoryName.trim(),
      color: newCategoryColor,
      icon: newCategoryIcon,
    });
    
    setNewCategoryName('');
    setNewCategoryColor('blue');
    setNewCategoryIcon('briefcase');
    
    toast({
      title: "Category Added",
      description: `"${newCategoryName}" category has been created.`,
    });
  };

  const handleUpdateCategory = () => {
    if (!editingCategory || !editingCategory.name.trim()) return;
    
    updateCategory(editingCategory.id, {
      name: editingCategory.name.trim(),
      color: editingCategory.color,
      icon: editingCategory.icon,
    });
    
    setEditingCategory(null);
    
    toast({
      title: "Category Updated",
      description: "Category has been updated successfully.",
    });
  };

  const handleDeleteCategory = (categoryId: string) => {
    const notesCount = notes.filter(note => note.category === categoryId).length;
    
    if (notesCount > 0) {
      toast({
        title: "Cannot Delete Category",
        description: `This category has ${notesCount} notes. Please move or delete them first.`,
        variant: "destructive",
      });
      return;
    }
    
    deleteCategory(categoryId);
    
    toast({
      title: "Category Deleted",
      description: "Category has been deleted successfully.",
    });
  };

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
              <h2 className="text-lg font-semibold">Settings</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FolderOpen className="h-5 w-5" />
                    Categories Management
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add New Category */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                    <Input
                      placeholder="Category name"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                    />
                    
                    <Select value={newCategoryColor} onValueChange={setNewCategoryColor}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {colors.map((color) => (
                          <SelectItem key={color} value={color}>
                            <div className="flex items-center gap-2">
                              <div className={`w-4 h-4 rounded-full bg-${color}-500`} />
                              {color}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Select value={newCategoryIcon} onValueChange={setNewCategoryIcon}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {icons.map((icon) => (
                          <SelectItem key={icon} value={icon}>
                            {icon}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Button onClick={handleAddCategory}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </div>

                  {/* Existing Categories */}
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <div key={category.id} className="flex items-center justify-between p-3 border rounded-lg">
                        {editingCategory?.id === category.id ? (
                          <div className="flex items-center gap-2 flex-1">
                            <Input
                              value={editingCategory.name}
                              onChange={(e) => setEditingCategory({
                                ...editingCategory,
                                name: e.target.value
                              })}
                            />
                            <Select 
                              value={editingCategory.color} 
                              onValueChange={(color) => setEditingCategory({
                                ...editingCategory,
                                color
                              })}
                            >
                              <SelectTrigger className="w-24">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {colors.map((color) => (
                                  <SelectItem key={color} value={color}>
                                    {color}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button size="sm" onClick={handleUpdateCategory}>
                              Save
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setEditingCategory(null)}>
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-3">
                              <div className={`w-6 h-6 rounded-full bg-${category.color}-100 flex items-center justify-center`}>
                                <span className="text-xs">{category.icon.charAt(0).toUpperCase()}</span>
                              </div>
                              <span className="font-medium">{category.name}</span>
                              <Badge variant="secondary">
                                {notes.filter(note => note.category === category.id).length} notes
                              </Badge>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingCategory(category)}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteCategory(category.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsPanel;
