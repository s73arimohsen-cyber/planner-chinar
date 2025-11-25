import React from 'react';
import { ScheduleBlock, ScheduleType } from '../types';
import { ClockIcon, CoffeeIcon, BriefcaseIcon, SparklesIcon } from './Icons';

interface TimelineProps {
  schedule: ScheduleBlock[];
}

const getIcon = (type: ScheduleType) => {
  switch (type) {
    case ScheduleType.BREAK: return <CoffeeIcon className="w-5 h-5 text-amber-600" />;
    case ScheduleType.WORK: return <BriefcaseIcon className="w-5 h-5 text-indigo-600" />;
    case ScheduleType.ROUTINE: return <ClockIcon className="w-5 h-5 text-slate-600" />;
    default: return <SparklesIcon className="w-5 h-5 text-purple-600" />;
  }
};

const getTypeStyles = (type: ScheduleType) => {
  switch (type) {
    case ScheduleType.BREAK: return 'bg-amber-50 border-amber-200';
    case ScheduleType.WORK: return 'bg-white border-indigo-100 shadow-sm';
    case ScheduleType.ROUTINE: return 'bg-slate-50 border-slate-200';
    default: return 'bg-purple-50 border-purple-200';
  }
};

export const Timeline: React.FC<TimelineProps> = ({ schedule }) => {
  if (schedule.length === 0) return null;

  return (
    <div className="relative pl-8 border-l-2 border-indigo-100 space-y-8">
      {schedule.map((block, index) => (
        <div key={index} className="relative">
          {/* Dot on timeline */}
          <div className="absolute -left-[39px] top-4 w-5 h-5 rounded-full bg-white border-4 border-indigo-200 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
          </div>
          
          {/* Card */}
          <div className={`p-4 rounded-xl border ${getTypeStyles(block.type)} transition-all hover:scale-[1.01]`}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                 <div className="p-1.5 rounded-lg bg-white/60">
                    {getIcon(block.type)}
                 </div>
                 <span className="font-semibold text-slate-800">{block.activity}</span>
              </div>
              <span className="text-xs font-mono font-medium text-slate-500 bg-white/50 px-2 py-1 rounded">
                {block.startTime} - {block.endTime}
              </span>
            </div>
            {block.description && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {block.description}
              </p>
            )}
             <div className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-400">
              {block.type}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};