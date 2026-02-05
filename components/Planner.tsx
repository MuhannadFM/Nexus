import React, { useState } from 'react';
import { AppState, Task, Timeframe } from '../types';
import { Plus, Check, Trash2, Clock, Filter, ChevronDown, Sparkles, Briefcase, AlertCircle } from 'lucide-react';
import { suggestTasks } from '../services/geminiService';

interface PlannerProps {
  state: AppState;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const Planner: React.FC<PlannerProps> = ({ state, addTask, toggleTask, deleteTask }) => {
  const activeTab: Timeframe = 'daily';
  
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [targetProjectForAdd, setTargetProjectForAdd] = useState<string>(state.projects[0]?.id || '');
  const [isGenerating, setIsGenerating] = useState(false);

  // If the currently selected project was deleted, reset to 'all' or first available
  if (targetProjectForAdd && !state.projects.find(p => p.id === targetProjectForAdd)) {
      if (state.projects.length > 0) {
          setTargetProjectForAdd(state.projects[0].id);
      } else {
          setTargetProjectForAdd('');
      }
  }

  // Filter Logic
  const filteredTasks = state.tasks.filter(t => {
    const matchesTab = t.timeframe === activeTab;
    const matchesProject = selectedProjectFilter === 'all' || t.projectId === selectedProjectFilter;
    return matchesTab && matchesProject;
  }).sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted));

  // Handlers
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const projectId = selectedProjectFilter === 'all' ? targetProjectForAdd : selectedProjectFilter;
    
    if (!newTaskTitle.trim() || !projectId) return;

    addTask({
      projectId: projectId,
      title: newTaskTitle,
      isCompleted: false,
      timeframe: activeTab,
    });
    setNewTaskTitle('');
  };

  const handleAISuggestion = async () => {
    const projectId = selectedProjectFilter === 'all' ? targetProjectForAdd : selectedProjectFilter;
    if (!projectId) return;
    
    setIsGenerating(true);
    const suggested = await suggestTasks('Make progress on my immediate deliverable', projectId, activeTab);
    suggested.forEach(s => {
        addTask({
            projectId: projectId,
            title: s.title,
            isCompleted: false,
            timeframe: activeTab
        });
    });
    setIsGenerating(false);
  };

  const getProjectName = (projectId: string) => {
    const project = state.projects.find(p => p.id === projectId);
    return project?.name || 'Unknown';
  };

  return (
    <div className="h-full flex flex-col max-w-5xl mx-auto">
      
      {/* Top Filter Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
            <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
                    <Clock size={24} />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white font-mono tracking-tight">TODAY'S PROTOCOL</h1>
                </div>
            </div>
            <p className="text-zinc-500 text-sm mt-1 ml-1">Daily tactical execution log.</p>
        </div>

        {/* Project Context Switcher */}
        {state.projects.length > 0 && (
            <div className="relative group z-20">
                <div className="flex items-center gap-2 bg-zinc-900/50 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 hover:border-cyan-500/30 transition-all cursor-pointer shadow-lg min-w-[200px]">
                    <Filter size={16} className="text-cyan-400" />
                    <select 
                        value={selectedProjectFilter}
                        onChange={(e) => setSelectedProjectFilter(e.target.value)}
                        className="w-full bg-transparent text-sm text-white focus:outline-none appearance-none cursor-pointer pr-4 font-medium tracking-wide"
                    >
                        <option value="all" className="bg-zinc-900">All Hustles</option>
                        {state.projects.map(p => (
                            <option key={p.id} value={p.id} className="text-white bg-zinc-900">
                                {p.name}
                            </option>
                        ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                </div>
            </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0 glass-panel rounded-3xl overflow-hidden shadow-2xl relative">
        
        {/* Task List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 custom-scrollbar">
            {filteredTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-zinc-500 space-y-6">
                    <div className="p-6 rounded-3xl bg-zinc-900/50 border border-white/5 shadow-inner text-zinc-600">
                        <Clock size={40} />
                    </div>
                    <div className="text-center">
                        <p className="font-bold text-lg text-white">Empty Log.</p>
                        <p className="text-sm text-zinc-600 mt-1">Initiate a new daily protocol below.</p>
                    </div>
                </div>
            ) : (
                filteredTasks.map(task => {
                    return (
                        <div
                            key={task.id}
                            className={`group flex items-center gap-4 p-4 rounded-2xl border transition-all duration-500 ease-out ${
                                task.isCompleted
                                    ? 'bg-zinc-900/20 border-white/5 opacity-50'
                                    : 'bg-zinc-900/40 border-white/5 hover:border-white/10 hover:bg-zinc-800/60 hover:shadow-glass-hover hover:scale-[1.005]'
                            }`}
                        >
                            <button
                                onClick={() => toggleTask(task.id)}
                                className={`flex-shrink-0 w-6 h-6 rounded-lg border flex items-center justify-center transition-all duration-300 active:scale-90 ${
                                    task.isCompleted
                                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                                        : 'border-zinc-600 hover:border-emerald-500 hover:bg-emerald-500/10'
                                }`}
                            >
                                <Check 
                                    size={14} 
                                    strokeWidth={3} 
                                    className={`transition-all duration-300 ${
                                        task.isCompleted 
                                            ? 'animate-check opacity-100 scale-100' 
                                            : 'opacity-0 scale-50 text-emerald-500 group-hover:opacity-100 group-hover:scale-100'
                                    }`} 
                                />
                            </button>
                            
                            <div className="flex-1 min-w-0">
                                <p className={`text-base font-medium truncate transition-all duration-300 ${
                                    task.isCompleted ? 'text-zinc-500 line-through decoration-zinc-600' : 'text-zinc-100'
                                }`}>
                                    {task.title}
                                </p>
                                <div className="flex items-center gap-2 mt-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                    <span className="text-xs text-cyan-500 font-mono tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                                        {getProjectName(task.projectId)}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => deleteTask(task.id)}
                                className="p-2 text-zinc-600 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all active:scale-90"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    );
                })
            )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-white/5 bg-zinc-900/60 backdrop-blur-xl relative z-10">
            {state.projects.length === 0 ? (
                <div className="flex items-center justify-center p-4 bg-zinc-900/50 rounded-xl border border-white/5">
                    <p className="text-sm text-zinc-500 flex items-center gap-2">
                        <Briefcase size={16} />
                        You need to add a Hustle (Project) first.
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    <form onSubmit={handleAddTask} className="flex gap-3 items-center">
                        {/* Simplified Project Selector */}
                        {selectedProjectFilter === 'all' && (
                            <div className="relative w-32 flex-shrink-0">
                                <select
                                    value={targetProjectForAdd}
                                    onChange={(e) => setTargetProjectForAdd(e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs rounded-xl px-3 py-3.5 focus:outline-none focus:border-cyan-500/50 appearance-none cursor-pointer hover:border-zinc-700 transition-colors font-medium truncate"
                                >
                                    {state.projects.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                                <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                            </div>
                        )}

                        <input
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="New objective..."
                            className="flex-1 bg-zinc-950/80 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 focus:shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all"
                        />
                        <button 
                            type="submit" 
                            disabled={!newTaskTitle.trim()}
                            className="bg-cyan-500 hover:bg-cyan-400 text-zinc-950 p-3 rounded-xl transition-all active:scale-95 shadow-[0_0_15px_rgba(34,211,238,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Plus size={24} />
                        </button>
                    </form>
                    
                    <div className="flex justify-between items-center px-1">
                        <div className="flex items-center gap-2 text-[10px] text-zinc-600">
                            <AlertCircle size={10} />
                            <span>Tasks auto-archived after 24h</span>
                        </div>
                        <button 
                            onClick={handleAISuggestion}
                            disabled={isGenerating}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-cyan-400 hover:bg-cyan-400/10 transition-colors disabled:opacity-50 border border-transparent hover:border-cyan-400/20"
                        >
                            <Sparkles size={14} />
                            {isGenerating ? 'Analyzing context...' : 'AI Suggest'}
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Planner;