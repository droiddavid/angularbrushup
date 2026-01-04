import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TopicsDataService, TopicData, SubTopicData, SubSubTopicData } from '../../app/services/topics-data.service';
import { LLMGenerationService } from '../../app/services/llm-generation.service';
import { LLMConfigService } from '../../app/services/llm-config.service';

interface EditableTopic extends TopicData {
  isEditing?: boolean;
}

interface EditableSubTopic extends SubTopicData {
  isEditing?: boolean;
}

@Component({
  selector: 'app-admin',
  imports: [FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class AdminPage implements OnInit {
  private readonly topicsService = inject(TopicsDataService);
  private readonly llmService = inject(LLMGenerationService);
  private readonly llmConfig = inject(LLMConfigService);
  private readonly router = inject(Router);
  
  protected readonly topics = signal<EditableTopic[]>([]);
  protected readonly selectedTopic = signal<EditableTopic | null>(null);
  protected readonly selectedSubTopic = signal<EditableSubTopic | null>(null);
  protected readonly isAddingTopic = signal(false);
  protected readonly isAddingSubTopic = signal(false);
  protected readonly isAddingSubSubTopic = signal(false);
  protected readonly saveMessage = signal<string>('');
  protected readonly isGenerating = signal(false);
  protected readonly useAI = signal(false);
  protected readonly showHTMLPreview = signal(true); // Option to show/hide HTML preview
  protected readonly generatedHTML = signal<string>('');
  protected readonly showPreview = signal(false);
  protected readonly isSaving = signal(false);
  
  // Track current topic being generated
  protected readonly currentGeneratingTopicId = signal('');
  protected readonly currentGeneratingTopicTitle = signal('');
  
  // New topic form
  protected readonly newTopicId = signal('');
  protected readonly newTopicTitle = signal('');
  
  // New subtopic form
  protected readonly newSubTopicId = signal('');
  protected readonly newSubTopicLabel = signal('');
  
  // New sub-subtopic form
  protected readonly newSubSubTopicId = signal('');
  protected readonly newSubSubTopicLabel = signal('');
  
  protected readonly subTopics = computed(() => {
    const topic = this.selectedTopic();
    if (!topic) return [];
    return Object.values(topic.subTopics);
  });

  protected readonly subSubTopics = computed(() => {
    const subTopic = this.selectedSubTopic();
    if (!subTopic || !subTopic.subItems) return [];
    return Object.values(subTopic.subItems);
  });

  ngOnInit(): void {
    this.loadTopics();
  }

  private loadTopics(): void {
    this.topicsService.loadAllTopics().subscribe({
      next: (data) => {
        const topicsArray = Object.values(data).map(topic => ({
          ...topic,
          isEditing: false
        }));
        this.topics.set(topicsArray);
        if (topicsArray.length > 0) {
          this.selectedTopic.set(topicsArray[0]);
        }
      },
      error: (err) => {
        console.error('Error loading topics:', err);
        this.showMessage('Error loading topics', true);
      }
    });
  }

  protected selectTopic(topic: EditableTopic): void {
    this.selectedTopic.set(topic);
    this.selectedSubTopic.set(null);
    this.isAddingSubTopic.set(false);
    this.isAddingSubSubTopic.set(false);
  }

  protected selectSubTopic(subTopic: EditableSubTopic): void {
    this.selectedSubTopic.set(subTopic);
    this.isAddingSubSubTopic.set(false);
  }

  protected startAddTopic(): void {
    this.isAddingTopic.set(true);
    this.newTopicId.set('');
    this.newTopicTitle.set('');
  }

  protected cancelAddTopic(): void {
    this.isAddingTopic.set(false);
  }

  protected saveTopic(): void {
    const id = this.newTopicId().trim();
    const title = this.newTopicTitle().trim();
    
    if (!id || !title) {
      this.showMessage('ID and Title are required', true);
      return;
    }

    // Check for duplicate ID
    const exists = this.topics().some(t => t.id === id);
    if (exists) {
      this.showMessage('Topic ID already exists', true);
      return;
    }

    // Check if AI generation is enabled
    if (this.useAI()) {
      this.generateTopicWithAI(id, title);
      return;
    }

    // Manual creation - create empty topic
    const newTopic: TopicData = {
      id,
      title,
      subTopics: {}
    };

    this.topicsService.addTopic(id, newTopic).subscribe({
      next: () => {
        this.loadTopics();
        this.isAddingTopic.set(false);
        this.showMessage('✅ Topic added! Check the homepage menu to see it.');
      },
      error: (err) => {
        console.error('Error adding topic:', err);
        this.showMessage('Error adding topic', true);
      }
    });
  }

  protected generateTopicWithAI(id: string, title: string): void {
    const provider = this.llmConfig.getActiveProvider();
    if (!provider || !provider.enabled) {
      this.showMessage('❌ No LLM configured. Click "⚙️ LLM Settings" to configure.', true);
      return;
    }

    // Store the topic info for later use when saving
    this.currentGeneratingTopicId.set(id);
    this.currentGeneratingTopicTitle.set(title);

    this.isGenerating.set(true);
    this.showMessage('🤖 Generating topic content with AI... This may take 30-60 seconds.');

    this.llmService.generateTopicHTML({ topicId: id, topicName: title }).subscribe({
      next: (html) => {
        this.isGenerating.set(false);
        this.generatedHTML.set(html);
        
        // If user wants to see preview, show it; otherwise, save directly
        if (this.showHTMLPreview()) {
          this.showPreview.set(true);
          this.showMessage(`✅ Content generated! Review the preview and click "Save as JSON" to save.`);
        } else {
          // Skip preview and save directly
          this.showMessage('✅ Content generated! Saving to JSON...');
          this.acceptGeneratedContent();
        }
      },
      error: (err) => {
        console.error('Error generating topic:', err);
        this.isGenerating.set(false);
        this.showMessage(`❌ AI generation failed: ${err.message}`, true);
      }
    });
  }

  protected closePreview(): void {
    this.showPreview.set(false);
    this.generatedHTML.set('');
    this.currentGeneratingTopicId.set('');
    this.currentGeneratingTopicTitle.set('');
  }

  protected acceptGeneratedContent(): void {
    const html = this.generatedHTML();
    const topicId = this.currentGeneratingTopicId();
    const topicTitle = this.currentGeneratingTopicTitle();

    if (!html || !topicId || !topicTitle) {
      this.showMessage('❌ Missing content or topic information', true);
      return;
    }

    this.isSaving.set(true);
    this.showMessage('🔄 Converting to JSON and preparing download...');

    try {
      // Convert HTML/text to TopicData JSON
      const topicData = this.llmService.convertTextToTopicData(html, topicId, topicTitle);
      
      // Download the JSON file
      this.topicsService.saveTopicToFile(topicData).subscribe({
        next: (response) => {
          this.isSaving.set(false);
          
          if (response.success) {
            this.showMessage(`✅ ${response.message}`);
            this.closePreview();
            
            // Close the "New Topic" form
            this.isAddingTopic.set(false);
            
            // Clear form fields
            this.newTopicId.set('');
            this.newTopicTitle.set('');
            
            // Topic is now in cache, so it will appear in the admin list
            this.loadTopics();
          } else {
            this.showMessage(`⚠️ ${response.message}`, true);
          }
        },
        error: (err) => {
          console.error('Error downloading topic:', err);
          this.isSaving.set(false);
          this.showMessage(`❌ Failed to download: ${err.message}`, true);
        }
      });
    } catch (err: any) {
      console.error('Error converting to JSON:', err);
      this.isSaving.set(false);
      this.showMessage(`❌ Failed to convert content: ${err.message}`, true);
    }
  }

  protected editTopic(topic: EditableTopic): void {
    topic.isEditing = true;
  }

  protected saveTopicEdit(topic: EditableTopic): void {
    if (!topic.title.trim()) {
      this.showMessage('Title is required', true);
      return;
    }

    this.topicsService.updateTopic(topic.id, { title: topic.title }).subscribe({
      next: () => {
        topic.isEditing = false;
        this.showMessage('Topic updated successfully (in-memory only)');
      },
      error: (err) => {
        console.error('Error updating topic:', err);
        this.showMessage('Error updating topic', true);
      }
    });
  }

  protected cancelTopicEdit(topic: EditableTopic): void {
    topic.isEditing = false;
    this.loadTopics(); // Reload to reset changes
  }

  protected deleteTopic(topic: EditableTopic): void {
    if (!confirm(`Are you sure you want to delete the topic "${topic.title}"? This will also delete the JSON file from public/data/.`)) {
      return;
    }

    // Delete from in-memory cache
    this.topicsService.deleteTopic(topic.id).subscribe({
      next: () => {
        // Also delete the physical file
        this.topicsService.deleteTopicFile(topic.id).subscribe({
          next: (response) => {
            // Update local state
            const updatedTopics = this.topics().filter(t => t.id !== topic.id);
            this.topics.set(updatedTopics);
            
            if (this.selectedTopic()?.id === topic.id) {
              this.selectedTopic.set(updatedTopics[0] || null);
            }
            
            this.showMessage(response.success 
              ? '✅ Topic and file deleted successfully!' 
              : `⚠️ ${response.message}`
            );
          },
          error: (err) => {
            console.error('Error deleting topic file:', err);
            this.showMessage('Topic removed from memory, but file deletion failed', true);
          }
        });
      },
      error: (err) => {
        console.error('Error deleting topic:', err);
        this.showMessage('Error deleting topic', true);
      }
    });
  }

  // Track visual generation state
  protected readonly isGeneratingVisuals = signal(false);
  protected readonly generatingTopicId = signal<string | null>(null);

  /**
   * Check if a topic already has visual/animation data
   */
  protected hasVisuals(topic: EditableTopic): boolean {
    if (!topic.subTopics) return false;
    
    // Check if any subtopic has diagram or animationData
    return Object.values(topic.subTopics).some(subTopic => 
      subTopic.tabs?.visual?.diagram || subTopic.tabs?.animation?.animationData
    );
  }

  /**
   * Generate visuals for an existing topic using LLM
   */
  protected generateVisualsForTopic(topic: EditableTopic): void {
    if (this.isGeneratingVisuals()) {
      this.showMessage('Already generating visuals for another topic. Please wait.', true);
      return;
    }

    const hasExisting = this.hasVisuals(topic);
    const action = hasExisting ? 'Regenerate' : 'Generate';
    
    if (!confirm(`${action} visual diagrams and animations for "${topic.title}"? This will use your configured LLM provider.`)) {
      return;
    }

    this.isGeneratingVisuals.set(true);
    this.generatingTopicId.set(topic.id);
    this.showMessage(`🎨 ${action}ing visuals for "${topic.title}"...`);

    // Get existing content for context (use first subtopic's overview)
    const firstSubTopic = Object.values(topic.subTopics)[0];
    const existingContent = firstSubTopic?.tabs?.info?.description || topic.title;

    // Generate visuals using LLM
    this.llmService.generateVisualsForTopic(topic.id, topic.title, existingContent).subscribe({
      next: ({ diagram, animation }) => {
        console.log('Generated visuals:', { diagram, animation });
        
        // Update the topic with new visual data
        this.topicsService.updateTopicVisuals(topic.id, diagram, animation).subscribe({
          next: (response) => {
            this.isGeneratingVisuals.set(false);
            this.generatingTopicId.set(null);
            
            if (response.success) {
              this.showMessage(`✅ Visuals ${hasExisting ? 'regenerated' : 'generated'} and saved successfully!`);
              
              // Reload topics to reflect changes
              this.loadTopics();
            } else {
              this.showMessage(`⚠️ ${response.message}`, true);
            }
          },
          error: (err) => {
            console.error('Error saving visuals:', err);
            this.isGeneratingVisuals.set(false);
            this.generatingTopicId.set(null);
            this.showMessage('Failed to save generated visuals', true);
          }
        });
      },
      error: (err) => {
        console.error('Error generating visuals:', err);
        this.isGeneratingVisuals.set(false);
        this.generatingTopicId.set(null);
        
        const errorMsg = err.message || 'Unknown error';
        this.showMessage(`❌ Failed to generate visuals: ${errorMsg}`, true);
      }
    });
  }

  protected startAddSubTopic(): void {
    if (!this.selectedTopic()) {
      this.showMessage('Please select a topic first', true);
      return;
    }
    this.isAddingSubTopic.set(true);
    this.newSubTopicId.set('');
    this.newSubTopicLabel.set('');
  }

  protected cancelAddSubTopic(): void {
    this.isAddingSubTopic.set(false);
  }

  protected saveSubTopic(): void {
    const topic = this.selectedTopic();
    if (!topic) return;

    const id = this.newSubTopicId().trim();
    const label = this.newSubTopicLabel().trim();
    
    if (!id || !label) {
      this.showMessage('ID and Label are required', true);
      return;
    }

    // Check for duplicate ID
    if (topic.subTopics[id]) {
      this.showMessage('SubTopic ID already exists', true);
      return;
    }

    const newSubTopic: SubTopicData = {
      id,
      label,
      tabs: {
        info: {
          title: label,
          description: 'Add description here...',
          features: ['Feature 1', 'Feature 2', 'Feature 3'],
          code: {
            title: 'Example:',
            snippet: '// Add code example here'
          }
        },
        visual: {
          title: label,
          type: 'component-diagram'
        },
        animation: {
          title: label,
          description: 'Add animation description here...',
          animationType: 'component'
        }
      }
    };

    this.topicsService.addSubTopic(topic.id, newSubTopic).subscribe({
      next: () => {
        this.loadTopics();
        this.isAddingSubTopic.set(false);
        this.showMessage('✅ SubTopic added! Check the homepage menu.');
      },
      error: (err) => {
        console.error('Error adding subtopic:', err);
        this.showMessage('Error adding subtopic', true);
      }
    });
  }

  protected deleteSubTopic(subTopic: SubTopicData): void {
    const topic = this.selectedTopic();
    if (!topic) return;

    if (!confirm(`Are you sure you want to delete the subtopic "${subTopic.label}"?`)) {
      return;
    }

    this.topicsService.removeSubTopic(topic.id, subTopic.id).subscribe({
      next: () => {
        this.loadTopics();
        if (this.selectedSubTopic()?.id === subTopic.id) {
          this.selectedSubTopic.set(null);
        }
        this.showMessage('SubTopic deleted successfully (in-memory only)');
      },
      error: (err) => {
        console.error('Error deleting subtopic:', err);
        this.showMessage('Error deleting subtopic', true);
      }
    });
  }

  protected startAddSubSubTopic(): void {
    if (!this.selectedSubTopic()) {
      this.showMessage('Please select a subtopic first', true);
      return;
    }
    this.isAddingSubSubTopic.set(true);
    this.newSubSubTopicId.set('');
    this.newSubSubTopicLabel.set('');
  }

  protected cancelAddSubSubTopic(): void {
    this.isAddingSubSubTopic.set(false);
  }

  protected saveSubSubTopic(): void {
    const topic = this.selectedTopic();
    const subTopic = this.selectedSubTopic();
    if (!topic || !subTopic) return;

    const id = this.newSubSubTopicId().trim();
    const label = this.newSubSubTopicLabel().trim();
    
    if (!id || !label) {
      this.showMessage('ID and Label are required', true);
      return;
    }

    // Check for duplicate ID
    if (subTopic.subItems && subTopic.subItems[id]) {
      this.showMessage('SubSubTopic ID already exists', true);
      return;
    }

    const newSubSubTopic: SubSubTopicData = {
      id,
      label,
      tabs: {
        info: {
          title: label,
          description: 'Add description here...',
          features: ['Feature 1', 'Feature 2', 'Feature 3'],
          code: {
            title: 'Example:',
            snippet: '// Add code example here'
          }
        },
        visual: {
          title: label,
          type: 'component-diagram'
        },
        animation: {
          title: label,
          description: 'Add animation description here...',
          animationType: 'component'
        }
      }
    };

    this.topicsService.addSubSubTopic(topic.id, subTopic.id, newSubSubTopic).subscribe({
      next: () => {
        this.loadTopics();
        this.isAddingSubSubTopic.set(false);
        this.showMessage('✅ Sub-item added! Check the homepage menu.');
      },
      error: (err) => {
        console.error('Error adding sub-subtopic:', err);
        this.showMessage('Error adding sub-subtopic', true);
      }
    });
  }

  protected deleteSubSubTopic(subSubTopic: SubSubTopicData): void {
    const topic = this.selectedTopic();
    const subTopic = this.selectedSubTopic();
    if (!topic || !subTopic) return;

    if (!confirm(`Are you sure you want to delete the sub-subtopic "${subSubTopic.label}"?`)) {
      return;
    }

    this.topicsService.removeSubSubTopic(topic.id, subTopic.id, subSubTopic.id).subscribe({
      next: () => {
        this.loadTopics();
        this.showMessage('SubSubTopic deleted successfully (in-memory only)');
      },
      error: (err) => {
        console.error('Error deleting sub-subtopic:', err);
        this.showMessage('Error deleting sub-subtopic', true);
      }
    });
  }

  protected moveTopicUp(index: number): void {
    if (index === 0) return;
    const topicsArray = [...this.topics()];
    [topicsArray[index - 1], topicsArray[index]] = [topicsArray[index], topicsArray[index - 1]];
    this.topics.set(topicsArray);
    this.showMessage('Topic moved up');
  }

  protected moveTopicDown(index: number): void {
    const topicsArray = [...this.topics()];
    if (index === topicsArray.length - 1) return;
    [topicsArray[index], topicsArray[index + 1]] = [topicsArray[index + 1], topicsArray[index]];
    this.topics.set(topicsArray);
    this.showMessage('Topic moved down');
  }

  private showMessage(message: string, isError = false): void {
    this.saveMessage.set(isError ? `❌ ${message}` : `✅ ${message}`);
    setTimeout(() => this.saveMessage.set(''), 3000);
  }

  protected trackById(index: number, item: any): string {
    return item.id;
  }

  protected getSubTopicCount(topic: EditableTopic): number {
    return Object.keys(topic.subTopics).length;
  }

  protected getSubSubTopicCount(subTopic: EditableSubTopic): number {
    return subTopic.subItems ? Object.keys(subTopic.subItems).length : 0;
  }

  protected downloadAllData(): void {
    this.topicsService.downloadAllTopicsAsFiles();
    this.showMessage('✅ Downloading all data files! Check your Downloads folder.');
  }

  protected navigateToLLMSettings(): void {
    this.router.navigate(['/llm-settings']);
  }

  protected get isLLMConfigured(): boolean {
    const provider = this.llmConfig.getActiveProvider();
    return !!(provider && provider.enabled);
  }
}
