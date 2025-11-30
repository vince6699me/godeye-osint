import React from 'react';

export type ToolCategory = 
  | 'username' 
  | 'email' 
  | 'phone' 
  | 'search' 
  | 'social' 
  | 'breach' 
  | 'darkweb'
  | 'public_records'
  | 'automation'
  | 'location';

export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean';
  required: boolean;
  description: string;
  placeholder?: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  parameters: ToolParameter[];
  version: string;
  author: string;
}

export type ExecutionStatus = 'idle' | 'running' | 'completed' | 'failed';

export interface ExecutionResult {
  id: string;
  toolId: string;
  timestamp: string;
  status: ExecutionStatus;
  input: Record<string, any>;
  output?: any; // JSON structure depending on tool
  error?: string;
  logs: string[];
}

export interface AnalysisRequest {
  toolName: string;
  results: any;
  context?: string;
}

export interface AIAnalysisResult {
  summary: string;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  keyFindings: string[];
  recommendations: string[];
}

export interface MenuItem {
  icon: React.ComponentType<any>;
  label: string;
  path: string;
  category?: ToolCategory;
}

export interface Report {
  id: string;
  title: string;
  createdAt: string;
  status: 'draft' | 'final';
  author: string;
  findings: number;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  summary?: string;
  items: ExecutionResult[];
}

export interface InvestigationCase {
  id: string;
  name: string;
  target: string;
  status: 'active' | 'closed';
  created: string;
  evidenceCount: number;
}

// --- Configuration Types ---

export interface AIProviderConfig {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  enabled: boolean;
}

export interface ExternalServiceConfig {
  id: string;
  name: string;
  description: string;
}

export interface AppConfig {
  mcpServerUrl: string;
  mcpEnabled: boolean;
  aiProviders: AIProviderConfig[];
  apiKeys: Record<string, string>; // serviceId -> key
}