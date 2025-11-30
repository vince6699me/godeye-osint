import React, { useState, useEffect } from 'react';
import { mcpClient } from '../services/mcpService';
import { generateConsolidatedReport } from '../services/geminiService';
import { ExecutionResult } from '../types';
import { FileText, Download, Printer, Bot, Clock, ChevronRight, Search, FileJson } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [history, setHistory] = useState<ExecutionResult[]>([]);
  const [selectedCase, setSelectedCase] = useState<string>('active');
  const [reportSummary, setReportSummary] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Load execution history from the service
    setHistory(mcpClient.getExecutionHistory());
  }, []);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const summary = await generateConsolidatedReport(history);
      setReportSummary(summary);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const content = `
# Godeye Investigation Report
**Date:** ${new Date().toLocaleString()}
**Evidence Count:** ${history.length}

${reportSummary ? `## Executive Summary\n${reportSummary}\n` : ''}

## Tool Execution Log

${history.map(item => `
### ${item.toolId.toUpperCase()} (${item.status})
- **Timestamp:** ${item.timestamp}
- **Input:** ${JSON.stringify(item.input)}
- **Logs:**
${item.logs.map(l => `  - ${l}`).join('\n')}
- **Output Summary:**
\`\`\`json
${JSON.stringify(item.output, null, 2)}
\`\`\`
---
`).join('\n')}
    `;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `godeye_report_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-6">
      
      {/* Sidebar: Case List (Hidden on Print) */}
      <div className="w-full md:w-80 bg-surface rounded-lg border border-border p-4 flex flex-col print:hidden h-fit">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <FileText size={20} className="text-primary" />
          Cases & Logs
        </h2>
        
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={14} />
          <input 
            type="text" 
            placeholder="Filter logs..." 
            className="w-full bg-black/20 border border-zinc-700 rounded-md py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <button 
            onClick={() => setSelectedCase('active')}
            className={`w-full text-left p-3 rounded-md border transition-all flex items-center justify-between group ${
              selectedCase === 'active' 
                ? 'bg-primary/10 border-primary text-zinc-100' 
                : 'bg-zinc-900/50 border-transparent hover:bg-zinc-800 text-muted'
            }`}
          >
            <div>
              <div className="font-medium text-sm">Active Session</div>
              <div className="text-xs opacity-70 mt-1">{history.length} events logged</div>
            </div>
            {selectedCase === 'active' && <ChevronRight size={14} className="text-primary" />}
          </button>

          <button 
            disabled
            className="w-full text-left p-3 rounded-md border border-transparent bg-zinc-900/20 text-zinc-600 cursor-not-allowed flex items-center justify-between"
          >
            <div>
              <div className="font-medium text-sm">Case #2024-001</div>
              <div className="text-xs opacity-70 mt-1">Archived • 12 events</div>
            </div>
          </button>
        </div>
      </div>

      {/* Main Report View */}
      <div className="flex-1 bg-surface rounded-lg border border-border overflow-hidden flex flex-col print:border-none print:shadow-none">
        
        {/* Toolbar (Hidden on Print) */}
        <div className="p-4 border-b border-border flex items-center justify-between bg-zinc-900/50 print:hidden">
          <div className="flex items-center gap-4">
            <h2 className="font-bold">Investigation Report</h2>
            <span className="text-xs bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full border border-emerald-500/20">
              Active
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleGenerateReport}
              disabled={isGenerating || history.length === 0}
              className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 rounded-md text-sm transition-colors disabled:opacity-50"
            >
              <Bot size={16} />
              {isGenerating ? 'Analyzing...' : 'AI Analysis'}
            </button>
            <div className="h-4 w-px bg-zinc-700 mx-1"></div>
            <button 
              onClick={handleDownloadMarkdown}
              className="p-2 hover:bg-zinc-800 rounded-md text-muted hover:text-zinc-100 transition-colors" 
              title="Download Markdown"
            >
              <Download size={18} />
            </button>
            <button 
              onClick={handlePrint}
              className="p-2 hover:bg-zinc-800 rounded-md text-muted hover:text-zinc-100 transition-colors" 
              title="Print / Save PDF"
            >
              <Printer size={18} />
            </button>
          </div>
        </div>

        {/* Printable Content */}
        <div className="flex-1 overflow-y-auto p-8 print:p-0 print:overflow-visible">
          <div className="max-w-3xl mx-auto print:max-w-none space-y-8">
            
            {/* Report Header */}
            <div className="border-b border-zinc-800 pb-6">
              <h1 className="text-3xl font-bold text-white print:text-black">OSINT Investigation Report</h1>
              <div className="mt-4 flex items-center gap-6 text-sm text-zinc-400 print:text-zinc-600">
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>Generated: {new Date().toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileJson size={16} />
                  <span>Evidence Items: {history.length}</span>
                </div>
              </div>
            </div>

            {/* AI Summary Section */}
            {reportSummary && (
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 print:bg-gray-50 print:border-gray-200">
                <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2 print:text-black">
                  <Bot size={20} />
                  Executive Summary
                </h3>
                <div className="prose prose-invert prose-sm max-w-none print:prose-gray whitespace-pre-line">
                  {reportSummary}
                </div>
              </div>
            )}

            {/* Evidence Timeline */}
            <div>
              <h3 className="text-lg font-bold text-white mb-6 print:text-black">Collected Evidence</h3>
              
              {history.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-zinc-800 rounded-lg text-muted">
                  No execution data found in this session. Run tools to populate report.
                </div>
              ) : (
                <div className="space-y-8">
                  {history.map((item, idx) => (
                    <div key={item.id} className="relative pl-6 border-l-2 border-zinc-800 pb-8 last:pb-0 print:border-gray-300">
                      <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-surface border-2 border-primary"></div>
                      
                      <div className="mb-2 flex items-baseline justify-between">
                        <h4 className="font-bold text-lg text-zinc-200 print:text-black capitalize">
                          {item.toolId} Execution
                        </h4>
                        <span className="text-xs font-mono text-muted print:text-gray-500">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </span>
                      </div>

                      <div className="bg-black/30 rounded border border-zinc-800 p-4 font-mono text-xs text-zinc-400 overflow-x-auto print:bg-white print:border-gray-300 print:text-black">
                        <div className="mb-2 text-primary print:text-blue-600">
                           $ god-eye run {item.toolId} --params {JSON.stringify(item.input)}
                        </div>
                        <pre className="whitespace-pre-wrap">
                          {JSON.stringify(item.output, null, 2)}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-12 border-t border-zinc-800 text-center text-xs text-muted print:text-gray-500">
              <p>CONFIDENTIAL - FOR AUTHORIZED USE ONLY</p>
              <p>Generated by Godeye OSINT Framework</p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};