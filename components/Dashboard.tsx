import React from 'react';
import { AppState, Task } from '../types';
import { CheckCircle2, Calendar as CalendarIcon, Target, TrendingUp, ArrowRight, History, Check } from 'lucide-react';

interface DashboardProps {
  state: AppState;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, toggleTask }) => {
  // --- Calculation Logic ---

  // 1. Daily Stats
  const dailyTasks = state.tasks.filter(t => t.timeframe === 'daily');
  const dailyDone = dailyTasks.filter(t => t.isCompleted).length;
  const dailyTotal = dailyTasks.length;
  const dailyProgress = dailyTotal === 0 ? 0 : Math.round((dailyDone / dailyTotal) * 100);

  // 2. Weekly Stats
  const weeklyTasks = state.tasks.filter(t => t.timeframe === 'weekly');
  const weeklyDone = weeklyTasks.filter(t => t.isCompleted).length;
  const weeklyTotal = weeklyTasks.length;
  const weeklyProgress = weeklyTotal === 0 ? 0 : Math.round((weeklyDone / weeklyTotal) * 100);

  // 3. Monthly Stats
  const monthlyTasks = state.tasks.filter(t => t.timeframe === 'monthly');
  const monthlyDone = monthlyTasks.filter(t => t.isCompleted).length;
  const monthlyTotal = monthlyTasks.length;
  const monthlyProgress = monthlyTotal === 0 ? 0 : Math.round((monthlyDone / monthlyTotal) * 100);

  // 4. Today's Pending Priority List
  const todaysPending = dailyTasks.filter(t => !t.isCompleted);

  // 5. Calendar Logic
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday

  const getDayStatus = (day: number) => {
    const tasksForDay = state.tasks.filter(t => {
        const tDate = new Date(t.createdAt);
        return tDate.getDate() === day && 
               tDate.getMonth() === currentMonth && 
               tDate.getFullYear() === currentYear &&
               t.timeframe === 'daily';
    });

    if (tasksForDay.length === 0) return 'empty';
    const completedCount = tasksForDay.filter(t => t.isCompleted).length;
    
    if (completedCount === tasksForDay.length) return 'success';
    if (completedCount === 0) return 'skipped';
    return 'partial';
  };

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Rise and grind.";
    if (hour < 18) return "Stay focused.";
    return "Reflect & recharge.";
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-4xl font-bold text-white tracking-tight font-mono">{getWelcomeMessage()}</h1>
        <p className="text-zinc-400">Your empire at a glance.</p>
      </div>

      {/* Top Row: The Progress Pulse */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Daily Card */}
        <div className="glass-card rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-[60px] -mr-16 -mt-16 transition-all group-hover:bg-cyan-500/20"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3 text-cyan-400">
                    <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                        <CalendarIcon size={18} />
                    </div>
                    <span className="font-bold text-xs uppercase tracking-widest">Daily</span>
                </div>
                <span className="text-3xl font-bold text-white tracking-tighter drop-shadow-lg">{dailyProgress}%</span>
            </div>

            <div className="relative z-10">
                <div className="flex items-end gap-2 mb-3">
                    <span className="text-5xl font-bold text-white tracking-tighter">{dailyDone}</span>
                    <span className="text-zinc-500 font-medium mb-1.5">/ {dailyTotal} tasks</span>
                </div>
                <div className="w-full bg-zinc-800/50 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div 
                        className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_10px_#22d3ee] transition-all duration-1000 ease-out" 
                        style={{ width: `${dailyProgress}%` }}
                    ></div>
                </div>
                <p className="text-xs text-zinc-500 mt-4 font-medium">
                    {dailyProgress === 100 
                        ? "Protocol complete. Excellent." 
                        : `${dailyTotal - dailyDone} remaining. Execute.`}
                </p>
            </div>
        </div>

        {/* Weekly Card */}
        <div className="glass-card rounded-3xl p-6 relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-[60px] -mr-16 -mt-16 transition-all group-hover:bg-emerald-500/20"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3 text-emerald-400">
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <TrendingUp size={18} />
                    </div>
                    <span className="font-bold text-xs uppercase tracking-widest">Weekly</span>
                </div>
                <span className="text-3xl font-bold text-white tracking-tighter drop-shadow-lg">{weeklyProgress}%</span>
            </div>

            <div className="relative z-10">
                <div className="flex items-end gap-2 mb-3">
                    <span className="text-5xl font-bold text-white tracking-tighter">{weeklyDone}</span>
                    <span className="text-zinc-500 font-medium mb-1.5">/ {weeklyTotal} milestones</span>
                </div>
                <div className="w-full bg-zinc-800/50 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div 
                        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_10px_#10b981] transition-all duration-1000 ease-out" 
                        style={{ width: `${weeklyProgress}%` }}
                    ></div>
                </div>
                <p className="text-xs text-zinc-500 mt-4 font-medium">
                    Consistent grind builds empires.
                </p>
            </div>
        </div>

        {/* Monthly Card */}
        <div className="glass-card rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/10 rounded-full blur-[60px] -mr-16 -mt-16 transition-all group-hover:bg-rose-500/20"></div>

            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3 text-rose-400">
                    <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
                        <Target size={18} />
                    </div>
                    <span className="font-bold text-xs uppercase tracking-widest">Monthly</span>
                </div>
                <span className="text-3xl font-bold text-white tracking-tighter drop-shadow-lg">{monthlyProgress}%</span>
            </div>

            <div className="relative z-10">
                <div className="flex items-end gap-2 mb-3">
                    <span className="text-5xl font-bold text-white tracking-tighter">{monthlyDone}</span>
                    <span className="text-zinc-500 font-medium mb-1.5">/ {monthlyTotal} goals</span>
                </div>
                <div className="w-full bg-zinc-800/50 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div 
                        className="h-full bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_10px_#f43f5e] transition-all duration-1000 ease-out" 
                        style={{ width: `${monthlyProgress}%` }}
                    ></div>
                </div>
                <p className="text-xs text-zinc-500 mt-4 font-medium">
                    The macro vision.
                </p>
            </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Today's Priorities */}
        <div className="lg:col-span-2 glass-panel rounded-3xl flex flex-col">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-zinc-900/30">
                <h2 className="font-bold text-white flex items-center gap-3">
                    <CalendarIcon className="text-cyan-400" size={20} />
                    Immediate Actions
                </h2>
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-400 border border-white/5">
                    {todaysPending.length} PENDING
                </span>
            </div>
            
            <div className="p-6 flex-1">
                {todaysPending.length > 0 ? (
                    <div className="space-y-3">
                        {todaysPending.slice(0, 5).map(task => {
                             const project = state.projects.find(p => p.id === task.projectId);
                             const area = state.areas.find(a => a.id === project?.areaId);
                             return (
                                <div key={task.id} className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900/40 border border-white/5 hover:bg-zinc-800/60 hover:border-white/10 transition-all duration-300 group hover:translate-x-1 hover:shadow-lg">
                                    <button 
                                        onClick={() => toggleTask(task.id)}
                                        className="flex-shrink-0 w-6 h-6 rounded-full border border-zinc-600 hover:border-emerald-500 hover:bg-emerald-500/20 transition-all active:scale-90 flex items-center justify-center group-hover:shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                                    >
                                        <Check className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" size={14} strokeWidth={3} />
                                    </button>
                                    <div className="flex-1">
                                        <p className="text-sm text-zinc-200 font-medium">{task.title}</p>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: area?.color, color: area?.color }}></span>
                                            <span className="text-[10px] text-zinc-500 uppercase tracking-wide font-semibold">{project?.name}</span>
                                        </div>
                                    </div>
                                    <ArrowRight size={16} className="text-zinc-600 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
                                </div>
                             );
                        })}
                        {todaysPending.length > 5 && (
                            <div className="text-center pt-2">
                                <span className="text-xs text-zinc-500 italic hover:text-cyan-400 transition-colors cursor-pointer">View {todaysPending.length - 5} more</span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-center animate-fade-in">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-emerald-900/20 border border-emerald-500/30 text-emerald-400 rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                            <CheckCircle2 size={32} />
                        </div>
                        <p className="text-white font-bold text-lg">Systems Clear.</p>
                        <p className="text-sm text-zinc-500 mt-1 max-w-[200px]">You have dominated the daily schedule. Plan for tomorrow.</p>
                    </div>
                )}
            </div>
        </div>

        {/* Right: Consistency Calendar */}
        <div className="glass-panel rounded-3xl flex flex-col">
            <div className="p-6 border-b border-white/5 bg-zinc-900/30">
                <h2 className="font-bold text-white flex items-center gap-3">
                    <History className="text-zinc-400" size={20} />
                    Streak
                </h2>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">Daily Execution Log</p>
            </div>
            
            <div className="p-6 flex-1 flex flex-col justify-center">
                <div className="grid grid-cols-7 gap-3 mb-3">
                    {['S','M','T','W','T','F','S'].map(d => (
                        <div key={d} className="text-center text-[10px] text-zinc-500 font-bold">{d}</div>
                    ))}
                </div>
                
                <div className="grid grid-cols-7 gap-3">
                    {/* Empty cells for start of month */}
                    {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                        <div key={`empty-${i}`} className="aspect-square"></div>
                    ))}
                    
                    {/* Days */}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const status = getDayStatus(day);
                        const isToday = day === today.getDate();
                        
                        let bgClass = 'bg-zinc-800/50 border-white/5'; // empty
                        let glowClass = '';
                        
                        if (status === 'success') {
                            bgClass = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400';
                            glowClass = 'shadow-[0_0_10px_rgba(16,185,129,0.2)]';
                        }
                        if (status === 'partial') {
                            bgClass = 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400';
                            glowClass = 'shadow-[0_0_10px_rgba(34,211,238,0.2)]';
                        }
                        if (status === 'skipped') {
                            bgClass = 'bg-rose-500/20 border-rose-500/50 text-rose-400';
                        }

                        return (
                            <div 
                                key={day} 
                                className={`aspect-square rounded-lg border flex items-center justify-center text-xs font-medium transition-all duration-300
                                    ${bgClass} ${glowClass}
                                    ${isToday ? 'ring-1 ring-white ring-offset-2 ring-offset-zinc-950 z-10 scale-110' : 'opacity-80 hover:opacity-100 hover:scale-105'}
                                `}
                                title={`${day}: ${status}`}
                            >
                                {day}
                            </div>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-between items-center text-[10px] font-medium text-zinc-500 uppercase tracking-wide px-2">
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_5px_currentColor]"></div>
                        <span>Miss</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_5px_currentColor]"></div>
                        <span>Part</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_currentColor]"></div>
                        <span>Done</span>
                    </div>
                </div>
            </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;