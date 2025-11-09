
export const isNotificationSupported = (): boolean => {
  return 'Notification' in window;
};

export const getNotificationPermission = (): NotificationPermission => {
  return Notification.permission;
};

export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!isNotificationSupported()) {
    console.error('This browser does not support desktop notification');
    return 'denied';
  }
  return Notification.requestPermission();
};

export const sendNotification = (title: string, options?: NotificationOptions): void => {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return;
  }
  new Notification(title, { ...options, icon: '/favicon.ico' });
};
