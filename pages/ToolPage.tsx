
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ToolCategory, ToolDefinition, ExecutionResult, ExecutionStatus } from '../types';
import { TOOLS, CATEGORY_ICONS, CATEGORY_LABELS } from '../constants';
import { mcpClient } from '../services/mcpService';
import { Play, RotateCcw, Info, Search } from 'lucide-react';
import { ResultsDisplay } from '../components/ResultsDisplay';
import { ToolCard } from '../components/ToolCard';
import { StatusIndicator } from '../components/StatusIndicator';

export const ToolPage: React.FC = () => {
  const { category } = useParams<{ category: ToolCategory }>();
  const [selectedTool, setSelectedTool] = useState<ToolDefinition | null>(null);
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [toolStatuses, setToolStatuses] = useState<Record<string, ExecutionStatus>>({});
  const [searchQuery, setSearchQuery] = useState('');

  // Filter tools for this category
  const categoryTools = TOOLS.filter(t => t.category === category);

  // Apply search filter
  const filteredTools = categoryTools.filter(tool => 
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    tool.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const loadToolStatuses = () => {
    const history = mcpClient.getExecutionHistory();
    const statuses: Record<string, ExecutionStatus> = {};
    
    categoryTools.forEach(tool => {
      // Find latest execution for this tool
      const lastRun = history.find(h => h.toolId === tool.id);
      if (lastRun) {
        statuses[tool.id] = lastRun.status;
      } else {
        statuses[tool.id] = 'idle';
      }
    });
    setToolStatuses(statuses);
  };

  useEffect(() => {
    // Reset state when category changes
    if (categoryTools.length > 0) {
      setSelectedTool(categoryTools[0]);
    } else {
      setSelectedTool(null);
    }
    setFormValues({});
    setExecutionResult(null);
    setSearchQuery('');
    loadToolStatuses();
  }, [category]);

  const handleExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTool) return;

    setIsRunning(true);
    setExecutionResult(null);
    
    // Update local status immediately
    setToolStatuses(prev => ({ ...prev, [selectedTool.id]: 'running' }));

    try {
      const result = await mcpClient.executeTool(selectedTool.id, formValues);
      setExecutionResult(result);
      setToolStatuses(prev => ({ ...prev, [selectedTool.id]: result.status }));
    } catch (error) {
      console.error("Execution error", error);
      setToolStatuses(prev => ({ ...prev, [selectedTool.id]: 'failed' }));
    } finally {
      setIsRunning(false);
    }
  };

  if (!category || !CATEGORY_LABELS[category]) {
    return <div className="p-10 text-center text-muted">Category not found</div>;
  }

  const Icon = CATEGORY_ICONS[category];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header for Category */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-lg bg-surface border border-border flex items-center justify-center text-primary shadow-lg shadow-primary/5">
          <Icon size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold">{CATEGORY_LABELS[category]}</h2>
          <p className="text-muted">Select a tool to begin your investigation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Tool Selector */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Available Tools</h3>
            <span className="text-[10px] text-zinc-600 bg-zinc-900 px-1.5 py-0.5 rounded">{filteredTools.length}</span>
          </div>

          {/* Search Bar */}
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-primary transition-colors" size={14} />
            <input 
              type="text" 
              placeholder="Filter tools..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-zinc-800 rounded-md py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-zinc-600 text-zinc-300"
            />
          </div>
          
          <div className="space-y-2">
            {filteredTools.map(tool => (
              <ToolCard 
                key={tool.id}
                tool={tool}
                isSelected={selectedTool?.id === tool.id}
                latestStatus={toolStatuses[tool.id]}
                onClick={() => {
                  setSelectedTool(tool);
                  setFormValues({});
                  setExecutionResult(null);
                }}
              />
            ))}
            {filteredTools.length === 0 && searchQuery && (
              <div className="text-sm text-muted italic text-center py-8 border border-dashed border-zinc-800 rounded-lg">
                No tools match "{searchQuery}"
              </div>
            )}
            {categoryTools.length === 0 && (
              <div className="text-sm text-muted italic">No tools configured for this category yet.</div>
            )}
          </div>
        </div>

        {/* Configuration & Execution Area */}
        <div className="md:col-span-3 space-y-6">
          {selectedTool ? (
            <>
              {/* Config Panel */}
              <div className="bg-surface rounded-lg border border-border p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                  <Icon size={120} />
                </div>

                <div className="flex items-center justify-between mb-6 relative">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        {selectedTool.name} 
                        <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded text-muted">v{selectedTool.version}</span>
                      </h3>
                      {toolStatuses[selectedTool.id] && toolStatuses[selectedTool.id] !== 'idle' && (
                         <div className="bg-zinc-900/80 px-2 py-1 rounded border border-zinc-800">
                           <StatusIndicator status={toolStatuses[selectedTool.id]} size={12} showLabel />
                         </div>
                      )}
                    </div>
                    <p className="text-sm text-muted mt-1 max-w-lg">{selectedTool.description}</p>
                  </div>
                  <a href="#" className="text-zinc-500 hover:text-primary transition-colors z-10">
                    <Info size={18} />
                  </a>
                </div>

                <form onSubmit={handleExecute} className="space-y-6 relative">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {selectedTool.parameters.map(param => (
                      <div key={param.name} className="space-y-2">
                        <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                          {param.name}
                          {param.required && <span className="text-danger">*</span>}
                        </label>
                        <input
                          type={param.type === 'number' ? 'number' : 'text'}
                          className="w-full bg-black/20 border border-zinc-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-zinc-600"
                          placeholder={param.placeholder}
                          required={param.required}
                          value={formValues[param.name] || ''}
                          onChange={(e) => setFormValues({...formValues, [param.name]: e.target.value})}
                        />
                        <p className="text-xs text-zinc-500">{param.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={isRunning}
                      className="flex items-center gap-2 px-6 py-2 bg-primary hover:bg-emerald-600 text-white font-medium rounded-md transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isRunning ? (
                        <>
                          <RotateCcw className="animate-spin" size={18} />
                          Running...
                        </>
                      ) : (
                        <>
                          <Play size={18} />
                          Execute Tool
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormValues({})}
                      className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors"
                    >
                      Clear Parameters
                    </button>
                  </div>
                </form>
              </div>

              {/* Results Area */}
              {executionResult && (
                <ResultsDisplay result={executionResult} />
              )}
            </>
          ) : (
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-zinc-800 rounded-lg text-muted">
              Select a tool to configure parameters
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
