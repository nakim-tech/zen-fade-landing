import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function GradeCalculator() {
  const [cat, setCat] = useState<string>('');
  const [assignment, setAssignment] = useState<string>('');
  const [project, setProject] = useState<string>('');
  const [expectedExam, setExpectedExam] = useState<string>('');

  const catNum = parseFloat(cat) || 0;
  const assignmentNum = parseFloat(assignment) || 0;
  const projectNum = parseFloat(project) || 0;
  const expectedExamNum = parseFloat(expectedExam) || 0;

  const currentTotal = catNum + assignmentNum + projectNum;
  const projectedGrade = currentTotal + expectedExamNum;
  const minRequiredForA = Math.max(0, 70 - currentTotal);

  return (
    <div className="space-y-6 pb-20">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-primary tracking-tight">Grade Forecast Calculator</h2>
        <p className="text-sm text-muted-foreground">Hypothetical Grade Forecast Calculator</p>
        
        <Card className="p-6 border-secondary/20 bg-card shadow-sm rounded-2xl space-y-4">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="cat">CAT Marks Received</Label>
              <Input
                id="cat"
                type="number"
                placeholder="0"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
                className="bg-background/50 border-muted"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="assignment">Assignment Marks Received</Label>
              <Input
                id="assignment"
                type="number"
                placeholder="0"
                value={assignment}
                onChange={(e) => setAssignment(e.target.value)}
                className="bg-background/50 border-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project">Project Marks Received</Label>
              <Input
                id="project"
                type="number"
                placeholder="0"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="bg-background/50 border-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam">Expected Final Exam Marks</Label>
              <Input
                id="exam"
                type="number"
                placeholder="0"
                value={expectedExam}
                onChange={(e) => setExpectedExam(e.target.value)}
                className="bg-background/50 border-muted"
              />
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6 bg-secondary/30 border-secondary/40 rounded-2xl space-y-6">
        <div>
          <Label className="text-secondary-foreground font-bold uppercase text-xs tracking-widest">Projected Final Grade</Label>
          <div className="text-4xl font-black text-primary mt-1">
            {projectedGrade.toFixed(1)}%
          </div>
        </div>

        <div className="pt-4 border-t border-secondary/40">
          <Label className="text-secondary-foreground font-bold uppercase text-xs tracking-widest">Min Marks for Grade A (70%+)</Label>
          <div className="text-2xl font-bold text-foreground mt-1">
            {minRequiredForA > 100 ? (
              <span className="text-red-500 text-lg font-medium">Mathematically Impossible</span>
            ) : (
              <span>{minRequiredForA.toFixed(1)}% in Final Exam</span>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
