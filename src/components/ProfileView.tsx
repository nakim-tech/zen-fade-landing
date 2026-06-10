import React, { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { User, School, GraduationCap, Calendar, Camera, Upload, Palette, Sun, Moon, Bell } from 'lucide-react';

export interface UserProfile {
  name: string;
  username: string;
  email: string;
  school: string;
  degree: string;
  year: string;
  avatar: string;
}

interface AppSettings {
  theme: 'default' | 'forest' | 'ocean';
  mode: 'light' | 'dark';
  reminderTime: '15min' | '1hour' | '2hours';
  classNotifications: boolean;
}

interface ProfileViewProps {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
}

export function ProfileView({ profile, setProfile, settings, setSettings }: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState(profile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    setProfile(tempProfile);
    setIsEditing(false);
    toast.success('Profile updated!');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image must be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setTempProfile({ ...tempProfile, avatar: base64String });
        toast.success('Avatar uploaded!');
      };
      reader.readAsDataURL(file);
    }
  };

  const hasData = profile.name || profile.school || profile.degree || profile.year || profile.email || profile.username;

  if (!hasData && !isEditing) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
        <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center">
          <User className="h-12 w-12 text-muted-foreground/30" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-foreground">Your profile is empty</h2>
          <p className="text-sm text-muted-foreground max-w-[200px]">Fill in your academic information to get started.</p>
        </div>
        <Button onClick={() => setIsEditing(true)} className="bg-primary hover:bg-primary/90 rounded-full px-8">
          Setup Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col items-center pt-4">
        <div className="relative group">
          <div className="h-24 w-24 rounded-full bg-secondary/30 border-4 border-card shadow-sm flex items-center justify-center overflow-hidden">
            {isEditing ? (
              tempProfile.avatar ? (
                <img src={tempProfile.avatar} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <User className="h-12 w-12 text-secondary-foreground/20" />
              )
            ) : (
              profile.avatar ? (
                <img src={profile.avatar} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <User className="h-12 w-12 text-secondary-foreground/20" />
              )
            )}
            {isEditing && (
              <div 
                className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="h-8 w-8 text-white" />
              </div>
            )}
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          {!isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="absolute bottom-0 right-0 h-8 w-8 bg-primary rounded-full border-2 border-white flex items-center justify-center text-white shadow-md hover:scale-110 transition-transform"
            >
              <User className="h-4 w-4" />
            </button>
          )}
        </div>
        
        {profile.name && <h2 className="mt-4 text-xl font-bold text-foreground">{profile.name}</h2>}
        {profile.username && <p className="text-primary text-sm font-medium">@{profile.username}</p>}
        {profile.email && <p className="text-muted-foreground text-xs mt-1">{profile.email}</p>}
        
        {!isEditing && (
          <Button
            variant="outline"
            onClick={() => setIsEditing(true)}
            className="mt-4 rounded-full"
          >
            Edit Information
          </Button>
        )}
      </div>

      {isEditing && (
        <Card className="p-6 bg-card border-secondary/20 shadow-sm space-y-4 rounded-2xl">
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Full Name</Label>
              <Input 
                value={tempProfile.name} 
                onChange={e => setTempProfile({...tempProfile, name: e.target.value})}
                placeholder="Enter your name"
                className="bg-background/50 border-muted"
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">School</Label>
              <Input 
                value={tempProfile.school} 
                onChange={e => setTempProfile({...tempProfile, school: e.target.value})}
                placeholder="Enter school name"
                className="bg-background/50 border-muted"
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Degree</Label>
              <Input 
                value={tempProfile.degree} 
                onChange={e => setTempProfile({...tempProfile, degree: e.target.value})}
                placeholder="Enter degree"
                className="bg-background/50 border-muted"
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Year</Label>
              <Input 
                value={tempProfile.year} 
                onChange={e => setTempProfile({...tempProfile, year: e.target.value})}
                placeholder="e.g. 2nd Year"
                className="bg-background/50 border-muted"
              />
            </div>
            <Button 
              variant="secondary" 
              className="w-full flex items-center gap-2" 
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Upload Profile Picture
            </Button>
          </div>
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="flex-1 bg-primary text-white">Save</Button>
            <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">Cancel</Button>
          </div>
        </Card>
      )}

      {!isEditing && (
        <div className="space-y-4">
          { (profile.school || profile.degree || profile.year) && (
            <Card className="p-6 bg-card border-secondary/20 shadow-sm rounded-2xl">
              <h3 className="text-secondary-foreground font-bold text-xs mb-6 uppercase tracking-widest border-b border-secondary/30 pb-2">Academic Information</h3>
              <div className="space-y-6">
                {profile.school && (
                  <div className="flex items-start gap-4">
                    <div className="h-8 w-8 rounded-lg bg-secondary/30 flex items-center justify-center shrink-0">
                      <School className="h-4 w-4 text-secondary-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">School</p>
                      <p className="text-sm font-semibold text-gray-700">{profile.school}</p>
                    </div>
                  </div>
                )}
                {profile.degree && (
                  <div className="flex items-start gap-4">
                    <div className="h-8 w-8 rounded-lg bg-secondary/30 flex items-center justify-center shrink-0">
                      <GraduationCap className="h-4 w-4 text-secondary-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Degree / Course</p>
                      <p className="text-sm font-semibold text-gray-700">{profile.degree}</p>
                    </div>
                  </div>
                )}
                {profile.year && (
                  <div className="flex items-start gap-4">
                    <div className="h-8 w-8 rounded-lg bg-secondary/30 flex items-center justify-center shrink-0">
                      <Calendar className="h-4 w-4 text-secondary-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Year of Study</p>
                      <p className="text-sm font-semibold text-gray-700">{profile.year}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}

          <Card className="p-6 bg-card border-secondary/20 shadow-sm rounded-2xl space-y-6">
            <h3 className="text-secondary-foreground font-bold text-xs mb-2 uppercase tracking-widest border-b border-secondary/30 pb-2">Settings</h3>
            
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Palette className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Theme</p>
                    <p className="text-[10px] text-muted-foreground">Choose your app theme</p>
                  </div>
                </div>
                <select 
                  value={settings.theme}
                  onChange={(e) => setSettings({...settings, theme: e.target.value as any})}
                  className="text-xs bg-background/50 border-muted rounded-md p-2 outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="default">Default</option>
                  <option value="forest">Forest</option>
                  <option value="ocean">Ocean</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {settings.mode === 'dark' ? <Moon className="h-5 w-5 text-muted-foreground" /> : <Sun className="h-5 w-5 text-muted-foreground" />}
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Mode</p>
                    <p className="text-[10px] text-muted-foreground">Light or Dark mode</p>
                  </div>
                </div>
                <Switch 
                  checked={settings.mode === 'dark'}
                  onCheckedChange={(checked) => setSettings({...settings, mode: checked ? 'dark' : 'light'})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Reminder Time</p>
                    <p className="text-[10px] text-muted-foreground">When to notify before activities</p>
                  </div>
                </div>
                <select 
                  value={settings.reminderTime}
                  onChange={(e) => setSettings({...settings, reminderTime: e.target.value as any})}
                  className="text-xs bg-background/50 border-muted rounded-md p-2 outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="15min">15 mins before</option>
                  <option value="1hour">1 hour before</option>
                  <option value="2hours">2 hours before</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Class Notifications</p>
                    <p className="text-[10px] text-muted-foreground">Receive alerts for classes</p>
                  </div>
                </div>
                <Switch 
                  checked={settings.classNotifications}
                  onCheckedChange={(checked) => setSettings({...settings, classNotifications: checked})}
                />
              </div>

              <Button 
                variant="outline" 
                className="w-full mt-2"
                onClick={() => toast.info("This is a test notification! 🔔")}
              >
                Test Notification
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}