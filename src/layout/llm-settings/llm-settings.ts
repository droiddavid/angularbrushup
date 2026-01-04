import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LLMConfigService, LLMProvider, LLMConfig } from '../../app/services/llm-config.service';
import { LLMGenerationService } from '../../app/services/llm-generation.service';

@Component({
  selector: 'app-llm-settings',
  imports: [CommonModule, FormsModule],
  templateUrl: './llm-settings.html',
  styleUrls: ['./llm-settings.scss']
})
export class LLMSettingsComponent {
  private readonly configService = inject(LLMConfigService);
  private readonly generationService = inject(LLMGenerationService);

  protected readonly providers = this.configService.providers;
  protected readonly config = this.configService.config;
  
  protected readonly editedConfig = signal<LLMConfig>({ ...this.config() });
  protected readonly message = signal<string>('');
  protected readonly isTestingConnection = signal(false);
  protected readonly messageType = signal<'success' | 'error' | 'info'>('info');

  ngOnInit() {
    // Sync edited config with current config
    this.editedConfig.set({ ...this.config() });
  }

  protected onProviderChange(providerId: string): void {
    const updated = { ...this.editedConfig() };
    updated.provider = providerId;
    
    // Set defaults based on provider
    const provider = this.providers().find(p => p.id === providerId);
    if (provider) {
      switch (provider.type) {
        case 'local':
          updated.endpoint = 'http://localhost:11434/api/generate';
          updated.model = 'llama2';
          break;
        case 'openai':
          updated.endpoint = 'https://api.openai.com/v1/chat/completions';
          updated.model = 'gpt-4';
          break;
        case 'anthropic':
          updated.endpoint = 'https://api.anthropic.com/v1/messages';
          updated.model = 'claude-3-sonnet-20240229';
          break;
        case 'google':
          updated.model = 'gemini-pro';
          break;
        case 'azure':
          updated.model = 'gpt-4';
          break;
      }
    }
    
    this.editedConfig.set(updated);
  }

  protected toggleProvider(providerId: string): void {
    const provider = this.providers().find((p: LLMProvider) => p.id === providerId);
    if (provider) {
      this.configService.updateProvider(providerId, { enabled: !provider.enabled });
      this.showMessage(`${provider.name} ${provider.enabled ? 'disabled' : 'enabled'}`, 'success');
    }
  }

  protected saveConfig(): void {
    this.configService.saveConfig(this.editedConfig());
    this.showMessage('✅ LLM configuration saved!', 'success');
  }

  protected testConnection(): void {
    this.isTestingConnection.set(true);
    this.showMessage('⏳ Testing connection...', 'info');

    this.generationService.testConnection().subscribe({
      next: () => {
        this.isTestingConnection.set(false);
        this.showMessage('✅ Connection successful! LLM is responding correctly.', 'success');
      },
      error: (error) => {
        this.isTestingConnection.set(false);
        this.showMessage(`❌ Connection failed: ${error.message}`, 'error');
      }
    });
  }

  protected resetToDefaults(): void {
    if (confirm('Reset all LLM settings to defaults?')) {
      this.configService.resetToDefaults();
      this.editedConfig.set({ ...this.config() });
      this.showMessage('✅ Settings reset to defaults', 'success');
    }
  }

  private showMessage(msg: string, type: 'success' | 'error' | 'info' = 'info'): void {
    this.message.set(msg);
    this.messageType.set(type);
    setTimeout(() => this.message.set(''), 5000);
  }

  protected updateConfigField(field: keyof LLMConfig, value: any): void {
    const updated = { ...this.editedConfig() };
    (updated as any)[field] = value;
    this.editedConfig.set(updated);
  }

  protected getProviderType(providerId: string): string {
    return this.providers().find(p => p.id === providerId)?.type || 'local';
  }

  protected requiresApiKey(providerId: string): boolean {
    const type = this.getProviderType(providerId);
    return type !== 'local';
  }

  protected requiresEndpoint(providerId: string): boolean {
    const type = this.getProviderType(providerId);
    return type === 'local' || type === 'azure';
  }
}
