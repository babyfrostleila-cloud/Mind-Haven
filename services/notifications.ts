
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.warn("This browser does not support desktop notifications");
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
};

export const sendNotification = (title: string, body: string) => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/icon.png', // Placeholder
      silent: false
    });
  }
};

export const scheduleDailyCheckIn = () => {
  // In a real app, this would register a Service Worker.
  // For this demo, we'll simulate a notification after 5 seconds to demonstrate capability
  // if the user has just enabled it.
  setTimeout(() => {
    sendNotification("Tailored Mind Check-in", "How are you feeling right now? Take a moment to breathe.");
  }, 10000);
};