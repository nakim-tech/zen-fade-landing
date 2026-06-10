import React, { useState } from 'react';
import { ArrowLeft, Clock, MapPin, Tag, Calendar, Repeat, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface EditItemViewProps {
  item: any;
  onSave: (updatedItem: any) => void;
  onCancel: () => void;
  type: 'scheduled' | 'semester-class';
}

export function EditItemView({ item, onSave, onCancel, type }: EditItemViewProps) {
  const [formData, setFormData] = useState({ ...item });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-4">
        <Button variant="ghost" size="icon" onClick={onCancel} className="rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-2xl font-bold text-foreground tracking-tight">
          Edit {type === 'semester-class' ? 'Class' : 'Activity'}
        </h2>
      </div>

      <Card className="p-6 bg-card border-muted rounded-3xl shadow-sm">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Tag className="h-3 w-3" /> {type === 'semester-class' ? 'Class Name' : 'Title'}
              </Label>
              <Input 
                value={formData.title || formData.name || ''} 
                onChange={e => setFormData({ ...formData, [type === 'semester-class' ? 'name' : 'title']: e.target.value })}
                className="rounded-xl border-muted bg-background/50 h-12"
                placeholder="Enter name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Clock className="h-3 w-3" /> Time
                </Label>
                <Input 
                  type="time"
                  value={formData.time || ''} 
                  onChange={e => setFormData({ ...formData, time: e.target.value })}
                  className="rounded-xl border-muted bg-background/50 h-12"
                />
              </div>
              
              {type === 'scheduled' && (
                <div className="grid gap-2">
                  <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <Calendar className="h-3 w-3" /> Date
                  </Label>
                  <Input 
                    type="date"
                    value={formData.date || ''} 
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="rounded-xl border-muted bg-background/50 h-12"
                  />
                </div>
              )}
              
              {type === 'semester-class' && (
                <div className="grid gap-2">
                  <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <Calendar className="h-3 w-3" /> Day
                  </Label>
                  <select 
                    value={formData.dayOfWeek || ''} 
                    onChange={e => setFormData({ ...formData, dayOfWeek: e.target.value })}
                    className="rounded-xl border-muted bg-background/50 h-12 px-3 text-sm outline-none border focus:ring-2 focus:ring-primary/20"
                  >
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid gap-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <MapPin className="h-3 w-3" /> Location
              </Label>
              <Input 
                value={formData.location || ''} 
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                className="rounded-xl border-muted bg-background/50 h-12"
                placeholder="e.g. Room 101 or Zoom"
              />
            </div>

            {type === 'scheduled' && (
              <>
                <div className="grid gap-2">
                  <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <Tag className="h-3 w-3" /> Type
                  </Label>
                  <Input 
                    value={formData.type || ''} 
                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                    className="rounded-xl border-muted bg-background/50 h-12"
                    placeholder="e.g. Study, Class, Workout"
                  />
                </div>

                <div className="grid gap-2">
                  <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <Repeat className="h-3 w-3" /> Occurrence
                  </Label>
                  <Input 
                    value={formData.occurrence || ''} 
                    onChange={e => setFormData({ ...formData, occurrence: e.target.value })}
                    className="rounded-xl border-muted bg-background/50 h-12"
                    placeholder="e.g. Once, Weekly"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 h-12 rounded-xl font-bold">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 h-12 rounded-xl font-bold flex gap-2">
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}