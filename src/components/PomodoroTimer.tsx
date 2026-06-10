import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Plus, Minus, Play, Pause, RotateCcw } from 'lucide-react';

export function PomodoroTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.5);
      } catch (e) {
        console.error("Audio play failed", e);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const adjustTime = (amount: number) => {
    setTimeLeft((prev) => Math.max(0, prev + amount * 60));
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60);
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Pomodoro Timer</h2>
        <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Stay focused, stay productive</p>
      </div>

      <div className="flex flex-col items-center justify-center space-y-12 py-8">
        <div className="relative h-64 w-64 rounded-full border-8 border-gray-50 flex flex-col items-center justify-center bg-card shadow-2xl">
          <div className="absolute inset-0 rounded-full border-8 border-primary border-t-transparent animate-spin-slow" style={{ animationDuration: '10s', opacity: isActive ? 1 : 0 }} />
          <span className="text-6xl font-black text-gray-900 tabular-nums">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs font-bold text-primary uppercase tracking-[0.2em] mt-2">
            {mode === 'work' ? 'Focus Session' : 'Short Break'}
          </span>
        </div>

        <div className="flex items-center gap-6">
          <Button 
            variant="outline" 
            size="icon" 
            className="h-12 w-12 rounded-xl border-gray-100"
            onClick={() => adjustTime(-5)}
          >
            <Minus className="h-5 w-5" />
          </Button>
          
          <Button 
            size="icon" 
            className="h-20 w-20 rounded-2xl bg-primary text-white shadow-xl shadow-emerald-100 hover:scale-105 active:scale-95"
            onClick={toggleTimer}
          >
            {isActive ? <Pause className="h-8 w-8 fill-current" /> : <Play className="h-8 w-8 fill-current ml-1" />}
          </Button>

          <Button 
            variant="outline" 
            size="icon" 
            className="h-12 w-12 rounded-xl border-gray-100"
            onClick={() => adjustTime(5)}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>

        <Button 
          variant="ghost" 
          className="text-gray-400 font-bold uppercase text-[10px] tracking-widest flex gap-2 items-center"
          onClick={resetTimer}
        >
          <RotateCcw className="h-3 w-3" /> Reset Session
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button 
          variant={mode === 'work' ? 'default' : 'outline'}
          className={`rounded-2xl h-14 font-bold ${mode === 'work' ? 'bg-primary shadow-lg shadow-emerald-100' : 'border-gray-100'}`}
          onClick={() => { setMode('work'); setTimeLeft(25 * 60); setIsActive(false); }}
        >
          Focus
        </Button>
        <Button 
          variant={mode === 'break' ? 'default' : 'outline'}
          className={`rounded-2xl h-14 font-bold ${mode === 'break' ? 'bg-primary shadow-lg shadow-emerald-100' : 'border-gray-100'}`}
          onClick={() => { setMode('break'); setTimeLeft(5 * 60); setIsActive(false); }}
        >
          Break
        </Button>
      </div>
    </div>
  );
}
