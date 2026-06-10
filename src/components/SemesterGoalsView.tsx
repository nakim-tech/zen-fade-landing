import React from 'react';
import { Target, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';

interface SemesterGoal {
  id: string;
  text: string;
}

interface SemesterGoalsViewProps {
  goals: SemesterGoal[];
  setGoals: (goals: SemesterGoal[]) => void;
}

export function SemesterGoalsView({ goals, setGoals }: SemesterGoalsViewProps) {
  const handleAddGoal = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem('goal') as HTMLTextAreaElement;
    if (input.value.trim()) {
      setGoals([...goals, { id: Math.random().toString(36).substr(2, 9), text: input.value.trim() }]);
      input.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <Target className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Semester Goals</h2>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
        Your goals are your roadmap for this semester. Write them down as if it's your personal diary, 
        and check back often to stay on track.
      </p>

      <div className="space-y-4 pt-4">
        <form onSubmit={handleAddGoal} className="flex flex-col gap-3">
          <Textarea 
            name="goal"
            placeholder="Dear Diary, this semester I want to..." 
            className="min-h-[120px] text-base p-4 bg-card border-muted focus:border-primary rounded-2xl shadow-sm resize-none"
          />
          <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold flex gap-2">
            <Plus className="h-5 w-5" />
            Add to My Goals
          </Button>
        </form>

        <div className="space-y-3 pt-6">
          <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">My Progress Roadmap</h3>
          {goals.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-muted rounded-3xl opacity-50">
              <p className="text-sm">Your diary is empty. Start by adding your first semester goal.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {goals.map((goal, index) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={goal.id}
                >
                  <Card className="p-4 bg-card border-muted group relative overflow-hidden rounded-2xl shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[10px] font-bold text-primary">{index + 1}</span>
                      </div>
                      <p className="flex-1 text-sm text-gray-700 leading-relaxed pt-0.5">{goal.text}</p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => setGoals(goals.filter(g => g.id !== goal.id))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
