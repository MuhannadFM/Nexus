import React, { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Planner from './components/Planner';
import Projects from './components/Projects';
import Strategist from './components/Strategist';
import { AppState, ViewMode, Task, Area, Project, Message } from './types';

// Initial State (Clean Slate)
const INITIAL_STATE: AppState = {
  areas: [],
  projects: [],
  tasks: [],
  chatHistory: [
     {
        id: '1',
        role: 'ai',
        content: "Systems online. Context loaded. I am ready to optimize your workflow. What is the objective?",
        timestamp: Date.now()
    }
  ]
};

const App: React.FC = () => {
  // Robust State Management with LocalStorage
  const [state, setState] = useState<AppState>(() => {
     try {
         const saved = localStorage.getItem('nexus_state');
         if (saved) {
             const parsed = JSON.parse(saved);
             return {
                 ...INITIAL_STATE,
                 ...parsed,
                 chatHistory: Array.isArray(parsed.chatHistory) ? parsed.chatHistory : INITIAL_STATE.chatHistory
             };
         }
     } catch (e) {
         console.error("Failed to load persistence state:", e);
     }
     return INITIAL_STATE;
  });
  
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');

  // Auto-Repair: Ensure at least one Area exists for the simplified UI to work
  useEffect(() => {
    if (state.areas.length === 0) {
        const defaultArea: Area = {
            id: 'default-area-main',
            name: 'Main Focus',
            color: '#06b6d4',
            icon: 'Layers'
        };
        setState(prev => ({ ...prev, areas: [defaultArea] }));
    }
  }, [state.areas.length]);

  useEffect(() => {
    try {
        localStorage.setItem('nexus_state', JSON.stringify(state));
    } catch (e) {
        console.error("Failed to save state:", e);
    }
  }, [state]);

  // Actions
  const addTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now()
    };
    setState(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
  };

  const toggleTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t)
    }));
  };

  const deleteTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id)
    }));
  };

  const addArea = (area: Omit<Area, 'id'>) => {
    const newArea: Area = { ...area, id: Math.random().toString(36).substr(2, 9) };
    setState(prev => ({ ...prev, areas: [...prev.areas, newArea] }));
  };

  const deleteArea = (id: string) => {
    setState(prev => {
        const projectsToDelete = prev.projects.filter(p => p.areaId === id).map(p => p.id);
        return {
            ...prev,
            areas: prev.areas.filter(a => a.id !== id),
            projects: prev.projects.filter(p => p.areaId !== id),
            tasks: prev.tasks.filter(t => !projectsToDelete.includes(t.projectId))
        };
    });
  };

  const addProject = (project: Omit<Project, 'id'>) => {
    const newProject: Project = { ...project, id: Math.random().toString(36).substr(2, 9) };
    setState(prev => ({ ...prev, projects: [...prev.projects, newProject] }));
  };

  const deleteProject = (id: string) => {
      setState(prev => ({
          ...prev,
          projects: prev.projects.filter(p => p.id !== id),
          tasks: prev.tasks.filter(t => t.projectId !== id) // Cascade delete tasks
      }));
  };

  const addMessage = (msg: Message) => {
      setState(prev => ({
          ...prev,
          chatHistory: [...prev.chatHistory, msg]
      }));
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard state={state} addTask={addTask} toggleTask={toggleTask} deleteTask={deleteTask} />;
      case 'planner':
        return <Planner state={state} addTask={addTask} toggleTask={toggleTask} deleteTask={deleteTask} />;
      case 'projects':
        return <Projects state={state} addArea={addArea} deleteArea={deleteArea} addProject={addProject} deleteProject={deleteProject} />;
      case 'strategist':
        return <Strategist state={state} addMessage={addMessage} />;
      default:
        return <Dashboard state={state} addTask={addTask} toggleTask={toggleTask} deleteTask={deleteTask} />;
    }
  };

  return (
    <div className="flex h-screen w-full font-sans overflow-hidden text-zinc-100">
      {/* Background Mesh Overlay (Global) */}
      <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[40%] h-[40%] bg-cyan-900/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-emerald-900/10 rounded-full blur-[120px]"></div>
      </div>

      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 flex flex-col h-full relative z-10">
        {/* Top Mobile Bar (only visible on mobile) */}
        <div className="md:hidden p-4 border-b border-white/5 bg-zinc-900/80 backdrop-blur-md flex items-center justify-between z-50">
            <span className="font-bold text-xl text-white tracking-widest font-mono text-glow">NEXUS</span>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-4 md:p-8 overflow-y-auto custom-scrollbar">
          {renderContent()}
        </div>
      </main>
      
      <Analytics />
    </div>
  );
};

export default App;