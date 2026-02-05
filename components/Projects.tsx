import React, { useState, useEffect } from 'react';
import { AppState, Area, Project } from '../types';
import { Plus, Trash2, Target, Briefcase, Zap, AlertTriangle, X } from 'lucide-react';

interface ProjectsProps {
  state: AppState;
  addArea: (area: Omit<Area, 'id'>) => void;
  deleteArea: (id: string) => void;
  addProject: (project: Omit<Project, 'id'>) => void;
  deleteProject: (id: string) => void;
}

// Extracted Card Component to handle local delete state
const ProjectCard: React.FC<{
    project: Project;
    taskCount: number;
    deleteProject: (id: string) => void;
}> = ({ project, taskCount, deleteProject }) => {
    const [deleteMode, setDeleteMode] = useState(false);

    // Auto-reset delete mode after 3 seconds
    useEffect(() => {
        if (deleteMode) {
            const timer = setTimeout(() => setDeleteMode(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [deleteMode]);

    return (
        <div className="group relative bg-zinc-900/60 border border-white/5 p-6 rounded-2xl hover:border-cyan-500/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)] min-h-[160px] flex flex-col justify-between overflow-hidden">
            {/* Glow Effect */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150 pointer-events-none"></div>

            <div className="flex justify-between items-start z-10 relative">
                <div className="p-2 bg-zinc-950 rounded-lg text-cyan-400 border border-white/5 shadow-inner">
                    <Target size={18} />
                </div>
                
                {/* 2-Step Delete Button */}
                <button 
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (deleteMode) {
                            deleteProject(project.id);
                        } else {
                            setDeleteMode(true);
                        }
                    }}
                    className={`h-9 px-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 z-50 cursor-pointer ${
                        deleteMode 
                        ? 'bg-rose-500 text-white w-auto shadow-[0_0_10px_rgba(244,63,94,0.4)]' 
                        : 'bg-transparent text-zinc-600 hover:text-white hover:bg-zinc-800'
                    }`}
                    title={deleteMode ? "Confirm Delete?" : "Delete Hustle"}
                >
                    {deleteMode ? (
                        <>
                            <AlertTriangle size={14} />
                            <span className="text-xs font-bold whitespace-nowrap">CONFIRM</span>
                        </>
                    ) : (
                        <Trash2 size={16} />
                    )}
                </button>
            </div>

            <div className="z-10 relative mt-4">
                <h3 className="font-bold text-white text-lg tracking-tight truncate">{project.name}</h3>
                <div className="flex items-center gap-2 mt-2">
                    {taskCount > 0 ? (
                        <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-xs text-emerald-400 font-medium">{taskCount} Tasks</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-zinc-800/50 border border-white/5">
                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-600"></div>
                            <span className="text-xs text-zinc-500 font-medium">No active tasks</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Projects: React.FC<ProjectsProps> = ({ state, addProject, deleteProject }) => {
  const [newProjectName, setNewProjectName] = useState('');

  // We simply use the first area as the container for all hustles to hide complexity
  const defaultAreaId = state.areas[0]?.id;

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim() || !defaultAreaId) return;
    
    addProject({
      areaId: defaultAreaId,
      name: newProjectName,
      description: ''
    });
    setNewProjectName('');
  };

  return (
    <div className="h-full flex flex-col max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-white tracking-wide flex items-center gap-2">
                <Briefcase className="text-cyan-400" size={24} />
                ACTIVE HUSTLES
            </h1>
            <p className="text-zinc-500 mt-1">Manage your revenue streams and focus areas.</p>
        </div>
        <div className="px-4 py-2 bg-zinc-900/50 rounded-xl border border-white/5 text-xs font-mono text-zinc-400">
            {state.projects.length} ACTIVE
        </div>
      </div>

      {/* Content Grid */}
      <div className="flex-1 glass-panel rounded-3xl p-6 overflow-y-auto custom-scrollbar">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              
              {/* Add New Card */}
              <div className="group border-2 border-dashed border-zinc-800 bg-zinc-900/20 p-6 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all min-h-[160px]">
                <form onSubmit={handleAddProject} className="w-full flex flex-col items-center gap-3">
                    <div className="p-3 bg-zinc-900 rounded-full text-zinc-600 group-hover:text-cyan-400 transition-colors shadow-lg">
                        <Plus size={24} />
                    </div>
                    <input
                        type="text"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        placeholder="New Hustle Name"
                        className="w-full bg-transparent border-b border-zinc-700 rounded-none px-2 py-2 text-sm text-center text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                    <button 
                        type="submit" 
                        disabled={!newProjectName.trim()}
                        className="w-full text-xs font-bold text-zinc-500 hover:text-cyan-400 uppercase tracking-wider py-2 transition-colors"
                    >
                        Create
                    </button>
                </form>
              </div>

              {/* Existing Hustles */}
              {state.projects.map(project => {
                    const taskCount = state.tasks.filter(t => t.projectId === project.id && !t.isCompleted).length;
                    
                    return (
                        <ProjectCard 
                            key={project.id} 
                            project={project} 
                            taskCount={taskCount} 
                            deleteProject={deleteProject} 
                        />
                    );
              })}
          </div>

          {state.projects.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
                  <Zap size={48} className="mb-4 opacity-20" />
                  <p>No active hustles.</p>
                  <p className="text-xs mt-1">Create one above to start organizing.</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default Projects;