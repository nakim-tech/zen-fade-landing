import React from 'react';
import { GraduationCap, Plus, Trash2, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SemesterClass {
  id: string;
  name: string;
  dayOfWeek: string;
  time: string;
  location?: string;
}

interface SemesterClassesViewProps {
  classes: SemesterClass[];
  setClasses: (classes: SemesterClass[]) => void;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function SemesterClassesView({ classes, setClasses }: SemesterClassesViewProps) {
  const [newName, setNewName] = React.useState('');
  const [selectedDays, setSelectedDays] = React.useState<string[]>([]);
  const [newTime, setNewTime] = React.useState('');
  const [newLocation, setNewLocation] = React.useState('');

  const toggleDay = (day: string) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newTime || selectedDays.length === 0) return;

    const newEntries = selectedDays.map(day => ({
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      dayOfWeek: day,
      time: newTime,
      location: newLocation,
    }));

    setClasses([...classes, ...newEntries]);
    setNewName('');
    setNewTime('');
    setNewLocation('');
    setSelectedDays([]);
  };

  const removeClass = (id: string) => {
    setClasses(classes.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <GraduationCap className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Semester Classes</h2>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
        Plan your whole semester here. Add your weekly classes, and they'll automatically appear in your daily schedule.
      </p>

      <Card className="p-5 bg-card border-muted rounded-2xl shadow-sm">
        <form onSubmit={handleAddClass} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Class Name</label>
            <Input 
              placeholder="e.g. Advanced Mathematics" 
              value={newName} 
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-xl border-muted"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Select Days</label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map(day => (
                  <Button
                    key={day}
                    type="button"
                    variant={selectedDays.includes(day) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleDay(day)}
                    className={cn(
                      "rounded-full h-9 px-3 text-[10px] font-bold",
                      selectedDays.includes(day) ? "bg-primary text-white" : "border-muted text-muted-foreground"
                    )}
                  >
                    {day.substring(0, 3)}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Time</label>
              <Input 
                type="time" 
                value={newTime} 
                onChange={(e) => setNewTime(e.target.value)}
                className="rounded-xl border-muted"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Location (Optional)</label>
            <Input 
              placeholder="e.g. Room 302 or Zoom" 
              value={newLocation} 
              onChange={(e) => setNewLocation(e.target.value)}
              className="rounded-xl border-muted"
            />
          </div>

          <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold flex gap-2 mt-2">
            <Plus className="h-5 w-5" />
            Add to Semester
          </Button>
        </form>
      </Card>

      <div className="space-y-4 pt-4">
        {DAYS.map(day => {
          const dayClasses = classes.filter(c => c.dayOfWeek === day);
          if (dayClasses.length === 0) return null;

          return (
            <div key={day} className="space-y-3">
              <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1">{day}</h3>
              <div className="space-y-2">
                {dayClasses.map((cls) => (
                  <motion.div
                    key={cls.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className="p-4 bg-card border-muted group relative overflow-hidden rounded-2xl shadow-sm">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <h4 className="font-bold text-gray-800 text-sm">{cls.name}</h4>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-muted-foreground font-bold flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {cls.time}
                            </span>
                            {cls.location && (
                              <span className="text-[10px] text-muted-foreground font-bold flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {cls.location}
                              </span>
                            )}
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeClass(cls.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}

        {classes.length === 0 && (
          <div className="text-center py-12 border-2 border-dashed border-muted rounded-3xl opacity-50">
            <p className="text-sm">No classes added yet. Start building your semester schedule!</p>
          </div>
        )}
      </div>
    </div>
  );
}
