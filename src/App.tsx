import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { 
  User, 
  Home, 
  Menu as MenuIcon, 
  Plus, 
  Calendar as CalendarIcon,
  Search,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { GradeCalculator } from '@/components/GradeCalculator';
import { HomeView } from '@/components/HomeView';
import { MenuView } from '@/components/MenuView';
import { ProfileView, type UserProfile } from '@/components/ProfileView';
import { CalendarView } from '@/components/CalendarView';
import { CreationPanel } from '@/components/CreationPanel';
import { PomodoroTimer } from '@/components/PomodoroTimer';
import { SemesterGoalsView } from '@/components/SemesterGoalsView';
import { SemesterClassesView } from '@/components/SemesterClassesView';
import { Input } from '@/components/ui/input';
import { Toaster } from 'sonner';
import { DetailEditView } from '@/components/DetailEditView';
import { StudentOSReminderManager } from '@/components/StudentOSReminderManager';

// --- Types ---
type ViewType = 'home' | 'menu' | 'profile' | 'calendar' | 'grade-calc' | 'pomodoro' | 'semester-goals' | 'semester-classes' | 'edit-item' | 'edit-class';

export interface ScheduledItem {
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

export interface SemesterClass {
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

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreationOpen, setIsCreationOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  
  const [items, setItems] = useState<ScheduledItem[]>([]);
  const [goals, setGoals] = useState<SemesterGoal[]>([]);
  const [semesterClasses, setSemesterClasses] = useState<SemesterClass[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Student',
    username: 'student_pro',
    email: 'student@university.edu',
    school: 'State University',
    degree: 'Computer Science',
    year: '3rd Year',
    avatar: ''
  });
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'default',
    mode: 'light',
    reminderTime: '15min',
    classNotifications: true
  });

  const [activeEditItem, setActiveEditItem] = useState<ScheduledItem | null>(null);
  const [activeEditClass, setActiveEditClass] = useState<SemesterClass | null>(null);

  const updateItem = (updatedItem: ScheduledItem) => {
    setItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    setCurrentView('home');
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    setCurrentView('home');
  };

  const updateClass = (updatedClass: SemesterClass) => {
    setSemesterClasses(prev => prev.map(cls => cls.id === updatedClass.id ? updatedClass : cls));
    setCurrentView('home');
  };

  const deleteClass = (id: string) => {
    setSemesterClasses(prev => prev.filter(cls => cls.id !== id));
    setCurrentView('home');
  };

  const addItem = (item: any) => {
    if (item.type === 'Class' && item.daysOfWeek) {
      const newClasses = item.daysOfWeek.map((day: string) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: item.title,
        dayOfWeek: day,
        time: item.time,
        location: item.location
      }));
      setSemesterClasses(prev => [...prev, ...newClasses]);
    } else {
      const newItem: ScheduledItem = {
        ...item,
        id: Math.random().toString(36).substr(2, 9),
        completed: false
      };
      setItems(prev => [...prev, newItem]);
    }
  };

  const toggleComplete = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const handleEditItem = (item: ScheduledItem) => {
    setActiveEditItem(item);
    setCurrentView('edit-item');
  };

  const handleEditClass = (cls: SemesterClass) => {
    setActiveEditClass(cls);
    setCurrentView('edit-class');
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const handlePopState = () => {
      if (isCreationOpen) {
        setIsCreationOpen(false);
        return;
      }
      
      if (currentView !== 'home') {
        setCurrentView('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      clearInterval(timer);
    };
  }, [currentView, isCreationOpen]);

  const handleViewChange = (view: ViewType) => {
    setIsCreationOpen(false);
    setCurrentView(view);
    window.history.pushState({ view }, '');
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background text-foreground max-w-md mx-auto relative shadow-2xl font-sans">
      <StudentOSReminderManager 
        items={items} 
        semesterClasses={semesterClasses} 
        settings={settings} 
      />
      <header className="px-6 pt-10 pb-4 flex justify-between items-start sticky top-0 bg-background/95 backdrop-blur-md z-50">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3 text-primary animate-pulse" />
            <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-[0.2em]">
              {format(currentTime, 'eeee')} • {format(currentTime, 'HH:mm:ss')}
            </span>
          </div>
          <span className="text-foreground text-lg font-black tracking-tight">
            {format(currentTime, 'MMMM dd, yyyy')}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AnimatePresence>
            {isSearching && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 150, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <Input
                  autoFocus
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 text-xs bg-background/50 border-muted rounded-full"
                />
              </motion.div>
            )}
          </AnimatePresence>
          <Button 
            variant="ghost" 
            size="icon" 
            className={`h-10 w-10 rounded-full ${isSearching ? 'bg-primary/10 text-primary' : ''}`}
            onClick={() => {
              setIsSearching(!isSearching);
              if (isSearching) setSearchQuery('');
            }}
          >
            <Search className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className={`flex-1 overflow-y-auto px-6 ${currentView === 'home' ? 'py-2' : 'py-8'} pb-40`}>
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {currentView === 'home' && (
              <HomeView 
                selectedDate={selectedDate} 
                items={items} 
                toggleComplete={toggleComplete}
                searchQuery={searchQuery}
                semesterClasses={semesterClasses}
                onEditItem={handleEditItem}
                onEditClass={handleEditClass}
                goals={goals}
                onDeleteItem={deleteItem}
                onDeleteClass={deleteClass}
                setGoals={setGoals}
                settings={settings}
              />
            )}

            {currentView === 'edit-item' && activeEditItem && (
              <DetailEditView 
                item={activeEditItem}
                type="activity"
                onSave={updateItem}
                onDelete={deleteItem}
                onClose={() => setCurrentView('home')}
              />
            )}

            {currentView === 'edit-class' && activeEditClass && (
              <DetailEditView 
                item={activeEditClass}
                type="class"
                onSave={updateClass}
                onDelete={deleteClass}
                onClose={() => setCurrentView('home')}
              />
            )}

            {currentView === 'calendar' && (
              <CalendarView 
                items={items}
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
              />
            )}

            {currentView === 'menu' && (
              <MenuView 
                setView={handleViewChange} 
                items={items}
                semesterClasses={semesterClasses}
              />
            )}

            {currentView === 'profile' && (
              <ProfileView 
                profile={profile} 
                setProfile={(p: UserProfile) => setProfile(p)}
                settings={settings}
                setSettings={setSettings}
              />
            )}

            {currentView === 'grade-calc' && (
              <GradeCalculator />
            )}

            {currentView === 'pomodoro' && (
              <PomodoroTimer />
            )}

            {currentView === 'semester-goals' && (
              <SemesterGoalsView 
                goals={goals}
                setGoals={setGoals}
              />
            )}

            {currentView === 'semester-classes' && (
              <SemesterClassesView 
                classes={semesterClasses}
                setClasses={setSemesterClasses}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-card/98 backdrop-blur-md border-t border-gray-100 px-4 pt-4 pb-8 flex justify-between items-center z-[60] max-w-md mx-auto">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => handleViewChange('home')}
          className={`flex flex-col gap-1 h-auto py-2 flex-1 ${currentView === 'home' ? 'text-primary' : 'text-gray-400'}`}
        >
          <Home className="h-6 w-6" />
          <span className="text-[8px] font-bold uppercase tracking-widest">Home</span>
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => handleViewChange('menu')}
          className={`flex flex-col gap-1 h-auto py-2 flex-1 ${currentView === 'menu' || currentView === 'grade-calc' || currentView === 'pomodoro' || currentView === 'semester-goals' || currentView === 'semester-classes' ? 'text-primary' : 'text-gray-400'}`}
        >
          <MenuIcon className="h-6 w-6" />
          <span className="text-[8px] font-bold uppercase tracking-widest">Menu</span>
        </Button>

        <div className="flex-1 flex justify-center -mt-12">
          <Button 
            onClick={() => {
              setIsCreationOpen(true);
              window.history.pushState({ isCreationOpen: true }, '');
            }}
            size="icon" 
            className="h-14 w-14 rounded-2xl bg-primary text-white shadow-lg shadow-emerald-100 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus className="h-8 w-8 stroke-[3]" />
          </Button>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => handleViewChange('calendar')}
          className={`flex flex-col gap-1 h-auto py-2 flex-1 ${currentView === 'calendar' ? 'text-primary' : 'text-gray-400'}`}
        >
          <CalendarIcon className="h-6 w-6" />
          <span className="text-[8px] font-bold uppercase tracking-widest">Calendar</span>
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => handleViewChange('profile')}
          className={`flex flex-col gap-1 h-auto py-2 flex-1 ${currentView === 'profile' ? 'text-primary' : 'text-gray-400'}`}
        >
          <User className="h-6 w-6" />
          <span className="text-[8px] font-bold uppercase tracking-widest">Profile</span>
        </Button>
      </nav>

      <AnimatePresence>
        {isCreationOpen && (
          <CreationPanel 
            isOpen={isCreationOpen} 
            onClose={() => setIsCreationOpen(false)} 
            onAdd={addItem}
            selectedDate={selectedDate}
          />
        )}
      </AnimatePresence>
      <Toaster position="top-center" />
    </div>
  );
}
