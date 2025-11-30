
import React from 'react';
import { ToolDefinition, ExecutionStatus } from '../types';
import { StatusIndicator } from './StatusIndicator';
import { ChevronRight } from 'lucide-react';

interface ToolCardProps {
  tool: ToolDefinition;
  isSelected: boolean;
  latestStatus?: ExecutionStatus;
  onClick: () => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({ 
  tool, 
  isSelected, 
  latestStatus = 'idle', 
  onClick 
}) => {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 rounded-lg border transition-all group relative overflow-hidden ${
        isSelected
          ? 'bg-primary/10 border-primary text-primary shadow-sm'
          : 'bg-surface border-border hover:bg-zinc-800 hover:border-zinc-700 text-zinc-400'
      }`}
    >
      <div className="flex items-start justify-between mb-1">
        <div className="font-medium truncate pr-2">{tool.name}</div>
        <StatusIndicator status={latestStatus} size={14} />
      </div>
      
      <div className={`text-xs line-clamp-2 ${isSelected ? 'text-primary/70' : 'text-zinc-500'}`}>
        {tool.description}
      </div>

      {isSelected && (
        <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary"></div>
      )}
    </button>
  );
};
