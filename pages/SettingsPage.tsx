
import React, { useState, useEffect } from 'react';
import { settingsService } from '../services/settingsService';
import { AppConfig, AIProviderConfig } from '../types';
import { SUPPORTED_EXTERNAL_APIS } from '../constants';
import {
  Server,
  Bot,
  Key,
  Save,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Shield,
  Eye,
  EyeOff,
  RefreshCw
} from 'lucide-react';
import { mcpClient } from '../services/mcpService';

export const SettingsPage: React.FC = () => {
  // Initialize with safe default in case local storage is empty or malformed
  const [config, setConfig] = useState<AppConfig>(() => settingsService.getConfig());
  const [activeTab, setActiveTab] = useState<'connections' | 'ai' | 'api_vault'>('connections');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const [testConnectionStatus, setTestConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [availableTools, setAvailableTools] = useState<any>(null);
  const [availableModels, setAvailableModels] = useState<Record<string, string[]>>({});
  const [refreshingModels, setRefreshingModels] = useState<Record<string, boolean>>({});

  // Load config on mount
  useEffect(() => {
    setConfig(settingsService.getConfig());
  }, []);

  const handleSave = () => {
    setSaveStatus('saving');
    settingsService.saveConfig(config);
    setTimeout(() => setSaveStatus('saved'), 800);
    setTimeout(() => setSaveStatus('idle'), 3000);
  };

  const handleTestMCP = async () => {
    setTestConnectionStatus('testing');
    setAvailableTools(null);
    console.log('Testing MCP connection...');

    try {
      // Temporarily save to test this specific URL
      settingsService.saveConfig(config);
      const success = await mcpClient.connect();
      console.log('MCP connect result:', success);

      if (success) {
        // Fetch available tools from health endpoint
        try {
          console.log('Fetching health endpoint...');
          const healthResponse = await fetch('http://localhost:5000/health');
          console.log('Health response status:', healthResponse.status);

          if (healthResponse.ok) {
            const healthData = await healthResponse.json();
            console.log('Health data received:', healthData);
            setAvailableTools(healthData);
          } else {
            console.error('Health endpoint returned error:', healthResponse.status);
          }
        } catch (healthError) {
          console.error('Could not fetch available tools:', healthError);
        }
      }

      setTestConnectionStatus(success ? 'success' : 'failed');
    } catch (e) {
      console.error('MCP test failed:', e);
      setTestConnectionStatus('failed');
    }
  };

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const updateApiKey = (id: string, value: string) => {
    setConfig(prev => ({
      ...prev,
      apiKeys: { ...prev.apiKeys, [id]: value }
    }));
  };

  const addAIProvider = () => {
    const newProvider: AIProviderConfig = {
      id: crypto.randomUUID(),
      name: 'New Provider',
      baseUrl: 'https://api.openai.com/v1',
      apiKey: '',
      model: 'gpt-3.5-turbo',
      enabled: true
    };
    setConfig(prev => ({ ...prev, aiProviders: [...(prev.aiProviders || []), newProvider] }));
  };

  const updateAIProvider = (id: string, field: keyof AIProviderConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      aiProviders: (prev.aiProviders || []).map(p => p.id === id ? { ...p, [field]: value } : p)
    }));

    // Auto-refresh models when API key or base URL changes
    if (field === 'apiKey' || field === 'baseUrl') {
      const updatedProvider = config.aiProviders?.find(p => p.id === id);
      if (updatedProvider) {
        const newProvider = { ...updatedProvider, [field]: value };
        if (newProvider.apiKey && newProvider.baseUrl) {
          // Small delay to avoid too many requests while typing
          setTimeout(() => refreshModels(newProvider, true), 1000);
        }
      }
    }
  };

  const removeAIProvider = (id: string) => {
    setConfig(prev => ({
      ...prev,
      aiProviders: (prev.aiProviders || []).filter(p => p.id !== id)
    }));
  };

  const refreshModels = async (provider: AIProviderConfig, silent: boolean = false) => {
    if (!provider.apiKey || !provider.baseUrl) {
      if (!silent) alert('Please configure API Key and Base URL first');
      return;
    }

    setRefreshingModels(prev => ({ ...prev, [provider.id]: true }));

    try {
      const response = await fetch(`${provider.baseUrl}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${provider.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Handle different API response formats
      let models: string[] = [];
      if (data.data && Array.isArray(data.data)) {
        // OpenAI format
        models = data.data.map((model: any) => model.id);
      } else if (data.models && Array.isArray(data.models)) {
        // Alternative format
        models = data.models;
      } else if (Array.isArray(data)) {
        // Direct array format
        models = data;
      }

      setAvailableModels(prev => ({ ...prev, [provider.id]: models }));

      // Auto-select first available model if current model is not in the list
      if (models.length > 0 && !models.includes(provider.model)) {
        updateAIProvider(provider.id, 'model', models[0]);
      }

    } catch (error) {
      console.error('Failed to fetch models:', error);
      if (!silent) alert(`Failed to load models: ${error.message}`);
    } finally {
      setRefreshingModels(prev => ({ ...prev, [provider.id]: false }));
    }
  };

  // Safe guards
  const safeAiProviders = config.aiProviders || [];
  const safeApiKeys = config.apiKeys || {};

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">Settings & Configuration</h2>
          <p className="text-muted">Manage system connections, AI models, and external API credentials.</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2 bg-primary hover:bg-emerald-600 text-white font-medium rounded-md transition-all shadow-lg shadow-primary/20"
        >
          {saveStatus === 'saved' ? <CheckCircle size={18} /> : <Save size={18} />}
          {saveStatus === 'saved' ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Navigation Tabs */}
        <div className="space-y-2">
          <button
            onClick={() => setActiveTab('connections')}
            className={`w-full text-left px-4 py-3 rounded-md flex items-center gap-3 transition-colors ${
              activeTab === 'connections' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Server size={18} />
            <span className="font-medium">Connections</span>
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`w-full text-left px-4 py-3 rounded-md flex items-center gap-3 transition-colors ${
              activeTab === 'ai' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Bot size={18} />
            <span className="font-medium">AI & Intelligence</span>
          </button>
          <button
            onClick={() => setActiveTab('api_vault')}
            className={`w-full text-left px-4 py-3 rounded-md flex items-center gap-3 transition-colors ${
              activeTab === 'api_vault' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Key size={18} />
            <span className="font-medium">API Vault</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3 bg-surface rounded-lg border border-border p-6 min-h-[500px]">
          
          {/* TAB: Connections */}
          {activeTab === 'connections' && (
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                  <Server className="text-primary" size={20} />
                  MCP Server Configuration
                </h3>
                <p className="text-sm text-muted mb-6">
                  Configure the connection to your local Kali Linux MCP server instance. This bridge enables the web interface to execute command-line tools securely.
                </p>
                
                <div className="space-y-4 max-w-xl">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Server URL (WebSocket / HTTP)</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={config.mcpServerUrl || ''}
                        onChange={(e) => setConfig({...config, mcpServerUrl: e.target.value})}
                        className="flex-1 bg-black/20 border border-zinc-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary"
                        placeholder="ws://localhost:8000/ws"
                      />
                      <button 
                        onClick={handleTestMCP}
                        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-md text-sm font-medium text-zinc-200 transition-colors"
                      >
                        {testConnectionStatus === 'testing' ? 'Testing...' : 'Test Connection'}
                      </button>
                    </div>
                    {testConnectionStatus === 'success' && (
                      <div className="space-y-3">
                        <p className="text-xs text-emerald-500 flex items-center gap-1">
                          <CheckCircle size={12} /> Connection established successfully
                        </p>
                        {availableTools && (
                          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-md p-3">
                            <h4 className="text-sm font-semibold text-emerald-400 mb-2">Available Tools</h4>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {Object.entries(availableTools.tools_status || {}).map(([tool, available]: [string, any]) => (
                                <div key={tool} className={`flex items-center gap-2 ${available ? 'text-emerald-300' : 'text-zinc-500'}`}>
                                  <div className={`w-1.5 h-1.5 rounded-full ${available ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
                                  <span className="font-mono">{tool}</span>
                                </div>
                              ))}
                            </div>
                            <p className="text-xs text-emerald-400/70 mt-2">
                              {availableTools.all_essential_tools_available
                                ? 'All essential tools are available'
                                : 'Some tools may not be installed'
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                    {testConnectionStatus === 'failed' && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle size={12} /> Connection failed. Ensure the MCP server is running.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-zinc-900/50 rounded-md border border-zinc-800">
                     <Shield size={24} className="text-zinc-500" />
                     <div>
                       <h4 className="text-sm font-medium text-zinc-300">Security Mode</h4>
                       <p className="text-xs text-muted">Strict origin checking is enabled. Only allow connections from localhost.</p>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: AI Models */}
          {activeTab === 'ai' && (
            <div className="space-y-8">
               <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-1">
                    <Bot className="text-primary" size={20} />
                    LLM Providers
                  </h3>
                  <p className="text-sm text-muted">
                    Configure OpenAI-compatible endpoints for intelligence analysis.
                  </p>
                </div>
                <button 
                  onClick={addAIProvider}
                  className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-md text-xs font-medium text-zinc-200"
                >
                  <Plus size={14} /> Add Provider
                </button>
              </div>

              <div className="space-y-6">
                {safeAiProviders.map((provider) => (
                  <div key={provider.id} className="bg-zinc-900/30 border border-zinc-800 rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${provider.enabled ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
                         <input 
                           type="text" 
                           value={provider.name}
                           onChange={(e) => updateAIProvider(provider.id, 'name', e.target.value)}
                           className="bg-transparent border-none text-sm font-bold focus:ring-0 p-0 text-zinc-200"
                         />
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                           onClick={() => updateAIProvider(provider.id, 'enabled', !provider.enabled)}
                           className={`text-xs px-2 py-1 rounded ${provider.enabled ? 'bg-emerald-500/20 text-emerald-500' : 'bg-zinc-800 text-zinc-500'}`}
                        >
                          {provider.enabled ? 'Active' : 'Disabled'}
                        </button>
                        <button 
                          onClick={() => removeAIProvider(provider.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs text-muted">Base URL</label>
                        <input
                           type="text"
                           value={provider.baseUrl}
                           onChange={(e) => updateAIProvider(provider.id, 'baseUrl', e.target.value)}
                           className="w-full bg-black/20 border border-zinc-700 rounded px-2 py-1.5 text-xs focus:border-primary focus:outline-none"
                           placeholder="https://api.openai.com/v1"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted">API Key</label>
                        <input
                           type="password"
                           value={provider.apiKey}
                           onChange={(e) => updateAIProvider(provider.id, 'apiKey', e.target.value)}
                           className="w-full bg-black/20 border border-zinc-700 rounded px-2 py-1.5 text-xs focus:border-primary focus:outline-none"
                           placeholder="sk-..."
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted">Model Selection</label>
                        <select
                           value={provider.model}
                           onChange={(e) => updateAIProvider(provider.id, 'model', e.target.value)}
                           className="w-full bg-black/20 border border-zinc-700 rounded px-2 py-1.5 text-xs focus:border-primary focus:outline-none"
                        >
                          {availableModels[provider.id] && availableModels[provider.id].length > 0 ? (
                            availableModels[provider.id].map((model) => (
                              <option key={model} value={model} className="bg-zinc-900 text-zinc-200">
                                {model}
                              </option>
                            ))
                          ) : (
                            <option value={provider.model} className="bg-zinc-900 text-zinc-200">
                              {provider.model || 'No models loaded'}
                            </option>
                          )}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted">Available Models</label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => refreshModels(provider)}
                            disabled={refreshingModels[provider.id]}
                            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-xs font-medium text-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <RefreshCw size={12} className={refreshingModels[provider.id] ? 'animate-spin' : ''} />
                            {refreshingModels[provider.id] ? 'Loading...' : 'Refresh'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {availableModels[provider.id] && availableModels[provider.id].length > 0 && (
                      <div className="space-y-2">
                        <label className="text-xs text-muted">Available Models ({availableModels[provider.id].length})</label>
                        <div className="max-h-32 overflow-y-auto bg-black/20 border border-zinc-700 rounded p-2">
                          <div className="grid grid-cols-2 gap-1 text-xs">
                            {availableModels[provider.id].map((model, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-zinc-300">
                                <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                <span className="font-mono truncate">{model}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {safeAiProviders.length === 0 && (
                   <div className="text-center py-8 text-muted text-sm border-2 border-dashed border-zinc-800 rounded-lg">
                     No custom AI providers configured. Using default environment variables.
                   </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: API Vault */}
          {activeTab === 'api_vault' && (
            <div className="space-y-8">
               <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-1">
                  <Key className="text-primary" size={20} />
                  External Tool API Keys
                </h3>
                <p className="text-sm text-muted">
                  Securely store API keys for external OSINT services (Shodan, VirusTotal, etc.).
                  These keys are stored locally and sent to the backend only when executing the respective tool.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SUPPORTED_EXTERNAL_APIS.map((api) => (
                  <div key={api.id} className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg flex flex-col gap-3">
                    <div className="flex items-start justify-between">
                       <div>
                         <h4 className="font-medium text-sm text-zinc-200">{api.name}</h4>
                         <p className="text-xs text-muted">{api.description}</p>
                       </div>
                    </div>
                    
                    <div className="relative">
                      <input
                        type={visibleKeys[api.id] ? "text" : "password"}
                        value={safeApiKeys[api.id] || ''}
                        onChange={(e) => updateApiKey(api.id, e.target.value)}
                        placeholder={`Enter ${api.name} API Key`}
                        className="w-full bg-black/20 border border-zinc-700 rounded-md py-1.5 pl-3 pr-8 text-sm focus:border-primary focus:outline-none"
                      />
                      <button 
                        onClick={() => toggleKeyVisibility(api.id)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      >
                        {visibleKeys[api.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
