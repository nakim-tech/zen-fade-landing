import React, { useState, useEffect, useRef } from 'react';
import { format, differenceInMinutes, isBefore, subMinutes } from 'date-fns';
import { toast } from 'sonner';

interface ScheduledItem {
  id: string;
  title: string;
  type: string;
  time: string;
  date: string;
  completed: boolean;
  reminderBefore?: number;
}

interface SemesterClass {
  id: string;
  name: string;
  dayOfWeek: string;
  time: string;
}

interface StudentOSReminderManagerProps {
  items: ScheduledItem[];
  semesterClasses: SemesterClass[];
  settings: {
    reminderTime: '15min' | '1hour' | '2hours';
  };
}

export const StudentOSReminderManager: React.FC<StudentOSReminderManagerProps> = ({
  items,
  semesterClasses,
  settings
}) => {
  const [now, setNow] = useState(new Date());
  const notifiedItems = useRef<Set<string>>(new Set());
  const pendingNotifications = useRef<Array<{ title: string; body: string; id: string; isMissed: boolean }>>([]);

  const playNotificationSound = () => {
    try {
      const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
      if (!AudioContextClass) return;
      
      const audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }

      const playBeep = (delay: number) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioContext.currentTime + delay);
        gainNode.gain.setValueAtTime(0, audioContext.currentTime + delay);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + delay + 0.1);
        gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + delay + 0.5);
        oscillator.start(audioContext.currentTime + delay);
        oscillator.stop(audioContext.currentTime + delay + 0.5);
      };
      playBeep(0);
      playBeep(0.3);
    } catch (error) {
      console.log('Audio playback blocked or failed:', error);
    }
  };

  const sendWebNotification = (title: string, body: string, isMissed = false) => {
    if (isMissed) {
      toast.error(title, { description: body, duration: 10000 });
    } else {
      toast(title, { description: body, duration: 8000 });
    }
    
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
      new Notification(title, { body, icon: '/favicon.ico' });
    }
  };

  const isUrgent = (itemDateStr: string, itemTimeStr: string, reminderBefore?: number) => {
    try {
      const [hours, minutes] = itemTimeStr.split(':').map(Number);
      const targetDate = new Date(itemDateStr);
      targetDate.setHours(hours, minutes, 0, 0);
      
      // Stop blinking at due time
      if (!isBefore(now, targetDate)) return false;

      let reminderMinutes = reminderBefore;
      if (reminderMinutes === undefined) {
        const settingsReminder = settings.reminderTime;
        if (settingsReminder === '15min') reminderMinutes = 15;
        else if (settingsReminder === '1hour') reminderMinutes = 60;
        else if (settingsReminder === '2hours') reminderMinutes = 120;
        else reminderMinutes = 15;
      }
      
      if (reminderMinutes === 0) return false;
      const reminderDate = subMinutes(targetDate, reminderMinutes);
      return isBefore(reminderDate, now);
    } catch (e) { return false; }
  };

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && pendingNotifications.current.length > 0) {
        pendingNotifications.current.forEach(payload => {
          if (!notifiedItems.current.has(payload.id)) {
            try {
              playNotificationSound();
              sendWebNotification(payload.title, payload.body, payload.isMissed);
              notifiedItems.current.add(payload.id);
            } catch (err) {
              console.log('Pending notification error:', err);
            }
          }
        });
        pendingNotifications.current = [];
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const dateStr = format(now, 'yyyy-MM-dd');
    const currentDay = format(now, 'eeee');
    const isVisible = document.visibilityState === 'visible';

    // Check items
    items.forEach(item => {
      // Pre-reminder (Blinking)
      const urgent = item.date === dateStr && !item.completed && isUrgent(item.date, item.time, item.reminderBefore);
      if (urgent && !notifiedItems.current.has(item.id)) {
        const title = 'Reminder: ' + item.title;
        const body = `Time: ${item.time}`;
        
        if (isVisible) {
          playNotificationSound();
          sendWebNotification(title, body, false);
          notifiedItems.current.add(item.id);
        } else if (!pendingNotifications.current.find(p => p.id === item.id)) {
          pendingNotifications.current.push({ title, body, id: item.id, isMissed: false });
        }
      }

      // Actual start time (Missed)
      const [h, m] = item.time.split(':').map(Number);
      const target = new Date(item.date); 
      target.setHours(h, m, 0, 0);
      
      const startingNow = item.date === dateStr && !item.completed && !isBefore(now, target) && differenceInMinutes(now, target) < 5;

      if (startingNow && !notifiedItems.current.has(item.id + '_actual')) {
        const title = 'Activity Missed';
        const body = item.title;
        
        if (isVisible) {
          playNotificationSound();
          sendWebNotification(title, body, true);
          notifiedItems.current.add(item.id + '_actual');
        } else if (!pendingNotifications.current.find(p => p.id === item.id + '_actual')) {
          pendingNotifications.current.push({ title, body, id: item.id + '_actual', isMissed: true });
        }
      }
    });

    // Check classes
    semesterClasses.forEach(cls => {
      // Pre-reminder
      const urgent = isUrgent(dateStr, cls.time);
      if (urgent && !notifiedItems.current.has(cls.id)) {
        const title = 'Class Reminder: ' + cls.name;
        const body = `Class starts at ${cls.time}`;
        
        if (isVisible) {
          playNotificationSound();
          sendWebNotification(title, body, false);
          notifiedItems.current.add(cls.id);
        } else if (!pendingNotifications.current.find(p => p.id === cls.id)) {
          pendingNotifications.current.push({ title, body, id: cls.id, isMissed: false });
        }
      }

      // Actual start time
      const [ch, cm] = cls.time.split(':').map(Number);
      const cTarget = new Date(dateStr); 
      cTarget.setHours(ch, cm, 0, 0);
      
      const cStartingNow = !isBefore(now, cTarget) && differenceInMinutes(now, cTarget) < 5;

      if (cStartingNow && !notifiedItems.current.has(cls.id + '_actual')) {
        const title = 'Class Missed';
        const body = cls.name;
        
        if (isVisible) {
          playNotificationSound();
          sendWebNotification(title, body, true);
          notifiedItems.current.add(cls.id + '_actual');
        } else if (!pendingNotifications.current.find(p => p.id === cls.id + '_actual')) {
          pendingNotifications.current.push({ title, body, id: cls.id + '_actual', isMissed: true });
        }
      }
    });

  }, [now, items, semesterClasses, settings]);

  return null;
};
