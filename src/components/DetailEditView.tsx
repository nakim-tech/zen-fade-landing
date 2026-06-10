import React, { useState } from 'react';
import { X, Save, Trash2, Clock, MapPin, Tag, Calendar as CalendarIcon, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface DetailEditViewProps {
  item?: any;
  type: 'activity' | 'class';
  onSave: (updatedItem: any) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const REMINDER_OPTIONS = ['0', '5', '15', '30', '60', '120', '300', '1440'];

export function DetailEditView({ item, type, onSave, onDelete, onClose }: DetailEditViewProps) {
  const [formData, setFormData] = useState({ ...item });

  const handleSave = () => {
    onSave(formData);
    toast.success('Changes saved successfully!');
    onClose();
  };

  const handleDelete = () => {
    onDelete(item.id);
    toast.error('Item deleted');
    onClose();
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black tracking-tight text-foreground uppercase italic">
          Edit {type === 'activity' ? 'Activity' : 'Class'}
        </h2>
        <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full h-10 w-10 bg-muted/20">
          <X className="h-5 w-5" />
        </Button>
      </div>

      <Card className="p-6 space-y-6 border-muted shadow-sm rounded-3xl bg-card">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">
              Title / Name
            </Label>
            <Input 
              value={type === 'activity' ? formData.title : formData.name}
              onChange={(e) => setFormData({ ...formData, [type === 'activity' ? 'title' : 'name']: e.target.value })}
              className="h-12 bg-muted/10 border-muted rounded-2xl font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">
                Time
              </Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="h-12 bg-muted/10 border-muted rounded-2xl pl-10"
                />
              </div>
            </div>
            {type === 'activity' && (
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">
                  Date
                </Label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="h-12 bg-muted/10 border-muted rounded-2xl pl-10"
                  />
                </div>
              </div>
            )}
            {type === 'class' && (
               <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">
                  Day
                </Label>
                <select
                  value={formData.dayOfWeek}
                  onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
                  className="w-full h-12 bg-muted/10 border-muted rounded-2xl px-4 text-sm font-medium appearance-none"
                >
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {type === 'activity' && (
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-2">
                <Bell className="h-3 w-3" /> Reminder (Mins Before)
              </Label>
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {REMINDER_OPTIONS.map((mins) => (
                  <Button 
                    key={mins}
                    type="button"
                    variant={String(formData.reminderBefore || '0') === mins ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFormData({ ...formData, reminderBefore: parseInt(mins) })}
                    className={`rounded-full px-4 py-2 transition-all h-auto shrink-0 ${String(formData.reminderBefore || '0') === mins ? 'bg-secondary text-secondary-foreground font-bold border-secondary' : 'border-muted text-muted-foreground bg-card text-[10px]'}`}
                  >
                    {mins === '0' ? 'At time' : 
                     parseInt(mins) < 60 ? `${mins}m` : 
                     parseInt(mins) < 1440 ? `${parseInt(mins)/60}h` : 
                     `${parseInt(mins)/1440}d`}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">
              Location
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Where?"
                className="h-12 bg-muted/10 border-muted rounded-2xl pl-10"
              />
            </div>
          </div>

          {type === 'activity' && (
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">
                Type
              </Label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="h-12 bg-muted/10 border-muted rounded-2xl pl-10 font-bold"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-6 border-t border-muted/30">
          <Button 
            className="flex-1 h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/10 hover:opacity-90 active:scale-[0.98] transition-all"
            onClick={handleSave}
          >
            <Save className="h-5 w-5 mr-2" />
            Save Changes
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            className="h-14 w-14 rounded-2xl border-muted text-destructive hover:bg-destructive/5 active:scale-[0.98] transition-all"
            onClick={handleDelete}
          >
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
