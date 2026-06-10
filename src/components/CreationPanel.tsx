import React, { useState } from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Bell, Calendar as CalendarIcon, Clock, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ItemType = 'Task' | 'Class' | 'Schedule' | 'Event';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const REMINDER_OPTIONS = ['0', '5', '15', '30', '60', '120', '300', '1440']; // 0, 5m, 15m, 30m, 1h, 2h, 5h, 1d

interface CreationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: any) => void;
  selectedDate: Date;
}

export function CreationPanel({ isOpen, onClose, onAdd, selectedDate }: CreationPanelProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ItemType>('Task');
  const [time, setTime] = useState(format(new Date(), 'HH:mm'));
  const [date, setDate] = useState<Date>(selectedDate);
  const [location, setLocation] = useState('');
  const [occurrence, setOccurrence] = useState('');
  const [reminderBefore, setReminderBefore] = useState('15');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  const toggleDay = (day: string) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const reminderLabel = (mins: string) => {
    if (mins === '0') return 'At time';
    const m = parseInt(mins);
    if (m < 60) return `${m}m`;
    if (m < 1440) return `${m/60}h`;
    return `${m/1440}d`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-md bg-card border-t border-muted rounded-t-[40px] p-8 z-10 shadow-2xl overflow-y-auto max-h-[90vh]"
      >
        <div className="flex justify-end -mt-4 -mr-4 mb-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="rounded-full h-10 w-10 hover:bg-muted/20 text-muted-foreground"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>
        <div className="w-16 h-1.5 bg-muted rounded-full mx-auto mb-8" />
        <h2 className="text-2xl font-black text-foreground mb-8 tracking-tight uppercase italic">Create Activity</h2>
        
        <div className="space-y-6">
          <div className="space-y-3">
            <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1">Title</Label>
            <Input 
              placeholder={type === 'Class' ? "Class Name (e.g. Physics)" : "What's the activity?"}
              className="bg-muted/10 border-muted text-foreground rounded-2xl h-14 px-5 focus:border-primary text-lg font-medium"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1">Category</Label>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {['Task', 'Class', 'Schedule', 'Event'].map((t) => (
                <Button 
                  key={t}
                  type="button"
                  variant={type === t ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setType(t as ItemType)}
                  className={`rounded-full px-6 py-5 transition-all h-auto shrink-0 ${type === t ? 'bg-primary text-white font-bold border-primary shadow-lg shadow-emerald-100' : 'border-muted text-muted-foreground bg-card hover:bg-muted/20'}`}
                >
                  {t}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1">{type === 'Class' ? 'Start Date' : 'Date'}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal bg-muted/10 border-muted rounded-2xl h-14 px-5 focus:border-primary",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => d && setDate(d)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-3">
              <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1">Time</Label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="time"
                  className="bg-muted/10 border-muted text-foreground rounded-2xl h-14 pl-12 focus:border-primary"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                />
              </div>
            </div>
          </div>

          {type === 'Class' && (
            <div className="space-y-3">
              <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1">Select Days (Semester Schedule)</Label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map(day => (
                  <Button
                    key={day}
                    type="button"
                    variant={selectedDays.includes(day) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleDay(day)}
                    className={cn(
                      "rounded-full h-10 px-4 text-[10px] font-bold",
                      selectedDays.includes(day) ? "bg-blue-600 text-white" : "border-muted text-muted-foreground"
                    )}
                  >
                    {day.substring(0, 3)}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1 flex items-center gap-2">
              <Bell className="h-3 w-3" /> Set Reminder (Minutes Before)
            </Label>
            <Select value={reminderBefore} onValueChange={setReminderBefore}>
              <SelectTrigger className="bg-muted/10 border-muted text-foreground rounded-2xl h-14 px-5 focus:border-primary">
                <SelectValue placeholder="Select reminder time" />
              </SelectTrigger>
              <SelectContent>
                {REMINDER_OPTIONS.map((mins) => (
                  <SelectItem key={mins} value={mins}>
                    {reminderLabel(mins)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1">Location</Label>
            <Input 
              placeholder="Where?" 
              className="bg-muted/10 border-muted text-foreground rounded-2xl h-14 px-5 focus:border-primary"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest ml-1">Event of Occurrence</Label>
            <Input 
              placeholder="e.g. Weekly, One-time" 
              className="bg-muted/10 border-muted text-foreground rounded-2xl h-14 px-5 focus:border-primary"
              value={occurrence}
              onChange={e => setOccurrence(e.target.value)}
            />
          </div>

          <Button 
            className="w-full bg-primary text-white font-black py-8 text-xl rounded-2xl shadow-xl shadow-emerald-100 active:scale-95 transition-all mt-4 uppercase italic tracking-tight"
            onClick={() => {
              if (!title) return toast.error(type === 'Class' ? 'Please enter a class name' : 'Please enter a title');
              if (type === 'Class' && selectedDays.length === 0) return toast.error('Please select at least one day');
              
              onAdd({
                title,
                type,
                time,
                date: format(date, 'yyyy-MM-dd'),
                location,
                occurrence,
                reminderBefore: parseInt(reminderBefore),
                daysOfWeek: type === 'Class' ? selectedDays : undefined
              });
              setTitle('');
              setSelectedDays([]);
              toast.success(type === 'Class' ? 'Semester schedule updated!' : 'Activity added!');
              onClose();
            }}
          >
            Add Now
          </Button>
          
          <div className="pb-12" />
        </div>
      </motion.div>
    </div>
  );
}
