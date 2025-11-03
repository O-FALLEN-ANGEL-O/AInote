
import React, { useState } from 'react';
import { Bell, BellOff, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useNotesStore } from '@/store/useNotesStore';
import { format } from 'date-fns';

interface Reminder {
  id: string;
  datetime: Date;
  type: 'notification' | 'email';
  sent: boolean;
}

interface RemindersProps {
  noteId: string;
  reminders: Reminder[];
}

const Reminders = ({ noteId, reminders = [] }: RemindersProps) => {
  const { updateNote } = useNotesStore();
  const [reminderDate, setReminderDate] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderType, setReminderType] = useState<'notification' | 'email'>('notification');

  const addReminder = () => {
    if (!reminderDate || !reminderTime) return;

    const datetime = new Date(`${reminderDate}T${reminderTime}`);
    const newReminder: Reminder = {
      id: crypto.randomUUID(),
      datetime,
      type: reminderType,
      sent: false,
    };

    updateNote(noteId, { reminders: [...reminders, newReminder] });
    setReminderDate('');
    setReminderTime('');
  };

  const removeReminder = (reminderId: string) => {
    const updatedReminders = reminders.filter(r => r.id !== reminderId);
    updateNote(noteId, { reminders: updatedReminders });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Bell className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium">Reminders</span>
      </div>

      {reminders.length > 0 && (
        <div className="space-y-2">
          {reminders.map(reminder => (
            <div key={reminder.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <div className="flex items-center gap-2">
                <Clock className="h-3 w-3 text-gray-400" />
                <span className="text-sm">
                  {format(reminder.datetime, 'MMM d, yyyy h:mm a')}
                </span>
                <Badge variant={reminder.type === 'email' ? 'default' : 'secondary'} className="text-xs">
                  {reminder.type}
                </Badge>
                {reminder.sent && (
                  <Badge variant="outline" className="text-xs">
                    Sent
                  </Badge>
                )}
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeReminder(reminder.id)}
              >
                <BellOff className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Input
          type="date"
          value={reminderDate}
          onChange={(e) => setReminderDate(e.target.value)}
          placeholder="Date"
        />
        <Input
          type="time"
          value={reminderTime}
          onChange={(e) => setReminderTime(e.target.value)}
          placeholder="Time"
        />
        <Select value={reminderType} onValueChange={(value: 'notification' | 'email') => setReminderType(value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="notification">Notification</SelectItem>
            <SelectItem value="email">Email</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={addReminder} size="sm">
          Add
        </Button>
      </div>
    </div>
  );
};

export default Reminders;
