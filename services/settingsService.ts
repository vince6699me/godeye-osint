
import { AppConfig } from "../types";

const STORAGE_KEY = 'godeye_config';

const DEFAULT_CONFIG: AppConfig = {
  mcpServerUrl: 'ws://localhost:8000/ws',
  mcpEnabled: false,
  aiProviders: [
    {
      id: 'default',
      name: 'Default Gemini (Env)',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: '', // Loaded from env in service
      model: 'gemini-2.5-flash',
      enabled: true
    }
  ],
  apiKeys: {}
};

export const settingsService = {
  getConfig: (): AppConfig => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return DEFAULT_CONFIG;
      return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
    } catch (e) {
      console.error("Failed to load settings", e);
      return DEFAULT_CONFIG;
    }
  },

  saveConfig: (config: AppConfig) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      // Dispatch a custom event to notify listeners (if we had any real-time needs)
      window.dispatchEvent(new Event('godeye-settings-changed'));
    } catch (e) {
      console.error("Failed to save settings", e);
    }
  },

  getApiKey: (serviceId: string): string | undefined => {
    const config = settingsService.getConfig();
    return config.apiKeys[serviceId];
  },

  getMCPUrl: (): string => {
    return settingsService.getConfig().mcpServerUrl;
  }
};
