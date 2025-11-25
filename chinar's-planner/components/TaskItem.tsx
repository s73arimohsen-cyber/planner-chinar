import React from 'react';
import { Task, TaskPriority } from '../types';
import { TrashIcon, CheckCircleIcon } from './Icons';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const priorityColors = {
  [TaskPriority.HIGH]: 'bg-red-100 text-red-700 border-red-200',
  [TaskPriority.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
  [TaskPriority.LOW]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete }) => {
  return (
    <div className={`group flex items-center justify-between p-3 mb-2 rounded-lg border transition-all duration-200 ${task.completed ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-100'}`}>
      <div className="flex items-center gap-3 overflow-hidden">
        <button 
          onClick={() => onToggle(task.id)}
          className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300 text-transparent hover:border-indigo-400'}`}
        >
          <CheckCircleIcon className="w-3.5 h-3.5" />
        </button>
        <span className={`truncate font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
          {task.title}
        </span>
      </div>
      
      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
        <button 
          onClick={() => onDelete(task.id)}
          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="Delete task"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};