
import React, { useState, useEffect, useCallback } from 'react';
import { Reminder } from './types';
import { RepeatPattern } from './types';
import { useReminders } from './hooks/useReminders';
import * as NotificationService from './services/notificationService';
import { ReminderList } from './components/ReminderList';
import { ReminderFormModal } from './components/ReminderFormModal';
import { BellIcon, PlusIcon } from './components/Icons';

function App() {
  const { reminders, addReminder, updateReminder, deleteReminder, toggleReminder } = useReminders();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reminderToEdit, setReminderToEdit] = useState<Reminder | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (NotificationService.isNotificationSupported()) {
      setPermission(NotificationService.getNotificationPermission());
    }
  }, []);

  const handleRequestPermission = () => {
    NotificationService.requestNotificationPermission().then(setPermission);
  };
  
  const handleEdit = (reminder: Reminder) => {
    setReminderToEdit(reminder);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setReminderToEdit(null);
    setIsModalOpen(true);
  };

  const handleSaveReminder = (reminderData: Omit<Reminder, 'id' | 'createdAt' | 'isActive'> | Reminder) => {
    if ('id' in reminderData) {
      updateReminder(reminderData as Reminder);
    } else {
      addReminder(reminderData);
    }
  };

  const checkReminders = useCallback(() => {
    const now = new Date();
    const currentTime = now.getTime();
    const currentDay = now.getDay(); // Sunday - 0, Monday - 1, etc.
    const isWeekday = currentDay >= 1 && currentDay <= 5;

    reminders.forEach(reminder => {
      if (!reminder.isActive) return;

      const [hours, minutes] = reminder.time.split(':').map(Number);
      
      let shouldNotify = false;
      const lastTriggered = reminder.lastTriggeredAt || reminder.createdAt;

      switch (reminder.repeat) {
        case RepeatPattern.ONCE:
          const triggerTimeOnce = new Date(reminder.createdAt);
          triggerTimeOnce.setHours(hours, minutes, 0, 0);
          if (currentTime >= triggerTimeOnce.getTime() && !reminder.lastTriggeredAt) {
            shouldNotify = true;
          }
          break;
        
        case RepeatPattern.DAILY:
          const triggerTimeDaily = new Date();
          triggerTimeDaily.setHours(hours, minutes, 0, 0);
          if (currentTime >= triggerTimeDaily.getTime() && lastTriggered < triggerTimeDaily.getTime()) {
            shouldNotify = true;
          }
          break;

        case RepeatPattern.WEEKDAYS:
           const triggerTimeWeekdays = new Date();
           triggerTimeWeekdays.setHours(hours, minutes, 0, 0);
          if (isWeekday && currentTime >= triggerTimeWeekdays.getTime() && lastTriggered < triggerTimeWeekdays.getTime()) {
            shouldNotify = true;
          }
          break;

        case RepeatPattern.HOURLY:
          if (currentTime - lastTriggered >= 60 * 60 * 1000) {
            shouldNotify = true;
          }
          break;

        case RepeatPattern.CUSTOM:
          const interval = (reminder.customIntervalHours || 1) * 60 * 60 * 1000;
          if (currentTime - lastTriggered >= interval) {
            shouldNotify = true;
          }
          break;
      }

      if (shouldNotify) {
        NotificationService.sendNotification(reminder.title, { body: 'Time for your routine!' });
        updateReminder({ ...reminder, lastTriggeredAt: currentTime });
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reminders, updateReminder]);

  useEffect(() => {
    const intervalId = setInterval(checkReminders, 10000); // Check every 10 seconds
    return () => clearInterval(intervalId);
  }, [checkReminders]);

  return (
    <div className="min-h-screen text-text-primary font-sans">
      <div className="container mx-auto max-w-2xl p-4">
        
        <header className="flex justify-between items-center py-4 mb-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <BellIcon className="w-8 h-8 text-primary"/>
            <h1 className="text-3xl font-bold">Routine Reminders</h1>
          </div>
          <button onClick={handleAddNew} className="bg-primary hover:bg-primary-focus text-white p-3 rounded-full shadow-lg transition-transform transform hover:scale-110">
            <PlusIcon className="w-6 h-6"/>
          </button>
        </header>

        <main>
          {permission !== 'granted' && (
             <div className="bg-yellow-800 border border-yellow-600 text-yellow-100 px-4 py-3 rounded-lg relative mb-6" role="alert">
                <strong className="font-bold">Notifications Disabled! </strong>
                <span className="block sm:inline">Please enable notifications to receive reminders.</span>
                <button onClick={handleRequestPermission} className="ml-4 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-1 px-3 rounded">
                    Enable
                </button>
            </div>
          )}

          <ReminderList 
            reminders={reminders} 
            onToggle={toggleReminder} 
            onEdit={handleEdit} 
            onDelete={deleteReminder} 
          />
        </main>
        
        <ReminderFormModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSaveReminder}
            reminderToEdit={reminderToEdit}
        />
      </div>
    </div>
  );
}

export default App;
