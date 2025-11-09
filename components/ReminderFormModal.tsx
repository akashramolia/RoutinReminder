
import React, { useState, useEffect } from 'react';
import { Reminder, RepeatPattern } from '../types';

interface ReminderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reminder: Omit<Reminder, 'id' | 'createdAt' | 'isActive'> | Reminder) => void;
  reminderToEdit?: Reminder | null;
}

export const ReminderFormModal: React.FC<ReminderFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  reminderToEdit,
}) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [repeat, setRepeat] = useState<RepeatPattern>(RepeatPattern.DAILY);
  const [customIntervalHours, setCustomIntervalHours] = useState<number>(1);

  useEffect(() => {
    if (reminderToEdit) {
      setTitle(reminderToEdit.title);
      setTime(reminderToEdit.time);
      setRepeat(reminderToEdit.repeat);
      setCustomIntervalHours(reminderToEdit.customIntervalHours || 1);
    } else {
      // Reset form for new reminder
      setTitle('');
      setTime('09:00');
      setRepeat(RepeatPattern.DAILY);
      setCustomIntervalHours(1);
    }
  }, [reminderToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const reminderData = {
      title,
      time,
      repeat,
      ...(repeat === RepeatPattern.CUSTOM && { customIntervalHours: Math.max(1, customIntervalHours) }),
    };

    if (reminderToEdit) {
      onSave({ ...reminderToEdit, ...reminderData });
    } else {
      onSave(reminderData);
    }
    onClose();
  };
  
  const repeatOptions = Object.values(RepeatPattern);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold text-text-primary mb-4">
          {reminderToEdit ? 'Edit Reminder' : 'New Reminder'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="title" className="block text-text-secondary text-sm font-bold mb-2">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-600 border border-gray-500 rounded py-2 px-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g., Drink water"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="time" className="block text-text-secondary text-sm font-bold mb-2">
              Time
            </label>
            <input
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-gray-600 border border-gray-500 rounded py-2 px-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="repeat" className="block text-text-secondary text-sm font-bold mb-2">
              Repeat
            </label>
            <select
              id="repeat"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as RepeatPattern)}
              className="w-full bg-gray-600 border border-gray-500 rounded py-2 px-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {repeatOptions.map(option => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>

          {repeat === RepeatPattern.CUSTOM && (
             <div className="mb-4">
                <label htmlFor="custom-interval" className="block text-text-secondary text-sm font-bold mb-2">
                Interval (hours)
                </label>
                <input
                id="custom-interval"
                type="number"
                min="1"
                value={customIntervalHours}
                onChange={(e) => setCustomIntervalHours(parseInt(e.target.value, 10))}
                className="w-full bg-gray-600 border border-gray-500 rounded py-2 px-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                />
            </div>
          )}

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-600 hover:bg-gray-700 text-text-primary font-bold py-2 px-4 rounded transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-primary hover:bg-primary-focus text-white font-bold py-2 px-4 rounded transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
