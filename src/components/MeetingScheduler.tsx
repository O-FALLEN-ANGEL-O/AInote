
import React, { useState } from 'react';
import { Calendar, Clock, Users, MapPin, Video, Plus, Edit2, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNotesStore, Meeting } from '@/store/useNotesStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { format, addDays, startOfToday } from 'date-fns';

const MeetingScheduler = () => {
  const { meetings, addMeeting, updateMeeting, deleteMeeting } = useNotesStore();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [newMeeting, setNewMeeting] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    location: '',
    attendees: [] as string[],
    isRecurring: false,
    meetingUrl: '',
  });
  const [newAttendee, setNewAttendee] = useState('');

  const handleCreateMeeting = () => {
    if (!newMeeting.title.trim() || !newMeeting.startTime || !newMeeting.endTime) return;
    
    const meetingData = {
      ...newMeeting,
      startTime: new Date(newMeeting.startTime),
      endTime: new Date(newMeeting.endTime),
    };
    
    addMeeting(meetingData);
    resetForm();
    setIsCreateOpen(false);
  };

  const resetForm = () => {
    setNewMeeting({
      title: '',
      description: '',
      startTime: '',
      endTime: '',
      location: '',
      attendees: [],
      isRecurring: false,
      meetingUrl: '',
    });
    setNewAttendee('');
  };

  const addAttendee = () => {
    if (newAttendee.trim() && !newMeeting.attendees.includes(newAttendee.trim())) {
      setNewMeeting(prev => ({
        ...prev,
        attendees: [...prev.attendees, newAttendee.trim()]
      }));
      setNewAttendee('');
    }
  };

  const removeAttendee = (email: string) => {
    setNewMeeting(prev => ({
      ...prev,
      attendees: prev.attendees.filter(attendee => attendee !== email)
    }));
  };

  const upcomingMeetings = meetings
    .filter(meeting => new Date(meeting.startTime) >= startOfToday())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Meetings
        </h3>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Meeting
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Schedule New Meeting</DialogTitle>
              <DialogDescription>
                Create a new meeting and invite attendees.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div>
                <Label htmlFor="title">Meeting Title</Label>
                <Input
                  id="title"
                  placeholder="Enter meeting title..."
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Meeting agenda or description..."
                  value={newMeeting.description}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="datetime-local"
                    value={newMeeting.startTime}
                    onChange={(e) => setNewMeeting(prev => ({ ...prev, startTime: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="datetime-local"
                    value={newMeeting.endTime}
                    onChange={(e) => setNewMeeting(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="Meeting room or address..."
                  value={newMeeting.location}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, location: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="meetingUrl">Meeting URL</Label>
                <Input
                  id="meetingUrl"
                  placeholder="Zoom, Google Meet, etc..."
                  value={newMeeting.meetingUrl}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, meetingUrl: e.target.value }))}
                />
              </div>

              <div>
                <Label>Attendees</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder="Enter email..."
                    value={newAttendee}
                    onChange={(e) => setNewAttendee(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addAttendee()}
                  />
                  <Button onClick={addAttendee} size="sm">Add</Button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {newMeeting.attendees.map(attendee => (
                    <Badge key={attendee} variant="secondary" className="cursor-pointer">
                      {attendee}
                      <button onClick={() => removeAttendee(attendee)} className="ml-1">×</button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="recurring"
                  checked={newMeeting.isRecurring}
                  onCheckedChange={(checked) => setNewMeeting(prev => ({ ...prev, isRecurring: checked }))}
                />
                <Label htmlFor="recurring">Recurring Meeting</Label>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleCreateMeeting} className="flex-1">
                  Schedule Meeting
                </Button>
                <Button variant="outline" onClick={() => {
                  setIsCreateOpen(false);
                  resetForm();
                }}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {upcomingMeetings.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p className="text-gray-500">No upcoming meetings</p>
            </CardContent>
          </Card>
        ) : (
          upcomingMeetings.map(meeting => (
            <motion.div
              key={meeting.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium">{meeting.title}</h4>
                      {meeting.description && (
                        <p className="text-sm text-gray-600 mt-1">{meeting.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(meeting.startTime), 'MMM d, h:mm a')} - 
                          {format(new Date(meeting.endTime), 'h:mm a')}
                        </div>
                        {meeting.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {meeting.location}
                          </div>
                        )}
                        {meeting.attendees.length > 0 && (
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {meeting.attendees.length} attendees
                          </div>
                        )}
                        {meeting.meetingUrl && (
                          <div className="flex items-center gap-1">
                            <Video className="h-3 w-3" />
                            Online
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost">
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteMeeting(meeting.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default MeetingScheduler;
