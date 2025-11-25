import React, { useState, useEffect, useCallback } from 'react';
import { Task, TaskPriority, DayPlan, UserPreferences, ScheduleBlock } from './types';
import { generateDayPlan } from './services/geminiService';
import { TaskItem } from './components/TaskItem';
import { Timeline } from './components/Timeline';
import { PlusIcon, SparklesIcon } from './components/Icons';

const DEFAULT_PREFS: UserPreferences = {
  startTime: '09:00 AM',
  endTime: '06:00 PM',
  includeBreaks: true,
  focus: ''
};

export default function App() {
  // State
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('daycraft_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [dayPlan, setDayPlan] = useState<DayPlan | null>(() => {
    const saved = localStorage.getItem('daycraft_plan');
    return saved ? JSON.parse(saved) : null;
  });

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFS);
  const [error, setError] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('daycraft_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (dayPlan) {
      localStorage.setItem('daycraft_plan', JSON.stringify(dayPlan));
    }
  }, [dayPlan]);

  // Handlers
  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: newTaskTitle.trim(),
      priority: newTaskPriority,
      completed: false
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleGeneratePlan = async () => {
    if (tasks.filter(t => !t.completed).length === 0) {
      setError("Add some incomplete tasks first!");
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const plan = await generateDayPlan(tasks, prefs);
      setDayPlan(plan);
    } catch (err) {
      setError("Failed to generate plan. Please try again.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const incompleteTasksCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
               <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              DayCraft AI
            </h1>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input & Task List */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Preferences Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Daily Context</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Start Time</label>
                  <input 
                    type="text" 
                    value={prefs.startTime}
                    onChange={e => setPrefs({...prefs, startTime: e.target.value})}
                    className="w-full text-sm border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">End Time</label>
                  <input 
                    type="text" 
                    value={prefs.endTime}
                    onChange={e => setPrefs({...prefs, endTime: e.target.value})}
                    className="w-full text-sm border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="mb-4">
                 <label className="block text-xs font-medium text-slate-500 mb-1">Main Focus (Optional)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Deep work, Meetings, Learning..."
                    value={prefs.focus}
                    onChange={e => setPrefs({...prefs, focus: e.target.value})}
                    className="w-full text-sm border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
              </div>
            </div>

            {/* Task Input */}
            <form onSubmit={addTask} className="bg-white rounded-xl shadow-sm border border-slate-200 p-2 flex gap-2 items-center focus-within:ring-2 focus-within:ring-indigo-500/20 transition-shadow">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a new task..."
                className="flex-1 border-none bg-transparent focus:ring-0 text-slate-700 placeholder:text-slate-400"
              />
              <select
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                className="text-xs bg-slate-50 border-none rounded-md py-2 pl-2 pr-6 focus:ring-0 text-slate-600 font-medium cursor-pointer hover:bg-slate-100"
              >
                {Object.values(TaskPriority).map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <button 
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-2 rounded-lg transition-colors"
              >
                <PlusIcon className="w-5 h-5" />
              </button>
            </form>

            {/* Task List */}
            <div>
              <div className="flex justify-between items-baseline mb-3 px-1">
                <h2 className="text-lg font-bold text-slate-800">Inbox</h2>
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{incompleteTasksCount} remaining</span>
              </div>
              
              {tasks.length === 0 ? (
                <div className="text-center py-10 px-4 border-2 border-dashed border-slate-200 rounded-xl">
                  <p className="text-slate-400 text-sm">No tasks yet. Add items to your inbox to get started.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {tasks.map(task => (
                    <TaskItem 
                      key={task.id} 
                      task={task} 
                      onToggle={toggleTask} 
                      onDelete={deleteTask} 
                    />
                  ))}
                </div>
              )}
            </div>
            
            {/* Generate Button */}
             <div className="sticky bottom-4 pt-4">
              {error && (
                <div className="mb-3 p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg animate-pulse">
                  {error}
                </div>
              )}
              <button
                onClick={handleGeneratePlan}
                disabled={isGenerating || incompleteTasksCount === 0}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Crafting Schedule...</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-4 h-4 text-indigo-300" />
                    <span>Generate Day Plan</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Right Column: The Plan */}
          <div className="lg:col-span-7">
            <div className="bg-white min-h-[600px] rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              {!dayPlan ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-60">
                  <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-2">
                    <SparklesIcon className="w-10 h-10 text-indigo-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-700">Ready to Plan?</h3>
                  <p className="text-slate-500 max-w-xs">
                    Add your tasks on the left and click "Generate Day Plan" to let Gemini organize your day efficiently.
                  </p>
                </div>
              ) : (
                <div className="animate-fade-in">
                  <div className="mb-8">
                     <h2 className="text-2xl font-bold text-slate-800 mb-2">Your Daily Plan</h2>
                     <p className="text-indigo-600 font-medium text-lg leading-relaxed italic">
                      "{dayPlan.summary}"
                     </p>
                  </div>
                  
                  <Timeline schedule={dayPlan.schedule} />

                  <div className="mt-8 pt-6 border-t border-slate-100 flex justify-center">
                    <button 
                       onClick={() => setDayPlan(null)}
                       className="text-sm text-slate-400 hover:text-indigo-600 transition-colors"
                    >
                      Clear Plan & Start Over
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}