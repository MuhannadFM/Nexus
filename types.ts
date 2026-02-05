export type Timeframe = 'daily' | 'weekly' | 'monthly';

export interface Area {
  id: string;
  name: string;
  color: string; // Hex code or Tailwind class fragment
  icon: string; // Lucide icon name representation
}

export interface Project {
  id: string;
  areaId: string;
  name: string;
  description?: string;
}

export interface Task {
  id: string;
  projectId: string; // Links to a specific niche/channel
  title: string;
  isCompleted: boolean;
  timeframe: Timeframe;
  createdAt: number;
}

export interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
}

export interface AppState {
  areas: Area[];
  projects: Project[];
  tasks: Task[];
  chatHistory: Message[];
}

export type ViewMode = 'dashboard' | 'planner' | 'projects' | 'strategist';