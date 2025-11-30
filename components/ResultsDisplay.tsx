import React, { useState } from 'react';
import { ExecutionResult, AIAnalysisResult } from '../types';
import { analyzeOsintData } from '../services/geminiService';
import { TOOLS } from '../constants';
import { Bot, Terminal, FileJson, Loader2, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, ExternalLink, Globe } from 'lucide-react';

interface ResultsDisplayProps {
  result: ExecutionResult;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showLogs, setShowLogs] = useState(false);

  const toolDef = TOOLS.find(t => t.id === result.toolId);
  const isUsernameTool = toolDef?.category === 'username';

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const data = await analyzeOsintData(result.toolId, result.output);
      setAnalysis(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const threatColor = {
    low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const renderUsernameResults = () => {
    // Handle both structured mock data and raw Kali server output
    let accounts = [];

    if (result.output.found_accounts) {
      // Mock data format
      accounts = result.output.found_accounts;
    } else if (result.output.stdout) {
      // Raw command output - try to parse for common patterns
      const stdout = result.output.stdout;
      // For now, show raw output - could be enhanced to parse specific tool outputs
      return renderRawOutput();
    }

    return (
      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Globe size={18} className="text-primary" />
            Identified Accounts <span className="text-muted ml-2 text-sm font-normal">({accounts.length} found)</span>
          </h3>
        </div>

        {accounts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
            {accounts.map((account: any, idx: number) => (
              <div key={idx} className="bg-surface p-4 flex items-center justify-between hover:bg-zinc-800/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${account.status === 'found' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  <div>
                    <div className="font-medium text-sm text-zinc-200">{account.site}</div>
                    <div className="text-xs text-muted flex gap-2">
                       {account.category && <span className="uppercase tracking-wider text-[10px] bg-zinc-800 px-1 rounded">{account.category}</span>}
                       {account.tags && account.tags.map((tag: string) => (
                          <span key={tag} className="uppercase tracking-wider text-[10px] bg-zinc-800 px-1 rounded">{tag}</span>
                       ))}
                    </div>
                  </div>
                </div>
                {account.status === 'found' && (
                  <a
                    href={account.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:text-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-muted">
            No accounts found for this target.
          </div>
        )}
      </div>
    );
  };

  const renderRawOutput = () => {
    const output = result.output;
    const hasStdout = output.stdout && output.stdout.trim();
    const hasStderr = output.stderr && output.stderr.trim();
    const returnCode = output.return_code;
    const success = output.success;

    return (
      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Terminal size={18} className="text-primary" />
            Command Output
            <span className={`ml-2 text-xs px-2 py-1 rounded ${
              success ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {success ? 'Success' : 'Failed'} (Exit: {returnCode})
            </span>
          </h3>
        </div>

        <div className="p-4 space-y-4">
          {hasStdout && (
            <div>
              <div className="text-xs font-semibold text-emerald-400 mb-2 uppercase tracking-wider">Standard Output</div>
              <pre className="bg-black p-3 rounded font-mono text-xs text-zinc-300 whitespace-pre-wrap overflow-x-auto">
                {output.stdout}
              </pre>
            </div>
          )}

          {hasStderr && (
            <div>
              <div className="text-xs font-semibold text-red-400 mb-2 uppercase tracking-wider">Standard Error</div>
              <pre className="bg-black p-3 rounded font-mono text-xs text-red-300 whitespace-pre-wrap overflow-x-auto">
                {output.stderr}
              </pre>
            </div>
          )}

          {!hasStdout && !hasStderr && (
            <div className="text-center text-muted py-8">
              No output generated by this command.
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Status */}
      <div className="flex items-center justify-between bg-surface p-4 rounded-lg border border-border">
        <div className="flex items-center gap-3">
          {result.status === 'completed' ? (
            <CheckCircle className="text-primary" size={24} />
          ) : (
            <AlertTriangle className="text-danger" size={24} />
          )}
          <div>
            <h3 className="font-semibold text-lg">Execution {result.status}</h3>
            <p className="text-xs text-muted font-mono">{result.id}</p>
          </div>
        </div>
        <span className="text-sm text-muted font-mono">{new Date(result.timestamp).toLocaleString()}</span>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Results */}
        <div className="lg:col-span-2 space-y-6">

          {/* Specialized Views based on Category */}
          {isUsernameTool && result.output.found_accounts && renderUsernameResults()}

          {/* Raw Command Output - Always show for Kali server results */}
          {result.output.stdout !== undefined && renderRawOutput()}

          {/* JSON Output Inspector - Fallback for structured data */}
          {(!result.output.stdout && !isUsernameTool) && (
            <div className="bg-surface rounded-lg border border-border overflow-hidden">
              <div className="p-3 border-b border-border flex items-center justify-between bg-zinc-900/50">
                <div className="flex items-center gap-2 text-sm font-medium text-muted">
                  <FileJson size={16} />
                  <span>Raw Output</span>
                </div>
              </div>
              <div className="p-4 overflow-auto max-h-[300px]">
                 <pre className="text-xs font-mono text-zinc-300 whitespace-pre-wrap">
                   {JSON.stringify(result.output, null, 2)}
                 </pre>
              </div>
            </div>
          )}

          <div className="bg-surface rounded-lg border border-border overflow-hidden">
            <button 
              onClick={() => setShowLogs(!showLogs)}
              className="w-full p-3 border-b border-border flex items-center justify-between bg-zinc-900/50 hover:bg-zinc-800 transition-colors"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-muted">
                <Terminal size={16} />
                <span>Execution Logs</span>
              </div>
              {showLogs ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {showLogs && (
              <div className="p-4 bg-black font-mono text-xs space-y-1 max-h-64 overflow-y-auto">
                {result.logs.map((log, i) => (
                  <div key={i} className={log.includes('[ERROR]') ? 'text-red-400' : 'text-zinc-400'}>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: AI Analysis */}
        <div className="space-y-6">
          <div className="bg-surface rounded-lg border border-border h-full flex flex-col">
            <div className="p-4 border-b border-border flex items-center gap-2">
              <Bot className="text-primary" size={20} />
              <h3 className="font-semibold">AI Assistant</h3>
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              {!analysis ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                    <Bot size={32} />
                  </div>
                  <p className="text-sm text-muted">
                    Generate an AI-powered threat assessment of these findings using Gemini models.
                  </p>
                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-emerald-600 text-white rounded-md font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Results'
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className={`p-3 rounded border ${threatColor[analysis.threatLevel]} flex items-center justify-between`}>
                    <span className="text-sm font-bold uppercase">Threat Level</span>
                    <span className="text-sm font-bold uppercase">{analysis.threatLevel}</span>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-zinc-300 mb-2">Executive Summary</h4>
                    <p className="text-sm text-muted leading-relaxed">{analysis.summary}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-zinc-300 mb-2">Key Findings</h4>
                    <ul className="space-y-2">
                      {analysis.keyFindings.map((finding, i) => (
                        <li key={i} className="flex gap-2 text-sm text-muted">
                          <span className="text-primary mt-1">•</span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-300 mb-2">Recommendations</h4>
                    <ul className="space-y-2">
                      {analysis.recommendations.map((rec, i) => (
                        <li key={i} className="flex gap-2 text-sm text-muted">
                          <span className="text-secondary mt-1">→</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button 
                    onClick={() => setAnalysis(null)}
                    className="text-xs text-muted hover:text-white underline"
                  >
                    Reset Analysis
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
