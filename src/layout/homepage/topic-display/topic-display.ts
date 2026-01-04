import { Component, signal, input, effect, inject, output } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ComponentAnimationCanvas } from '../component-animation';
import { RouterAnimationCanvas } from '../router-animation';
import { FormsAnimationCanvas } from '../forms-animation';
import { LifecycleAnimationCanvas } from '../lifecycle-animation';
import { SignalsAnimationCanvas } from '../signals-animation';
import { TemplatesAnimationCanvas } from '../templates-animation';
import { StylesAnimationCanvas } from '../styles-animation';
import { RouterGuardsAnimationCanvas } from '../router-guards-animation';
import { RouterLazyAnimationCanvas } from '../router-lazy-animation';
import { RouterParamsAnimationCanvas } from '../router-params-animation';
import { FormsValidationAnimationCanvas } from '../forms-validation-animation';
import { FormsControlsAnimationCanvas } from '../forms-controls-animation';
import { FormsArraysAnimationCanvas } from '../forms-arrays-animation';
import { ServicesDIAnimationCanvas } from '../services-di-animation';
import { ServicesHttpAnimationCanvas } from '../services-http-animation';
import { ServicesStateAnimationCanvas } from '../services-state-animation';
import { ServicesSingletonAnimationCanvas } from '../services-singleton-animation';
import { DirectivesStructuralAnimationCanvas } from '../directives-structural-animation';
import { DirectivesAttributeAnimationCanvas } from '../directives-attribute-animation';
import { DirectivesCustomAnimationCanvas } from '../directives-custom-animation';
import { DynamicDiagram } from '../dynamic-diagram/dynamic-diagram';
import { DynamicAnimation } from '../dynamic-animation/dynamic-animation';
import { DirectivesHostAnimationCanvas } from '../directives-host-animation';
import { PipesBuiltinAnimationCanvas } from '../pipes-builtin-animation';
import { PipesCustomAnimationCanvas } from '../pipes-custom-animation';
import { PipesAsyncAnimationCanvas } from '../pipes-async-animation';
import { PipesPureAnimationCanvas } from '../pipes-pure-animation';
import { TopicsDataService, SubTopicData, SubSubTopicData, FeatureDetail } from '../../../app/services/topics-data.service';
import { LLMGenerationService } from '../../../app/services/llm-generation.service';

@Component({
  selector: 'app-topic-display',
  imports: [
    FormsModule,
    ComponentAnimationCanvas,
    RouterAnimationCanvas,
    FormsAnimationCanvas,
    LifecycleAnimationCanvas,
    SignalsAnimationCanvas,
    TemplatesAnimationCanvas,
    StylesAnimationCanvas,
    RouterGuardsAnimationCanvas,
    RouterLazyAnimationCanvas,
    RouterParamsAnimationCanvas,
    FormsValidationAnimationCanvas,
    FormsControlsAnimationCanvas,
    FormsArraysAnimationCanvas,
    ServicesDIAnimationCanvas,
    ServicesHttpAnimationCanvas,
    ServicesStateAnimationCanvas,
    ServicesSingletonAnimationCanvas,
    DirectivesStructuralAnimationCanvas,
    DirectivesAttributeAnimationCanvas,
    DirectivesCustomAnimationCanvas,
    DirectivesHostAnimationCanvas,
    PipesBuiltinAnimationCanvas,
    PipesCustomAnimationCanvas,
    PipesAsyncAnimationCanvas,
    PipesPureAnimationCanvas,
    DynamicDiagram,
    DynamicAnimation
  ],
  templateUrl: './topic-display.html',
  styleUrl: './topic-display.scss'
})
export class TopicDisplay {
  private readonly topicsService = inject(TopicsDataService);
  private readonly llmService = inject(LLMGenerationService);
  private readonly router = inject(Router);
  
  readonly topicId = input.required<string>();
  readonly subTopicId = input<string | null>(null);
  readonly subSubTopicId = input<string | null>(null);
  readonly onClearSubTopic = output<void>();
  
  protected readonly selectedTab = signal<string>('info');
  protected readonly topicData = signal<SubTopicData | SubSubTopicData | null>(null);
  protected readonly isLoading = signal<boolean>(false);
  protected readonly loadError = signal<string | null>(null);
  
  // Edit mode state
  protected readonly editMode = signal<boolean>(false);
  protected readonly editModeType = signal<'ai' | 'manual'>('ai');
  protected readonly isUpdating = signal<boolean>(false);
  protected readonly updateMessage = signal<string>('');
  protected readonly editField = signal<'overview' | 'keyPoints' | 'code' | 'bestPractices' | 'pitfalls' | null>(null);
  protected readonly editInstructions = signal<string>('');
  protected readonly manualContent = signal<string>('');

  constructor() {
    effect(() => {
      const topicId = this.topicId();
      const subTopicId = this.subTopicId();
      const subSubTopicId = this.subSubTopicId();
      this.loadData(topicId, subTopicId, subSubTopicId);
    });
  }

  private loadData(topicId: string, subTopicId: string | null, subSubTopicId: string | null): void {
    // Reset states
    this.isLoading.set(true);
    this.loadError.set(null);
    this.topicData.set(null);

    if (subSubTopicId && subTopicId) {
      // Load specific sub-subtopic data
      this.topicsService.getSubSubTopic(topicId, subTopicId, subSubTopicId).subscribe({
        next: (data) => {
          this.isLoading.set(false);
          if (data) {
            this.topicData.set(data);
            this.selectedTab.set('info');
          } else {
            this.loadError.set(`Sub-subtopic "${subSubTopicId}" not found in "${topicId}/${subTopicId}"`);
          }
        },
        error: (err) => {
          console.error('Error loading sub-subtopic data:', err);
          this.isLoading.set(false);
          this.loadError.set('Failed to load topic data. Please try again later.');
        }
      });
    } else if (subTopicId) {
      // Load specific subtopic data
      this.topicsService.getSubTopic(topicId, subTopicId).subscribe({
        next: (data) => {
          this.isLoading.set(false);
          if (data) {
            this.topicData.set(data);
            this.selectedTab.set('info');
          } else {
            this.loadError.set(`Subtopic "${subTopicId}" not found in topic "${topicId}"`);
          }
        },
        error: (err) => {
          console.error('Error loading subtopic data:', err);
          this.isLoading.set(false);
          this.loadError.set('Failed to load topic data. Please try again later.');
        }
      });
    } else {
      // Load the first subtopic of the topic as default
      this.topicsService.getTopic(topicId).subscribe({
        next: (topic) => {
          this.isLoading.set(false);
          if (topic) {
            const firstSubTopicId = Object.keys(topic.subTopics)[0];
            const firstSubTopic = topic.subTopics[firstSubTopicId];
            this.topicData.set(firstSubTopic);
            this.selectedTab.set('info');
          } else {
            this.loadError.set(`Topic "${topicId}" not found`);
          }
        },
        error: (err) => {
          console.error('Error loading topic data:', err);
          this.isLoading.set(false);
          this.loadError.set('Failed to load topic data. Please try again later.');
        }
      });
    }
  }

  protected selectTab(tab: string): void {
    this.selectedTab.set(tab);
  }

  protected getSubTopicLabel(): string {
    const data = this.topicData();
    return data ? data.label : '';
  }

  protected clearSubTopic(): void {
    this.onClearSubTopic.emit();
  }

  /**
   * Toggle edit mode
   */
  protected toggleEditMode(): void {
    this.editMode.set(!this.editMode());
    if (!this.editMode()) {
      this.editField.set(null);
      this.editInstructions.set('');
    }
  }

  /**
   * Start editing a specific field
   */
  protected startEditField(field: 'overview' | 'keyPoints' | 'code' | 'bestPractices' | 'pitfalls'): void {
    this.editField.set(field);
    
    // Set default instructions based on field
    const instructions: { [key: string]: string } = {
      'overview': 'Update the overview to be more comprehensive',
      'keyPoints': 'Update the key points list to include ALL relevant items',
      'code': 'Update the code example to demonstrate best practices',
      'bestPractices': 'Update best practices with current Angular recommendations',
      'pitfalls': 'Update common pitfalls to include all important warnings'
    };
    
    this.editInstructions.set(instructions[field] || 'Update this section');
  }

  /**
   * Cancel editing
   */
  protected cancelEdit(): void {
    this.editField.set(null);
    this.editInstructions.set('');
    this.updateMessage.set('');
  }

  /**
   * Update the selected field using LLM
   */
  protected updateField(): void {
    console.log('🔵 updateField() called');
    
    const field = this.editField();
    const data = this.topicData();
    const topicId = this.topicId();
    const subTopicId = this.subTopicId();
    
    console.log('Debug values:', { field, topicId, subTopicId, hasData: !!data });
    
    if (!field || !data || !subTopicId) {
      console.log('❌ Early return - missing required values');
      this.updateMessage.set('❌ Missing required data. Please reload the page.');
      return;
    }

    console.log('✅ All required values present, starting update...');
    this.isUpdating.set(true);
    this.updateMessage.set('🔄 Generating updated content...');

    // Get current content based on field
    let currentContent = '';
    if (field === 'overview') {
      currentContent = data.tabs.info.description;
    } else if (field === 'keyPoints') {
      currentContent = data.tabs.info.features.join('\n- ');
    } else if (field === 'code') {
      currentContent = data.tabs.info.code.snippet;
    }

    // Get topic title from cache
    this.topicsService.getTopic(topicId).subscribe({
      next: (topic) => {
        if (!topic) {
          this.updateMessage.set('❌ Topic not found');
          this.isUpdating.set(false);
          return;
        }

        const sectionName = data.label;
        const instructions = this.editInstructions();

        // Call LLM to update the section
        this.llmService.updateTopicSection(
          topicId,
          topic.title,
          sectionName,
          subTopicId,
          field,
          currentContent,
          instructions
        ).subscribe({
          next: (updatedContent) => {
            console.log('Raw updated content received:', updatedContent);
            
            // Parse the content to remove markdown headers
            const parsedContent = this.llmService.parseUpdatedContent(updatedContent, field);
            console.log('Parsed content:', parsedContent);
            
            // Parse and save the updated content
            const fieldPath = field === 'overview' ? 'info.description' 
                            : field === 'keyPoints' ? 'info.features'
                            : 'info.code.snippet';
            
            this.topicsService.updateTopicSectionField(
              topicId,
              subTopicId,
              fieldPath as any,
              parsedContent
            ).subscribe({
              next: (result) => {
                this.isUpdating.set(false);
                
                if (result.success) {
                  this.updateMessage.set('✅ Content updated successfully!');
                  
                  // Force reload all topics to ensure cache is fresh
                  this.topicsService.loadAllTopics(true).subscribe({
                    next: () => {
                      console.log('Topics reloaded after update');
                      
                      // Reload the data to show changes
                      setTimeout(() => {
                        this.loadData(topicId, subTopicId, this.subSubTopicId());
                        this.editField.set(null);
                        this.updateMessage.set('');
                      }, 1000);
                    },
                    error: (err) => {
                      console.error('Error reloading topics:', err);
                      // Still try to reload the current data
                      setTimeout(() => {
                        this.loadData(topicId, subTopicId, this.subSubTopicId());
                        this.editField.set(null);
                        this.updateMessage.set('');
                      }, 1000);
                    }
                  });
                } else {
                  this.updateMessage.set(`❌ ${result.message}`);
                }
              },
              error: (err) => {
                console.error('Error saving updated content:', err);
                this.isUpdating.set(false);
                this.updateMessage.set('❌ Failed to save updated content');
              }
            });
          },
          error: (err) => {
            console.error('Error updating section:', err);
            this.isUpdating.set(false);
            this.updateMessage.set(`❌ ${err.message || 'Failed to generate content'}`);
          }
        });
      },
      error: (err) => {
        console.error('Error loading topic:', err);
        this.isUpdating.set(false);
        this.updateMessage.set('❌ Failed to load topic');
      }
    });
  }

  /**
   * Check if a feature is a detailed object or simple string
   */
  protected isFeatureDetail(feature: string | FeatureDetail): feature is FeatureDetail {
    return typeof feature === 'object' && 'name' in feature;
  }

  /**
   * Get the display name for a feature (works for both string and FeatureDetail)
   */
  protected getFeatureName(feature: string | FeatureDetail): string {
    return this.isFeatureDetail(feature) ? feature.name : feature;
  }

  /**
   * Handle feature click - navigate to feature detail page
   */
  protected onFeatureClick(feature: string | FeatureDetail): void {
    if (this.isFeatureDetail(feature)) {
      const topicId = this.topicId();
      const subtopicId = this.subTopicId() || '';
      const featureName = encodeURIComponent(feature.name);
      
      // Navigate to the feature detail page
      this.router.navigate(['/feature', topicId, subtopicId, featureName]);
    }
  }

  /**
   * Set the edit mode type (AI or Manual)
   */
  protected setEditModeType(type: 'ai' | 'manual'): void {
    this.editModeType.set(type);
    this.updateMessage.set('');
    
    // When switching to manual mode, load current content
    if (type === 'manual' && this.editField()) {
      this.loadCurrentContent();
    }
  }

  /**
   * Load current content for manual editing
   */
  private loadCurrentContent(): void {
    const field = this.editField();
    const data = this.topicData();
    
    if (!field || !data) {
      this.manualContent.set('');
      return;
    }

    let content = '';
    
    switch (field) {
      case 'overview':
        content = data.tabs.info.description || '';
        break;
      
      case 'keyPoints':
        // For features, provide JSON format
        const features = data.tabs.info.features || [];
        content = JSON.stringify(features, null, 2);
        break;
      
      case 'code':
        content = data.tabs.info.code.snippet || '';
        break;
      
      default:
        content = '';
    }
    
    this.manualContent.set(content);
  }

  /**
   * Get placeholder text for manual editing
   */
  protected getManualPlaceholder(): string {
    const field = this.editField();
    
    switch (field) {
      case 'overview':
        return 'Enter the overview text here...';
      
      case 'keyPoints':
        return `[
  "Simple feature string",
  {
    "name": "Feature Name",
    "description": "Brief description",
    "explanation": "<p>Detailed explanation with HTML</p>",
    "example": "code example here",
    "useCases": ["use case 1", "use case 2"],
    "bestPractices": ["best practice 1", "best practice 2"]
  }
]`;
      
      case 'code':
        return 'Enter code example here...';
      
      default:
        return 'Enter content here...';
    }
  }

  /**
   * Save manually edited content
   */
  protected saveManualEdit(): void {
    const field = this.editField();
    const content = this.manualContent();
    
    if (!field || !content) {
      this.updateMessage.set('❌ Please provide content to save');
      return;
    }

    this.isUpdating.set(true);
    this.updateMessage.set('');

    // Load topic to get full data
    const topicId = this.topicId();
    const subTopicId = this.subTopicId();

    if (!topicId) {
      this.isUpdating.set(false);
      this.updateMessage.set('❌ Topic ID not found');
      return;
    }

    this.topicsService.getTopic(topicId).subscribe({
      next: (topicData) => {
        // Build the field path according to service signature
        let fieldPath: 'info.description' | 'info.features' | 'info.code.snippet';
        if (field === 'overview') {
          fieldPath = 'info.description';
        } else if (field === 'keyPoints') {
          fieldPath = 'info.features';
        } else if (field === 'code') {
          fieldPath = 'info.code.snippet';
        } else {
          this.isUpdating.set(false);
          this.updateMessage.set('❌ Unsupported field');
          return;
        }

        // For features field, validate and parse JSON
        let processedContent = content;
        if (field === 'keyPoints') {
          try {
            const parsed = JSON.parse(content);
            if (!Array.isArray(parsed)) {
              this.isUpdating.set(false);
              this.updateMessage.set('❌ Features must be a JSON array');
              return;
            }
            // Re-stringify to ensure consistent formatting
            processedContent = JSON.stringify(parsed);
          } catch (err) {
            this.isUpdating.set(false);
            this.updateMessage.set('❌ Invalid JSON format. Please check your syntax.');
            return;
          }
        }

        // Save directly using the service
        this.topicsService.updateTopicSectionField(
          topicId,
          subTopicId || '',
          fieldPath,
          processedContent
        ).subscribe({
          next: (result) => {
            this.isUpdating.set(false);
            
            if (result.success) {
              this.updateMessage.set('✅ Content saved successfully!');
              
              // Force reload all topics to ensure cache is fresh
              this.topicsService.loadAllTopics(true).subscribe({
                next: () => {
                  console.log('Topics reloaded after manual save');
                  
                  // Reload the data to show changes
                  setTimeout(() => {
                    this.loadData(topicId, subTopicId, this.subSubTopicId());
                    this.editField.set(null);
                    this.updateMessage.set('');
                  }, 1000);
                },
                error: (err) => {
                  console.error('Error reloading topics:', err);
                  // Still try to reload the current data
                  setTimeout(() => {
                    this.loadData(topicId, subTopicId, this.subSubTopicId());
                    this.editField.set(null);
                    this.updateMessage.set('');
                  }, 1000);
                }
              });
            } else {
              this.updateMessage.set(`❌ ${result.message}`);
            }
          },
          error: (err) => {
            console.error('Error saving manual content:', err);
            this.isUpdating.set(false);
            this.updateMessage.set('❌ Failed to save content');
          }
        });
      },
      error: (err) => {
        console.error('Error loading topic:', err);
        this.isUpdating.set(false);
        this.updateMessage.set('❌ Failed to load topic');
      }
    });
  }
}
