
import React from 'react';
import { Loader2, CheckCircle2, XCircle, Circle } from 'lucide-react';
import { ExecutionStatus } from '../types';

interface StatusIndicatorProps {
  status?: ExecutionStatus;
  size?: number;
  showLabel?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ 
  status = 'idle', 
  size = 16,
  showLabel = false
}) => {
  const getConfig = () => {
    switch (status) {
      case 'running':
        return {
          icon: Loader2,
          color: 'text-blue-500',
          bg: 'bg-blue-500/10',
          animate: 'animate-spin',
          label: 'Running'
        };
      case 'completed':
        return {
          icon: CheckCircle2,
          color: 'text-emerald-500',
          bg: 'bg-emerald-500/10',
          animate: '',
          label: 'Completed'
        };
      case 'failed':
        return {
          icon: XCircle,
          color: 'text-red-500',
          bg: 'bg-red-500/10',
          animate: '',
          label: 'Failed'
        };
      case 'idle':
      default:
        return {
          icon: Circle,
          color: 'text-zinc-600',
          bg: 'bg-zinc-800/50',
          animate: '',
          label: 'Idle'
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-2 ${config.color}`} title={config.label}>
      <Icon size={size} className={config.animate} />
      {showLabel && (
        <span className="text-xs font-medium">{config.label}</span>
      )}
    </div>
  );
};
