import React from 'react';
import { CheckCircle2, Calendar as CalendarIcon, Clock, Bell, Calculator, Timer, Target, GraduationCap, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';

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

interface SemesterClass {
  id: string;
  name: string;
  dayOfWeek: string;
  time: string;
  location?: string;
}

interface MenuViewProps {
  setView: (v: any) => void;
  items?: ScheduledItem[];
  semesterClasses?: SemesterClass[];
}

export function MenuView({ setView, items = [], semesterClasses = [] }: MenuViewProps) {
  const tools = [
    { id: 'tasks', title: 'Tasks', icon: <CheckCircle2 />, color: 'text-blue-500', bg: 'bg-blue-50', type: 'Task' },
    { id: 'classes', title: 'Classes', icon: <CalendarIcon />, color: 'text-emerald-500', bg: 'bg-emerald-50', type: 'Class' },
    { id: 'schedules', title: 'Schedules', icon: <Clock />, color: 'text-purple-500', bg: 'bg-purple-50', type: 'Schedule' },
    { id: 'events', title: 'Events', icon: <Bell />, color: 'text-orange-500', bg: 'bg-orange-50', type: 'Event' },
    { id: 'grade-calc', title: 'Grade Forecaster', icon: <Calculator />, color: 'text-primary', bg: 'bg-emerald-50', action: () => setView('grade-calc') },
    { id: 'pomodoro', title: 'Pomodoro Timer', icon: <Timer />, color: 'text-rose-500', bg: 'bg-rose-50', action: () => setView('pomodoro') },
    { id: 'semester-goals', title: 'Semester Goals', icon: <Target />, color: 'text-primary', bg: 'bg-emerald-50', action: () => setView('semester-goals') },
    { id: 'semester-classes', title: 'Semester Classes', icon: <GraduationCap />, color: 'text-blue-500', bg: 'bg-blue-50', action: () => setView('semester-classes') },
  ];

  const getItemsForType = (type?: string) => {
    if (!type) return [];
    
    // Get unique items from both sources
    const matchingItems = items.filter(item => item.type === type).map(i => ({ id: i.id, title: i.title }));
    
    if (type === 'Class') {
      const mappedClasses = semesterClasses.map(c => ({
        id: c.id,
        title: c.name
      }));
      
      // Deduplicate by title to avoid showing the same class multiple times if it's in both
      const combined = [...matchingItems, ...mappedClasses];
      const seen = new Set();
      return combined.filter(item => {
        if (seen.has(item.title)) return false;
        seen.add(item.title);
        return true;
      });
    }
    
    return matchingItems;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground tracking-tight">Menu</h2>
      <div className="grid grid-cols-2 gap-4">
        {tools.map((tool) => {
          const toolItems = getItemsForType(tool.type);
          return (
            <Card 
              key={tool.title} 
              className="p-5 flex flex-col bg-card border-muted hover:border-primary active:scale-95 cursor-pointer transition-all shadow-sm rounded-2xl min-h-[160px]"
              onClick={tool.action || (() => setView('home'))}
            >
              <div className={`h-12 w-12 rounded-xl ${tool.bg} flex items-center justify-center mb-3 ${tool.color}`}>
                {React.isValidElement(tool.icon) ? React.cloneElement(tool.icon as React.ReactElement<any>, { className: "h-6 w-6" }) : tool.icon}
              </div>
              <span className="font-bold text-gray-800 text-sm">{tool.title}</span>
              
              {tool.type && (
                <div className="mt-3 space-y-1">
                  {toolItems.length > 0 ? (
                    toolItems.slice(0, 2).map(item => (
                      <div key={item.id} className="text-[10px] text-muted-foreground line-clamp-1 font-medium">
                        • {item.title}
                      </div>
                    ))
                  ) : (
                    <span className="text-[10px] text-muted-foreground/50">No items</span>
                  )}
                  {toolItems.length > 2 && (
                    <div className="text-[9px] text-primary font-bold">
                      +{toolItems.length - 2} more
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="mt-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
            <GraduationCap className="h-4 w-4" /> Semester Classes
          </h3>
          <span className="text-[10px] font-bold text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">
            {semesterClasses.length} Total
          </span>
        </div>
        
        {semesterClasses.length > 0 ? (
          <div className="space-y-3">
            {semesterClasses.map((cls) => (
              <Card 
                key={cls.id} 
                className="p-4 border-muted hover:border-primary/30 transition-all cursor-pointer bg-card/50 backdrop-blur-sm"
                onClick={() => setView('semester-classes')}
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-bold text-gray-800">{cls.name}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-blue-600 font-bold uppercase">{cls.dayOfWeek}</span>
                      <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1"><Clock className="h-3 w-3" /> {cls.time}</span>
                      {cls.location && <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1"><MapPin className="h-3 w-3" /> {cls.location}</span>}
                    </div>
                  </div>
                  <GraduationCap className="h-5 w-5 text-blue-100" />
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center bg-muted/20 rounded-2xl border border-dashed border-muted">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">No semester classes scheduled</p>
          </div>
        )}
      </div>
    </div>
  );
}
