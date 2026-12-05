import { Notification } from 'electron';

export function showGentleNotification(title: string, body: string): void {
  if (!Notification.isSupported()) return;

  const notification = new Notification({
    title,
    body,
    silent: true,
    urgency: 'low',
    timeoutType: 'default',
  });

  notification.show();
}
