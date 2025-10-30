import type { Task } from '../types';

/**
 * 请求通知权限
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

/**
 * 发送通知
 */
export function sendNotification(title: string, options?: NotificationOptions): void {
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      icon: '/icon.png',
      badge: '/badge.png',
      ...options
    });

    // 点击通知时聚焦窗口
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }
}

/**
 * 为任务设置提醒
 */
export function scheduleTaskReminder(task: Task): void {
  if (!task.reminderTime) {
    return;
  }

  const reminderDate = new Date(task.reminderTime);
  const now = new Date();
  const delay = reminderDate.getTime() - now.getTime();

  if (delay <= 0) {
    // 已过期，不设置提醒
    return;
  }

  setTimeout(() => {
    sendNotification(`任务提醒: ${task.title}`, {
      body: task.description || '您有一个待办任务需要处理',
      tag: task.id,
      requireInteraction: true
    } as NotificationOptions);
  }, delay);
}

/**
 * 批量设置任务提醒
 */
export function scheduleAllReminders(tasks: Task[]): void {
  tasks.forEach(task => {
    if (task.reminderTime) {
      scheduleTaskReminder(task);
    }
  });
}

/**
 * 检查并发送临近的提醒
 */
export function checkUpcomingReminders(tasks: Task[], minutesBefore: number = 15): void {
  const now = new Date();
  const upcomingThreshold = new Date(now.getTime() + minutesBefore * 60 * 1000);

  tasks.forEach(task => {
    if (task.reminderTime) {
      const reminderDate = new Date(task.reminderTime);
      if (reminderDate > now && reminderDate <= upcomingThreshold) {
        sendNotification(`即将到来: ${task.title}`, {
          body: `任务将在 ${minutesBefore} 分钟后提醒`,
          tag: `upcoming-${task.id}`
        });
      }
    }
  });
}

/**
 * 启动提醒监控
 */
export function startReminderMonitoring(tasks: Task[]): () => void {
  // 每分钟检查一次
  const intervalId = setInterval(() => {
    checkUpcomingReminders(tasks, 15);
  }, 60000);

  // 立即检查一次
  checkUpcomingReminders(tasks, 15);

  // 返回清理函数
  return () => clearInterval(intervalId);
}
