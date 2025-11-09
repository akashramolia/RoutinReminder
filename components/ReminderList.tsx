
import React from 'react';
import { Reminder, RepeatPattern } from '../types';
import { ToggleSwitch } from './ToggleSwitch';
import { EditIcon, TrashIcon, ClockIcon } from './Icons';

interface ReminderListProps {
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onEdit: (reminder: Reminder) => void;
  onDelete: (id: string) => void;
}

const formatTime = (time24: string) => {
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours, 10);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = ((h + 11) % 12 + 1);
    return `${hour12}:${minutes} ${suffix}`;
};

const getRepeatText = (reminder: Reminder) => {
    if (reminder.repeat === RepeatPattern.CUSTOM) {
        return `Every ${reminder.customIntervalHours} hour${reminder.customIntervalHours && reminder.customIntervalHours > 1 ? 's' : ''}`;
    }
    return reminder.repeat;
}

export const ReminderList: React.FC<ReminderListProps> = ({ reminders, onToggle, onEdit, onDelete }) => {
  if (reminders.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-text-secondary">No reminders yet.</p>
        <p className="text-text-secondary">Click the '+' button to add one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reminders.sort((a,b) => a.time.localeCompare(b.time)).map((reminder) => (
        <div
          key={reminder.id}
          className={`bg-surface p-4 rounded-lg shadow-md flex items-center justify-between transition-opacity duration-300 ${
            reminder.isActive ? 'opacity-100' : 'opacity-60'
          }`}
        >
          <div className="flex-1 mr-4">
            <h3 className="text-lg font-bold text-text-primary">{reminder.title}</h3>
            <div className="flex items-center text-sm text-text-secondary mt-1">
              <ClockIcon className="w-4 h-4 mr-2"/>
              <span>{formatTime(reminder.time)} - {getRepeatText(reminder)}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ToggleSwitch isOn={reminder.isActive} handleToggle={() => onToggle(reminder.id)} />
             <button onClick={() => onEdit(reminder)} className="text-blue-400 hover:text-blue-300">
                <EditIcon className="w-5 h-5" />
            </button>
            <button onClick={() => onDelete(reminder.id)} className="text-red-400 hover:text-red-300">
                <TrashIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
