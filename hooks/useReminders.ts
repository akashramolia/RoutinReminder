
import { useState, useEffect, useCallback } from 'react';
import { Reminder } from '../types';

const STORAGE_KEY = 'smart-reminders';

export const useReminders = () => {
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    try {
      const storedReminders = window.localStorage.getItem(STORAGE_KEY);
      return storedReminders ? JSON.parse(storedReminders) : [];
    } catch (error) {
      console.error('Error reading from localStorage', error);
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
    } catch (error) {
      console.error('Error writing to localStorage', error);
    }
  }, [reminders]);

  const addReminder = useCallback((reminder: Omit<Reminder, 'id' | 'createdAt' | 'isActive'>) => {
    const newReminder: Reminder = {
      ...reminder,
      id: new Date().getTime().toString(),
      createdAt: Date.now(),
      isActive: true,
    };
    setReminders(prev => [...prev, newReminder]);
  }, []);

  const updateReminder = useCallback((updatedReminder: Reminder) => {
    setReminders(prev => prev.map(r => r.id === updatedReminder.id ? updatedReminder : r));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setReminders(prev =>
      prev.map(r => (r.id === id ? { ...r, isActive: !r.isActive } : r))
    );
  }, []);

  return { reminders, addReminder, updateReminder, deleteReminder, toggleReminder };
};
