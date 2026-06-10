import React, { useState } from 'react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, startOfMonth, endOfMonth } from 'date-fns';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

interface ScheduledItem {
  id: string;
  title: string;
  type: string;
  time: string;
  date: string;
  location?: string;
  occurrence?: string;
  completed: boolean;
}

interface CalendarViewProps {
  items: ScheduledItem[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

export function CalendarView({ items, selectedDate, onDateSelect }: CalendarViewProps) {
  const [view, setView] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const renderDaily = () => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const dayItems = items.filter(i => i.date === dateStr);

    return (
      <div className="space-y-4">
        <div className="bg-card p-6 rounded-2xl border border-muted shadow-sm text-center">
          <p className="text-primary font-bold uppercase text-xs tracking-[0.2em]">{format(selectedDate, 'eeee')}</p>
          <h3 className="text-4xl font-black text-foreground mt-1">{format(selectedDate, 'dd')}</h3>
          <p className="text-muted-foreground font-medium mt-1">{format(selectedDate, 'MMMM yyyy')}</p>
        </div>
        
        <div className="space-y-3">
          {dayItems.length === 0 ? (
            <p className="text-center py-10 text-muted-foreground font-medium">No activities for this day.</p>
          ) : (
            dayItems.map(item => (
              <Card key={item.id} className="p-4 border-muted flex justify-between items-center rounded-xl">
                <div>
                  <h4 className="font-bold text-gray-800">{item.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-[10px] text-primary border-primary/20">{item.type}</Badge>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-bold">
                      <Clock className="h-3 w-3" /> {item.time}
                    </span>
                  </div>
                </div>
                {item.location && <span className="text-[10px] text-gray-400 font-bold uppercase truncate max-w-[100px]">{item.location}</span>}
              </Card>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderWeekly = () => {
    const start = startOfWeek(selectedDate);
    const end = endOfWeek(selectedDate);
    const days = eachDayOfInterval({ start, end });

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-7 gap-2">
          {days.map(day => {
            const isSelected = isSameDay(day, selectedDate);
            const hasItems = items.some(i => i.date === format(day, 'yyyy-MM-dd'));
            return (
              <button
                key={day.toString()}
                onClick={() => onDateSelect(day)}
                className={`flex flex-col items-center py-3 rounded-xl transition-all ${isSelected ? 'bg-primary text-white shadow-lg scale-105' : 'bg-card text-muted-foreground border border-muted'}`}
              >
                <span className={`text-[10px] font-bold uppercase tracking-tighter ${isSelected ? 'text-white' : 'text-muted-foreground'}`}>{format(day, 'EEE')}</span>
                <span className="text-sm font-black mt-1">{format(day, 'dd')}</span>
                {hasItems && <div className={`h-1 w-1 rounded-full mt-1 ${isSelected ? 'bg-card' : 'bg-primary'}`} />}
              </button>
            );
          })}
        </div>
        
        <div className="space-y-3 mt-6">
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">Upcoming in the week</h4>
          {items.filter(i => {
            const d = new Date(i.date);
            return d >= start && d <= end;
          }).sort((a,b) => a.date.localeCompare(b.date)).map(item => (
            <div key={item.id} className="flex gap-4 items-center bg-card p-3 rounded-xl border border-muted">
              <div className="bg-secondary/30 text-secondary-foreground font-black text-xs h-10 w-10 rounded-lg flex flex-col items-center justify-center shrink-0">
                <span>{format(new Date(item.date), 'dd')}</span>
                <span className="text-[8px] uppercase">{format(new Date(item.date), 'MMM')}</span>
              </div>
              <div>
                <h4 className="font-bold text-foreground text-sm">{item.title}</h4>
                <div className="flex gap-2 items-center">
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{item.time} • {item.type}</p>
                  {item.location && (
                    <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-0.5">
                       • {item.location}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMonthly = () => {
    const start = startOfMonth(selectedDate);
    const end = endOfMonth(selectedDate);
    // Simplified monthly view: just a list of items in the month
    const monthItems = items.filter(i => {
        const d = new Date(i.date);
        return d >= start && d <= end;
    }).sort((a,b) => a.date.localeCompare(b.date));

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 px-1">{format(selectedDate, 'MMMM yyyy')}</h3>
            <div className="space-y-3">
                {monthItems.length === 0 ? (
                    <p className="text-center py-10 text-gray-400 font-medium">No activities this month.</p>
                ) : (
                    monthItems.map(item => (
                        <div key={item.id} className="flex gap-4 items-center bg-card p-3 rounded-xl border border-gray-50">
                            <div className="bg-emerald-50 text-emerald-600 font-black text-xs h-10 w-10 rounded-lg flex flex-col items-center justify-center shrink-0">
                                <span>{format(new Date(item.date), 'dd')}</span>
                                <span className="text-[8px] uppercase">{format(new Date(item.date), 'MMM')}</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 text-sm">{item.title}</h4>
                                <div className="flex gap-2 items-center">
                                  <p className="text-[10px] text-gray-400 font-bold uppercase">{item.time} • {item.type}</p>
                                  {item.location && (
                                    <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-0.5">
                                      • {item.location}
                                    </span>
                                  )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Calendar</h2>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-full">
          {(['daily', 'weekly', 'monthly'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${view === v ? 'bg-card text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === 'daily' && renderDaily()}
      {view === 'weekly' && renderWeekly()}
      {view === 'monthly' && renderMonthly()}
    </div>
  );
}
