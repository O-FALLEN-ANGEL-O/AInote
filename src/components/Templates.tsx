
import React from 'react';
import { FileText, Plus, Calendar, Briefcase, Home, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNotesStore } from '@/store/useNotesStore';

interface Template {
  id: string;
  name: string;
  icon: React.ReactNode;
  template: {
    title: string;
    content: string;
    tags: string[];
    priority: 'low' | 'medium' | 'high' | 'urgent';
    category?: string;
    isTask: boolean;
    contentType: 'text' | 'checklist' | 'richtext' | 'meeting';
  };
}

interface TemplatesProps {
  onClose: () => void;
}

const templates: Template[] = [
  {
    id: '1',
    name: 'Meeting Notes',
    icon: <Briefcase className="h-5 w-5" />,
    template: {
      title: 'Meeting Notes - [Date]',
      content: `**Attendees:**
- 

**Agenda:**
- 

**Discussion Points:**
- 

**Action Items:**
- [ ] 
- [ ] 

**Next Steps:**
- `,
      tags: ['meeting', 'work'],
      priority: 'medium',
      isTask: false,
      contentType: 'meeting',
    },
  },
  {
    id: '2',
    name: 'Daily Planning',
    icon: <Calendar className="h-5 w-5" />,
    template: {
      title: 'Daily Plan - [Date]',
      content: `**Top 3 Priorities:**
1. 
2. 
3. 

**Schedule:**
- 9:00 AM - 
- 10:00 AM - 
- 11:00 AM - 

**Notes:**
- `,
      tags: ['planning', 'daily'],
      priority: 'high',
      isTask: true,
      contentType: 'checklist',
    },
  },
  {
    id: '3',
    name: 'Project Kickoff',
    icon: <FileText className="h-5 w-5" />,
    template: {
      title: 'Project Kickoff - [Project Name]',
      content: `**Project Overview:**
- 

**Goals & Objectives:**
- 
- 
- 

**Timeline:**
- Start Date: 
- End Date: 
- Milestones:
  - [ ] 
  - [ ] 

**Team Members:**
- 

**Resources Needed:**
- `,
      tags: ['project', 'planning'],
      priority: 'high',
      isTask: true,
      contentType: 'text',
    },
  },
  {
    id: '4',
    name: 'Weekly Review',
    icon: <Calendar className="h-5 w-5" />,
    template: {
      title: 'Weekly Review - Week of [Date]',
      content: `**Accomplishments:**
- 
- 
- 

**Challenges:**
- 
- 

**Lessons Learned:**
- 

**Next Week's Focus:**
- 
- 
- 

**Personal Reflection:**
- `,
      tags: ['review', 'reflection'],
      priority: 'medium',
      isTask: false,
      contentType: 'text',
    },
  },
];

const Templates = ({ onClose }: TemplatesProps) => {
  const { addNote } = useNotesStore();

  const useTemplate = (template: Template) => {
    const today = new Date().toLocaleDateString();
    const noteData = {
      ...template.template,
      title: template.template.title.replace('[Date]', today),
      content: template.template.content.replace('[Date]', today),
      color: 'default' as const,
      isPinned: false,
      isArchived: false,
      isCompleted: false,
    };

    addNote(noteData);
    onClose();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {templates.map((template) => (
        <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              {template.icon}
              {template.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-3">
              {template.template.content.substring(0, 100)}...
            </p>
            <Button 
              onClick={() => useTemplate(template)} 
              size="sm" 
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Use Template
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default Templates;
