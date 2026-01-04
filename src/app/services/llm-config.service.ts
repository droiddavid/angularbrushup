import { Injectable, signal } from '@angular/core';

export interface LLMProvider {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'google' | 'local' | 'azure';
  enabled: boolean;
}

export interface LLMConfig {
  provider: string; // ID of selected provider
  apiKey?: string;
  endpoint?: string; // For local models or custom endpoints
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

const DEFAULT_PROVIDERS: LLMProvider[] = [
  { id: 'openai', name: 'OpenAI (GPT-4, GPT-3.5)', type: 'openai', enabled: false },
  { id: 'anthropic', name: 'Anthropic (Claude)', type: 'anthropic', enabled: false },
  { id: 'google', name: 'Google (Gemini)', type: 'google', enabled: false },
  { id: 'azure', name: 'Azure OpenAI', type: 'azure', enabled: false },
  { id: 'local', name: 'Local LLM (Ollama, LM Studio)', type: 'local', enabled: false }
];

const DEFAULT_CONFIG: LLMConfig = {
  provider: 'local',
  endpoint: 'http://localhost:11434/api/generate', // Ollama default
  model: 'llama2',
  temperature: 0.7,
  maxTokens: 4000
};

@Injectable({
  providedIn: 'root'
})
export class LLMConfigService {
  private readonly STORAGE_KEY_CONFIG = 'llm_config';
  private readonly STORAGE_KEY_PROVIDERS = 'llm_providers';

  readonly config = signal<LLMConfig>(this.loadConfig());
  readonly providers = signal<LLMProvider[]>(this.loadProviders());

  private loadConfig(): LLMConfig {
    if (typeof localStorage === 'undefined') {
      return DEFAULT_CONFIG;
    }
    const stored = localStorage.getItem(this.STORAGE_KEY_CONFIG);
    return stored ? JSON.parse(stored) : DEFAULT_CONFIG;
  }

  private loadProviders(): LLMProvider[] {
    if (typeof localStorage === 'undefined') {
      return DEFAULT_PROVIDERS;
    }
    const stored = localStorage.getItem(this.STORAGE_KEY_PROVIDERS);
    return stored ? JSON.parse(stored) : DEFAULT_PROVIDERS;
  }

  saveConfig(config: LLMConfig): void {
    this.config.set(config);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY_CONFIG, JSON.stringify(config));
    }
    console.log('LLM config saved:', config);
  }

  saveProviders(providers: LLMProvider[]): void {
    this.providers.set(providers);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY_PROVIDERS, JSON.stringify(providers));
    }
    console.log('LLM providers saved:', providers);
  }

  getActiveProvider(): LLMProvider | null {
    const providerId = this.config().provider;
    return this.providers().find(p => p.id === providerId) || null;
  }

  updateProvider(providerId: string, updates: Partial<LLMProvider>): void {
    const providers = this.providers().map(p => 
      p.id === providerId ? { ...p, ...updates } : p
    );
    this.saveProviders(providers);
  }

  resetToDefaults(): void {
    this.saveConfig(DEFAULT_CONFIG);
    this.saveProviders(DEFAULT_PROVIDERS);
  }
}
