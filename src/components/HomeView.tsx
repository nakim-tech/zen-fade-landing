import React, { useState, useEffect, useRef } from 'react';
import { format, differenceInMinutes, isBefore, subMinutes } from 'date-fns';
import { Clock, CheckCircle2, MapPin, GraduationCap, Timer, ListTodo, AlertCircle, Bell, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ScheduledItem {
  id: string;
  title: string;
  type: string;
  time: string;
  date: string;
  location?: string;
  occurrence?: string;
  completed: boolean;
  reminderBefore?: number;
}

interface SemesterGoal {
  id: string;
  text: string;
}

interface SemesterClass {
  id: string;
  name: string;
  dayOfWeek: string;
  time: string;
  location?: string;
}

interface AppSettings {
  theme: 'default' | 'forest' | 'ocean';
  mode: 'light' | 'dark';
  reminderTime: '15min' | '1hour' | '2hours';
  classNotifications: boolean;
}

interface HomeViewProps {
  selectedDate: Date;
  items: ScheduledItem[];
  toggleComplete: (id: string) => void;
  searchQuery?: string;
  semesterClasses: SemesterClass[];
  onEditItem: (item: ScheduledItem) => void;
  onEditClass: (cls: SemesterClass) => void;
  goals: SemesterGoal[];
  setGoals: (goals: SemesterGoal[]) => void;
  onDeleteItem: (id: string) => void;
  onDeleteClass: (id: string) => void;
  settings: AppSettings;
}

export function HomeView({ 
  selectedDate, 
  items, 
  toggleComplete,
  searchQuery = '',
  semesterClasses, 
  onEditItem, 
  onEditClass,
  onDeleteItem,
  onDeleteClass,
  settings 
}: HomeViewProps) {
  const [now, setNow] = useState(new Date());
  const notifiedItems = useRef<Set<string>>(new Set());

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const currentDay = format(selectedDate, 'eeee');

  const isItemMissed = (itemDateStr: string, itemTimeStr: string, completed: boolean) => {
    if (completed) return false;
    const [hours, minutes] = itemTimeStr.split(':').map(Number);
    const targetDate = new Date(itemDateStr);
    targetDate.setHours(hours, minutes, 0, 0);
    return !isBefore(now, targetDate);
  };

  const getTimeLabel = (itemDateStr: string, itemTimeStr: string) => {
    try {
      const [hours, minutes] = itemTimeStr.split(':').map(Number);
      const targetDate = new Date(itemDateStr);
      targetDate.setHours(hours, minutes, 0, 0);
      const diffInMin = differenceInMinutes(targetDate, now);
      const isPast = isBefore(targetDate, now);
      const absDiff = Math.abs(diffInMin);
      
      if (absDiff < 1) return isPast ? 'Just now' : 'Starting now';
      if (absDiff < 60) return `${absDiff}m ${isPast ? 'ago' : 'left'}`;
      
      const diffInHours = Math.floor(absDiff / 60);
      if (diffInHours < 24) return `${diffInHours}h ${absDiff % 60}m ${isPast ? 'ago' : 'left'}`;
      
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ${isPast ? 'ago' : 'left'}`;
    } catch (e) { return null; }
  };

  const isUrgent = (itemDateStr: string, itemTimeStr: string, reminderBefore?: number) => {
    try {
      const [hours, minutes] = itemTimeStr.split(':').map(Number);
      const targetDate = new Date(itemDateStr);
      targetDate.setHours(hours, minutes, 0, 0);
      
      // If task is already missed, it's no longer "urgent/blinking", it's just missed.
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

  const dailyItemsAll = items
    .filter(i => i.date === dateStr)
    .filter(i => i.title.toLowerCase().includes(searchQuery.toLowerCase()) || i.type.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => a.time.localeCompare(b.time));

  const dailyItems = dailyItemsAll.filter(i => i.type.toLowerCase() !== 'class');
  const oneOffClasses = dailyItemsAll.filter(i => i.type.toLowerCase() === 'class');

  const todayClasses = semesterClasses.filter(c => c.dayOfWeek === currentDay);
  
  const allTodayClasses = [
    ...todayClasses.map(c => ({ ...c, type: 'Class', date: dateStr, completed: false })),
    ...oneOffClasses
  ].filter(c => ((c as any).name || (c as any).title || '').toLowerCase().includes(searchQuery.toLowerCase()));

  const pendingDaily = dailyItems.filter(i => !i.completed && !isItemMissed(i.date, i.time, i.completed));
  const missedDaily = dailyItems.filter(i => !i.completed && isItemMissed(i.date, i.time, i.completed));
  const completedDaily = dailyItems.filter(i => i.completed);

  const pendingClassesCount = allTodayClasses.filter(c => !isItemMissed(c.date || dateStr, c.time, c.completed || false)).length;

  const totalPending = pendingDaily.length;
  const totalMissed = missedDaily.length;
  const totalDone = completedDaily.length;

  return (
    <div 
      className="space-y-6"
      onClick={() => {
        const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          if (ctx.state === 'suspended') ctx.resume();
        }
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3 bg-primary/5 border-primary/10 shadow-sm rounded-2xl flex flex-col justify-between min-h-[80px]">
          <div className="flex items-center justify-between mb-2">
            <ListTodo className="h-4 w-4 text-primary" />
            <span className="text-[8px] font-bold text-primary uppercase tracking-wider">Pending</span>
          </div>
          <div>
            <span className="text-xl font-black text-primary leading-none">{totalPending}</span>
            <p className="text-[8px] text-primary/70 font-bold uppercase tracking-widest mt-1">To Do</p>
          </div>
        </Card>

        <Card className="p-3 bg-red-500/10 border-red-500/20 shadow-sm rounded-2xl flex flex-col justify-between min-h-[80px]">
          <div className="flex items-center justify-between mb-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <span className="text-[8px] font-bold text-red-600 uppercase tracking-wider">Missed</span>
          </div>
          <div>
            <span className="text-xl font-black text-red-600 leading-none">{totalMissed}</span>
            <p className="text-[8px] text-red-600/70 font-bold uppercase tracking-widest mt-1">Tasks</p>
          </div>
        </Card>

        <Card className="p-3 bg-emerald-500/10 border-emerald-500/20 shadow-sm rounded-2xl flex flex-col justify-between min-h-[80px]">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span className="text-[8px] font-bold text-emerald-600 uppercase tracking-wider">Complete Activity</span>
          </div>
          <div>
            <span className="text-xl font-black text-emerald-600 leading-none">{totalDone}</span>
            <p className="text-[8px] text-emerald-600/70 font-bold uppercase tracking-widest mt-1">Goal</p>
          </div>
        </Card>

        <Card className="p-3 bg-blue-600/10 border-blue-600/20 shadow-sm rounded-2xl flex flex-col justify-between min-h-[80px]">
          <div className="flex items-center justify-between mb-2">
            <GraduationCap className="h-4 w-4 text-blue-600" />
            <span className="text-[8px] font-bold text-blue-600 uppercase tracking-wider">Classes</span>
          </div>
          <div>
            <span className="text-xl font-black text-blue-600 leading-none">{pendingClassesCount}</span>
            <p className="text-[8px] text-blue-600/70 font-bold uppercase tracking-widest mt-1">Today</p>
          </div>
        </Card>
      </div>

      <div className="pb-2">
        <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
          {searchQuery ? `Search Results for "${searchQuery}"` : "Today's Activities"}
        </h2>
      </div>

      {(allTodayClasses.length === 0 && dailyItems.length === 0) ? (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-muted/30 rounded-3xl border border-dashed border-muted">
          <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Clock className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-sm font-bold text-muted-foreground tracking-widest uppercase">nothing scheduled</p>
        </div>
      ) : (
        <div className="space-y-8">
          {allTodayClasses.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] ml-2">Classes</h3>
              {allTodayClasses.sort((a: any, b: any) => a.time.localeCompare(b.time)).map((cls: any) => {
                const isMissed = isItemMissed(cls.date || dateStr, cls.time, cls.completed || false);
                const urgent = isUrgent(cls.date || dateStr, cls.time);
                
                return (
                  <Card 
                    key={cls.id} 
                    className={cn(
                      "p-5 border-blue-200/50 shadow-sm relative overflow-hidden rounded-2xl transition-all",
                      isMissed 
                        ? "opacity-60 bg-red-50/50 border-red-200" 
                        : cn("active:scale-[0.98] cursor-pointer transition-colors duration-500 will-change-transform", urgent ? "animate-pulse bg-red-600/90 border-red-600 shadow-lg shadow-red-200" : "bg-card")
                    )}
                    onClick={() => {
                      if (!isMissed) {
                        if (cls.dayOfWeek) onEditClass(cls);
                        else onEditItem(cls);
                      }
                    }}
                  >
                    <div className="flex gap-4 items-start">
                      <div className={cn(
                        "h-7 w-7 rounded-full flex items-center justify-center mt-1 shrink-0",
                        isMissed ? "bg-red-100" : "bg-blue-100"
                      )}>
                        <GraduationCap className={cn("h-4 w-4", isMissed ? "text-red-600" : (urgent ? "text-white" : "text-blue-600"))} />
                      </div>
                      <div className="flex-1">
                        <h3 className={cn("font-bold text-lg leading-tight", isMissed ? "text-red-800" : (urgent ? "text-white" : "text-gray-800"))}>{cls.name || cls.title}</h3>
                        <div className="flex items-center gap-4 mt-2">
                          <span className={cn("text-[10px] font-bold uppercase tracking-wider", isMissed ? "text-red-600" : (urgent ? "text-red-100" : "text-blue-600"))}>
                            {isMissed ? 'MISSED' : 'TODAY'}
                          </span>
                          <span className={cn("text-[10px] font-bold flex items-center gap-1 uppercase", urgent ? "text-red-100" : "text-muted-foreground")}>
                            <Clock className="h-3 w-3" /> {cls.time}
                          </span>
                        </div>
                        <p className={cn("text-[9px] font-black uppercase tracking-widest flex items-center gap-1 mt-1", isMissed ? "text-red-600/50" : (urgent ? "text-white" : "text-blue-600"))}>
                          <Timer className="h-2.5 w-2.5" /> {getTimeLabel(cls.date || dateStr, cls.time)}
                        </p>
                      </div>
                    </div>
                    {isMissed && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-4 right-4 h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50 z-10"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (cls.dayOfWeek) onDeleteClass(cls.id);
                          else onDeleteItem(cls.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          )}

          {pendingDaily.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-2">Pending</h3>
              {pendingDaily.map((item) => {
                const urgent = isUrgent(item.date, item.time, item.reminderBefore);
                return (
                  <Card 
                    key={item.id} 
                    className={cn(
                      "p-5 border-secondary/20 shadow-sm relative overflow-hidden rounded-2xl transition-all active:scale-[0.98] cursor-pointer transition-colors duration-500 will-change-transform",
                      urgent ? "animate-pulse bg-red-600/90 border-red-600 shadow-lg shadow-red-200" : "bg-card"
                    )}
                    onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) onEditItem(item); }}
                  >
                    <div className="flex gap-4 items-start">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className={cn("h-7 w-7 rounded-full border p-0 mt-1 shrink-0 hover:bg-primary/10 transition-colors", urgent ? "border-white/50" : "border-primary/30")} 
                        onClick={() => toggleComplete(item.id)}
                      >
                        <CheckCircle2 className={cn("h-4 w-4", urgent ? "text-white" : "text-primary/40")} />
                      </Button>
                      <div className="flex-1">
                        <h3 className={cn("font-bold text-lg leading-tight", urgent ? "text-white" : "text-gray-800")}>{item.title}</h3>
                        <div className="flex items-center gap-4 mt-2">
                          <span className={cn("text-[10px] font-bold uppercase tracking-wider", urgent ? "text-red-100" : "text-primary")}>{item.type}</span>
                          <span className={cn("text-[10px] font-bold flex items-center gap-1 uppercase", urgent ? "text-red-100" : "text-muted-foreground")}>
                            <Clock className="h-3 w-3" /> {item.time}
                          </span>
                        </div>
                        <p className={cn("text-[9px] font-black uppercase tracking-widest flex items-center gap-1 mt-1", urgent ? "text-white" : "text-blue-600")}>
                          <Timer className="h-2.5 w-2.5" /> {getTimeLabel(item.date, item.time)}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {missedDaily.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] ml-2">Missed</h3>
              {missedDaily.map((item) => (
                <Card 
                  key={item.id} 
                  className="p-5 border-red-200/50 shadow-sm relative overflow-hidden rounded-2xl transition-all opacity-50 bg-red-50/30"
                  onClick={() => toast.error('This activity is missed and cannot be edited')}
                >
                  <div className="flex gap-4 items-start">
                    <div className="h-7 w-7 rounded-full border border-red-200 flex items-center justify-center mt-1 shrink-0 bg-red-100/50">
                      <AlertCircle className="h-4 w-4 text-red-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-red-800 text-lg leading-tight">{item.title}</h3>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">MISSED</span>
                        <span className="text-[10px] text-red-600/70 font-bold flex items-center gap-1 uppercase">
                          <Clock className="h-3 w-3" /> {item.time}
                        </span>
                      </div>
                      <p className="text-[9px] text-red-600/50 font-black uppercase tracking-widest flex items-center gap-1 mt-1">
                        <AlertCircle className="h-2.5 w-2.5" /> {getTimeLabel(item.date, item.time)}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-4 right-4 h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50 z-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteItem(item.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </Card>
              ))}
            </div>
          )}

          {completedDaily.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2">Completed</h3>
              {completedDaily.map((item) => (
                <Card 
                  key={item.id} 
                  className="p-5 border-muted shadow-sm relative overflow-hidden rounded-2xl transition-all active:scale-[0.98] cursor-pointer opacity-60 bg-muted/10"
                  onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) onEditItem(item); }}
                >
                  <div className="flex gap-4 items-start">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-full border p-0 mt-1 shrink-0 bg-primary border-primary text-white flex items-center justify-center" 
                      onClick={() => toggleComplete(item.id)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </Button>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 text-lg leading-tight line-through text-gray-400">{item.title}</h3>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{item.type}</span>
                        <span className="text-[10px] text-muted-foreground font-bold flex items-center gap-1 uppercase">
                          <Clock className="h-3 w-3" /> {item.time}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
