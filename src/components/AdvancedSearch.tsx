
import React, { useState } from 'react';
import { Search, Filter, X, Calendar, Tag, User, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNotesStore } from '@/store/useNotesStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';

interface SearchFilters {
  query: string;
  contentType: string;
  dateRange: string;
  priority: string;
  hasAttachments: boolean;
  isShared: boolean;
  tags: string[];
  notebook: string;
}

const AdvancedSearch = () => {
  const { notes, notebooks, searchNotes } = useNotesStore();
  const [isOpen, setIsOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    contentType: 'all',
    dateRange: 'all',
    priority: 'all',
    hasAttachments: false,
    isShared: false,
    tags: [],
    notebook: 'all',
  });

  const allTags = Array.from(new Set(notes.flatMap(note => note.tags)));

  const performSearch = () => {
    let results = searchNotes(filters.query);
    
    // Apply additional filters
    results = results.filter(note => {
      if (filters.contentType !== 'all' && note.contentType !== filters.contentType) return false;
      if (filters.priority !== 'all' && note.priority !== filters.priority) return false;
      if (filters.notebook !== 'all' && note.notebook !== filters.notebook) return false;
      if (filters.hasAttachments && (!note.attachments || note.attachments.length === 0)) return false;
      if (filters.isShared && (!note.sharedWith || note.sharedWith.length === 0)) return false;
      if (filters.tags.length > 0 && !filters.tags.some(tag => note.tags.includes(tag))) return false;
      
      // Date range filter
      if (filters.dateRange !== 'all') {
        const now = new Date();
        const noteDate = new Date(note.updatedAt);
        const daysDiff = Math.floor((now.getTime() - noteDate.getTime()) / (1000 * 60 * 60 * 24));
        
        switch (filters.dateRange) {
          case 'today':
            if (daysDiff > 0) return false;
            break;
          case 'week':
            if (daysDiff > 7) return false;
            break;
          case 'month':
            if (daysDiff > 30) return false;
            break;
          case 'year':
            if (daysDiff > 365) return false;
            break;
        }
      }
      
      return true;
    });

    setSearchResults(results);
  };

  const addTagFilter = (tag: string) => {
    if (!filters.tags.includes(tag)) {
      setFilters(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
  };

  const removeTagFilter = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      contentType: 'all',
      dateRange: 'all',
      priority: 'all',
      hasAttachments: false,
      isShared: false,
      tags: [],
      notebook: 'all',
    });
    setSearchResults([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search notes, tags, content..."
            value={filters.query}
            onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
            className="pl-10"
            onKeyPress={(e) => e.key === 'Enter' && performSearch()}
          />
        </div>
        <Button onClick={() => setIsOpen(!isOpen)} variant="outline" size="sm">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
        <Button onClick={performSearch}>Search</Button>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Advanced Search Filters</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear All
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">Basic</TabsTrigger>
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Content Type</label>
                      <Select value={filters.contentType} onValueChange={(value) => setFilters(prev => ({ ...prev, contentType: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="text">Text Notes</SelectItem>
                          <SelectItem value="checklist">Checklists</SelectItem>
                          <SelectItem value="richtext">Rich Text</SelectItem>
                          <SelectItem value="meeting">Meeting Notes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Priority</label>
                      <Select value={filters.priority} onValueChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Priorities</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="content" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Date Range</label>
                    <Select value={filters.dateRange} onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Time</SelectItem>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="week">This Week</SelectItem>
                        <SelectItem value="month">This Month</SelectItem>
                        <SelectItem value="year">This Year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Notebook</label>
                    <Select value={filters.notebook} onValueChange={(value) => setFilters(prev => ({ ...prev, notebook: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Notebooks</SelectItem>
                        {notebooks.map(notebook => (
                          <SelectItem key={notebook.id} value={notebook.id}>
                            {notebook.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
                
                <TabsContent value="advanced" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Tags</label>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {filters.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="cursor-pointer">
                          {tag}
                          <button onClick={() => removeTagFilter(tag)} className="ml-1">×</button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {allTags.filter(tag => !filters.tags.includes(tag)).map(tag => (
                        <Badge key={tag} variant="outline" className="cursor-pointer" onClick={() => addTagFilter(tag)}>
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Search Results ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {searchResults.map(note => (
                <div key={note.id} className="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{note.title}</h4>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {note.content.replace(/<[^>]*>/g, '').substring(0, 150)}...
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {note.tags.slice(0, 3).map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        <span className="text-xs text-gray-500">
                          {format(new Date(note.updatedAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="h-4 w-4 text-gray-400" />
                      {note.attachments && note.attachments.length > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {note.attachments.length} files
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdvancedSearch;
