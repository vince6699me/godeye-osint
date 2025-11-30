

import React, { useState, useEffect } from 'react';
import { mcpClient } from '../services/mcpService';
import { ExecutionResult, ToolDefinition } from '../types';
import { TOOLS } from '../constants';
import { Globe3D } from '../components/Globe3D';
import { MapPin, Target, Search, RotateCcw, Crosshair } from 'lucide-react';

export const LocationPage: React.FC = () => {
  const [markers, setMarkers] = useState<{ location: [number, number]; size: number }[]>([]);
  const [selectedTool, setSelectedTool] = useState<ToolDefinition>(TOOLS.find(t => t.id === 'ip_geolocation')!);
  const [inputVal, setInputVal] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeTargets, setActiveTargets] = useState<any[]>([]);

  useEffect(() => {
    updateMarkersFromHistory();
  }, []);

  const updateMarkersFromHistory = () => {
    const history = mcpClient.getExecutionHistory();
    const newMarkers: { location: [number, number]; size: number }[] = [];
    const targets: any[] = [];

    history.forEach(result => {
      // Check for results that have generic location object { lat, lon }
      // This matches the structure in generateIpGeoResults and generateAddressResults
      if (result.output && result.output.location && result.output.location.lat) {
        newMarkers.push({
          location: [result.output.location.lat, result.output.location.lon],
          size: 0.05
        });
        targets.push({
          id: result.id,
          type: result.toolId,
          query: result.input.ip || result.input.address || result.input.hostname || result.input.target,
          lat: result.output.location.lat,
          lon: result.output.location.lon,
          desc: result.output.city ? `${result.output.city}, ${result.output.countryCode}` : 'Unknown Location'
        });
      }
    });

    setMarkers(newMarkers);
    setActiveTargets(targets);
  };

  const handleExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunning(true);
    
    try {
      // Dynamic param name based on tool
      const paramName = selectedTool.parameters[0].name;
      const params = { [paramName]: inputVal };
      
      await mcpClient.executeTool(selectedTool.id, params);
      updateMarkersFromHistory();
      setInputVal('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      
      {/* Top Section: Globe Visualization */}
      <div className="flex-1 bg-surface border border-border rounded-lg relative overflow-hidden shadow-2xl mb-6 min-h-[400px]">
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2 pointer-events-none">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-mono text-emerald-500 tracking-wider">LIVE FEED CONNECTED</span>
        </div>
        
        <Globe3D markers={markers} />
        
        {/* Overlay Stats */}
        <div className="absolute top-4 right-4 z-10 bg-black/50 backdrop-blur-sm p-4 rounded border border-zinc-800 text-right pointer-events-none">
          <div className="text-2xl font-bold text-white font-mono">{markers.length}</div>
          <div className="text-xs text-muted uppercase tracking-wider">Active Targets</div>
        </div>
      </div>

      {/* Bottom Section: Controls & Targets */}
      <div className="h-64 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Tool Execution Panel */}
        <div className="bg-surface rounded-lg border border-border p-5 flex flex-col justify-center">
           <h3 className="text-sm font-semibold uppercase tracking-wider text-muted mb-4 flex items-center gap-2">
             <Crosshair size={16} />
             Find Target Location
           </h3>
           
           <div className="flex gap-2 mb-4">
             <button 
                onClick={() => setSelectedTool(TOOLS.find(t => t.id === 'ip_geolocation')!)}
                className={`flex-1 text-xs py-2 rounded border transition-colors ${selectedTool.id === 'ip_geolocation' ? 'bg-primary/20 border-primary text-primary' : 'border-zinc-700 text-zinc-500 hover:bg-zinc-800'}`}
             >
               IP Lookup
             </button>
             <button 
                onClick={() => setSelectedTool(TOOLS.find(t => t.id === 'address_lookup')!)}
                className={`flex-1 text-xs py-2 rounded border transition-colors ${selectedTool.id === 'address_lookup' ? 'bg-primary/20 border-primary text-primary' : 'border-zinc-700 text-zinc-500 hover:bg-zinc-800'}`}
             >
               Address
             </button>
             <button 
                onClick={() => setSelectedTool(TOOLS.find(t => t.id === 'hostname_lookup')!)}
                className={`flex-1 text-xs py-2 rounded border transition-colors ${selectedTool.id === 'hostname_lookup' ? 'bg-primary/20 border-primary text-primary' : 'border-zinc-700 text-zinc-500 hover:bg-zinc-800'}`}
             >
               Hostname
             </button>
           </div>

           <form onSubmit={handleExecute} className="flex gap-2">
             <input 
               type="text" 
               value={inputVal}
               onChange={(e) => setInputVal(e.target.value)}
               placeholder={selectedTool.parameters[0].placeholder}
               className="flex-1 bg-black/20 border border-zinc-700 rounded px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
               required
             />
             <button 
               disabled={isRunning}
               className="bg-primary hover:bg-emerald-600 text-white px-4 py-2 rounded transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium text-sm"
             >
               {isRunning ? <RotateCcw className="animate-spin" size={16} /> : <Search size={16} />}
               {isRunning ? 'Running' : 'Search'}
             </button>
           </form>
           <p className="text-[10px] text-zinc-600 mt-3 text-center">
             {selectedTool.description}
           </p>
        </div>

        {/* Target List */}
        <div className="md:col-span-2 bg-surface rounded-lg border border-border overflow-hidden flex flex-col">
          <div className="p-3 border-b border-border bg-zinc-900/50">
             <h3 className="text-sm font-semibold text-muted flex items-center gap-2">
               <Target size={16} />
               Identified Locations
             </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {activeTargets.length === 0 ? (
               <div className="h-full flex items-center justify-center text-xs text-muted">
                 No location data found in current session.
               </div>
            ) : (
              activeTargets.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded hover:bg-zinc-800 transition-colors border border-transparent hover:border-zinc-700 group cursor-default">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-full">
                      <MapPin size={14} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-zinc-200">{t.query}</div>
                      <div className="text-xs text-muted font-mono">{t.lat.toFixed(4)}, {t.lon.toFixed(4)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-zinc-400">{t.desc}</div>
                    <div className="text-[10px] text-zinc-600 uppercase mt-0.5">{t.type}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
