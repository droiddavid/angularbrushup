import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';

export interface VisualDiagramData {
  type: string; // flowchart, architecture, timeline, process, hierarchy, comparison
  elements: string[];
  connections: string[];
  colorScheme: string[];
}

export interface AnimationData {
  type: string; // fade, slide, bounce, morph, flow, pulse
  steps: string[];
  duration: number;
  trigger: string; // auto, click, hover
}

/**
 * Detailed information about a feature
 * Features can be either simple strings (legacy) or detailed objects
 */
export interface FeatureDetail {
  name: string;           // Feature name (e.g., "ngOnChanges")
  description: string;    // Brief one-liner
  explanation: string;    // Detailed explanation (can be multiple paragraphs)
  example: string;        // Code example demonstrating the feature
  useCases?: string[];    // Optional: When to use this feature
  bestPractices?: string[]; // Optional: Best practices for using this feature
}

export interface SubSubTopicData {
  id: string;
  label: string;
  tabs: {
    info: {
      title: string;
      description: string;
      subtitle?: string;
      features: (string | FeatureDetail)[]; // Support both legacy strings and detailed features
      code: {
        title: string;
        snippet: string;
      };
    };
    visual: {
      title: string;
      type: string;
      diagram?: VisualDiagramData;
    };
    animation: {
      title: string;
      description: string;
      animationType: string;
      animationData?: AnimationData;
    };
  };
}

export interface SubTopicData {
  id: string;
  label: string;
  subItems?: {
    [key: string]: SubSubTopicData;
  };
  tabs: {
    info: {
      title: string;
      description: string;
      subtitle?: string;
      features: (string | FeatureDetail)[]; // Support both legacy strings and detailed features
      code: {
        title: string;
        snippet: string;
      };
    };
    visual: {
      title: string;
      type: string;
      diagram?: VisualDiagramData;
    };
    animation: {
      title: string;
      description: string;
      animationType: string;
      animationData?: AnimationData;
    };
  };
}

export interface TopicData {
  id: string;
  title: string;
  subTopics: {
    [key: string]: SubTopicData;
  };
}

export interface TopicsCollection {
  [key: string]: TopicData;
}

@Injectable({
  providedIn: 'root'
})
export class TopicsDataService {
  private readonly http = inject(HttpClient);
  
  // All known topic files (update this list when adding new topics manually)
  private readonly baseTopicUrls = {
    components: '/data/components.json',
    router: '/data/router.json',
    forms: '/data/forms.json',
    services: '/data/services.json',
    directives: '/data/directives.json',
    pipes: '/data/pipes.json',
    serversidehybridrendering: '/data/serversidehybridrendering.json'
  };
  
  // Cache the loaded data
  private readonly cachedData = signal<TopicsCollection | null>(null);
  
  // Track which topic IDs exist (for dynamic loading)
  private readonly topicIds = signal<Set<string>>(new Set(Object.keys(this.baseTopicUrls)));

  /**
   * Get a read-only signal for the cached data
   * This allows components to reactively update when data changes
   */
  getCachedDataSignal() {
    return this.cachedData.asReadonly();
  }

  /**
   * Load all topics from separate JSON files
   * If cache already exists with modifications, preserve those changes unless forceReload is true
   */
  loadAllTopics(forceReload: boolean = false): Observable<TopicsCollection> {
    // If cache already exists and not forcing reload, return it immediately (preserves in-memory changes)
    const cached = this.cachedData();
    if (!forceReload && cached && Object.keys(cached).length > 0) {
      console.log('Returning cached data (preserves in-memory changes)');
      return new Observable(observer => {
        observer.next(cached);
        observer.complete();
      });
    }

    // Otherwise load from JSON files (or force reload)
    if (forceReload) {
      console.log('🔄 Force reloading topics from files...');
    }
    return this.loadTopicsFromFiles();
  }

  /**
   * Load topics from JSON files dynamically based on known topic IDs
   */
  private loadTopicsFromFiles(): Observable<TopicsCollection> {
    // Try to discover all files dynamically from the server
    return this.http.get<{ success: boolean; topics: Array<{ id: string; fileName: string }> }>(
      `/api/topics/list`
    ).pipe(
      switchMap(response => {
        if (!response.success || !response.topics.length) {
          return this.loadTopicsStatically();
        }
        
        // Update topic IDs with discovered files
        const discoveredIds = new Set(response.topics.map(t => t.id));
        this.topicIds.set(discoveredIds);
        console.log(`Discovered ${discoveredIds.size} topic files:`, Array.from(discoveredIds));
        
        // Load all discovered topics using API endpoint (not direct file access)
        const requests: { [key: string]: Observable<TopicData> } = {};
        response.topics.forEach(({ id }) => {
          // Use API endpoint instead of direct file access to avoid CORS issues
          requests[id] = this.http.get<TopicData>(`/api/topics/${id}`);
        });
        
        return forkJoin(requests).pipe(
          map(data => {
            // Data is already keyed by filename (without .json)
            console.log('Successfully loaded all topics from files:', Object.keys(data));
            return data;
          })
        );
      }),
      catchError(error => {
        console.warn('API not available, falling back to static loading:', error);
        return this.loadTopicsStatically();
      }),
      tap(data => {
        console.log('Caching topics data');
        this.cachedData.set(data);
      })
    );
  }

  /**
   * Load topics statically (fallback when API is not available)
   */
  private loadTopicsStatically(): Observable<TopicsCollection> {
    const topicIdsArray = Array.from(this.topicIds());
    
    // Create dynamic requests for each known topic, with error handling
    const requests: { [key: string]: Observable<TopicData | null> } = {};
    
    topicIdsArray.forEach(topicId => {
      // Use API endpoint for all topics to avoid CORS issues
      const request: Observable<TopicData> = this.http.get<TopicData>(`/api/topics/${topicId}`);
      
      // Handle errors gracefully - if file doesn't exist, return null
      requests[topicId] = request.pipe(
        catchError((error: any) => {
          console.warn(`Failed to load topic '${topicId}':`, error.message);
          // Remove from topic IDs if file not found
          if (error.status === 404) {
            const currentIds = this.topicIds();
            if (currentIds.has(topicId)) {
              const updated = new Set(currentIds);
              updated.delete(topicId);
              this.topicIds.set(updated);
            }
          }
          return new Observable<null>(obs => {
            obs.next(null);
            obs.complete();
          });
        })
      );
    });

    if (Object.keys(requests).length === 0) {
      // No topics to load
      return new Observable(observer => {
        observer.next({});
        observer.complete();
      });
    }

    return forkJoin(requests).pipe(
      map(data => {
        // Filter out null values (failed loads)
        const validData: TopicsCollection = {};
        Object.entries(data).forEach(([key, value]) => {
          if (value !== null) {
            validData[key] = value;
          }
        });
        console.log('Successfully loaded all topics from files:', Object.keys(validData));
        return validData;
      }),
      tap(data => {
        console.log('Caching topics data');
        this.cachedData.set(data);
      })
    );
  }

  /**
   * Force reload all topics from JSON files (discards in-memory changes)
   * Use this only when you want to reset to the original data
   */
  reloadTopicsFromFiles(): Observable<TopicsCollection> {
    console.log('Force reloading topics from JSON files (discarding changes)');
    return this.loadTopicsFromFiles().pipe(
      map(data => {
        console.log('Successfully reloaded all topics from files:', Object.keys(data));
        return data as TopicsCollection;
      }),
      tap(data => {
        console.log('Resetting cache with fresh data');
        this.cachedData.set(data);
      })
    );
  }

  /**
   * Get a specific topic by ID
   */
  getTopic(topicId: string): Observable<TopicData | null> {
    return new Observable(observer => {
      const cached = this.cachedData();
      if (cached) {
        console.log(`Getting topic '${topicId}' from cache`);
        observer.next(cached[topicId] || null);
        observer.complete();
      } else {
        console.log(`Cache empty, loading all topics to get '${topicId}'`);
        this.loadAllTopics().subscribe({
          next: (data) => {
            console.log(`Found topic '${topicId}':`, !!data[topicId]);
            observer.next(data[topicId] || null);
            observer.complete();
          },
          error: (err) => {
            console.error(`Error loading topics for '${topicId}':`, err);
            observer.error(err);
          }
        });
      }
    });
  }

  /**
   * Get a specific subtopic from a topic
   */
  getSubTopic(topicId: string, subTopicId: string): Observable<SubTopicData | null> {
    return new Observable(observer => {
      this.getTopic(topicId).subscribe({
        next: (topic) => {
          console.log(`Getting subtopic '${subTopicId}' from topic '${topicId}'`);
          if (topic && topic.subTopics[subTopicId]) {
            console.log(`Found subtopic '${subTopicId}'`);
            observer.next(topic.subTopics[subTopicId]);
          } else {
            console.warn(`Subtopic '${subTopicId}' not found in topic '${topicId}'`);
            observer.next(null);
          }
          observer.complete();
        },
        error: (err) => {
          console.error(`Error getting subtopic '${subTopicId}' from '${topicId}':`, err);
          observer.error(err);
        }
      });
    });
  }

  /**
   * Get a specific sub-subtopic from a subtopic
   */
  getSubSubTopic(topicId: string, subTopicId: string, subSubTopicId: string): Observable<SubSubTopicData | null> {
    return new Observable(observer => {
      this.getSubTopic(topicId, subTopicId).subscribe({
        next: (subTopic) => {
          console.log(`Getting sub-subtopic '${subSubTopicId}' from '${topicId}/${subTopicId}'`);
          if (subTopic && subTopic.subItems && subTopic.subItems[subSubTopicId]) {
            console.log(`Found sub-subtopic '${subSubTopicId}'`);
            observer.next(subTopic.subItems[subSubTopicId]);
          } else {
            console.warn(`Sub-subtopic '${subSubTopicId}' not found in '${topicId}/${subTopicId}'`);
            observer.next(null);
          }
          observer.complete();
        },
        error: (err) => {
          console.error(`Error getting sub-subtopic '${subSubTopicId}':`, err);
          observer.error(err);
        }
      });
    });
  }

  /**
   * Get cached data (synchronous)
   */
  getCachedData(): TopicsCollection | null {
    return this.cachedData();
  }

  /**
   * Export current cache as JSON files (for download/saving)
   * Returns a map of filename -> JSON content
   */
  exportCacheAsFiles(): { [filename: string]: string } {
    const cached = this.cachedData();
    if (!cached) {
      return {};
    }

    const files: { [filename: string]: string } = {};
    
    // Export each topic to its own file
    Object.entries(cached).forEach(([topicId, topicData]) => {
      const filename = `${topicId}.json`;
      files[filename] = JSON.stringify(topicData, null, 2);
    });

    console.log('Exported cache as files:', Object.keys(files));
    return files;
  }

  /**
   * Download all topics as individual JSON files
   */
  downloadAllTopicsAsFiles(): void {
    const files = this.exportCacheAsFiles();
    
    Object.entries(files).forEach(([filename, content]) => {
      const blob = new Blob([content], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
    });

    console.log('Downloaded all topic files');
  }

  /**
   * Update a topic's data
   * Note: Changes are in-memory only until Spring Boot backend is implemented
   */
  updateTopic(topicId: string, updatedData: Partial<TopicData>): Observable<any> {
    const cached = this.cachedData();
    if (!cached || !cached[topicId]) {
      return new Observable(observer => {
        observer.error('Topic not found in cache');
      });
    }

    const fullTopic = { ...cached[topicId], ...updatedData };
    const updated = {
      ...cached,
      [topicId]: fullTopic
    };
    this.cachedData.set(updated);
    console.log(`Topic '${topicId}' updated in cache:`, updatedData);
    
    return new Observable(observer => {
      observer.next({ message: 'Updated in cache (temporary until Spring Boot backend)' });
      observer.complete();
    });
  }

  /**
   * Add a new topic
   * Note: Changes are in-memory only until Spring Boot backend is implemented
   */
  addTopic(topicId: string, topicData: TopicData): Observable<any> {
    const cached = this.cachedData();
    if (!cached) {
      return new Observable(observer => {
        observer.error('Cache not initialized. Load topics first.');
      });
    }

    // Register the new topic ID for future dynamic loading
    const currentIds = new Set(this.topicIds());
    currentIds.add(topicId);
    this.topicIds.set(currentIds);
    console.log('Registered new topic ID:', topicId, 'Total topics:', currentIds.size);

    const updated = {
      ...cached,
      [topicId]: topicData
    };
    this.cachedData.set(updated);
    console.log(`Topic '${topicId}' added to cache:`, topicData);
    
    return new Observable(observer => {
      observer.next({ message: 'Added to cache (temporary until Spring Boot backend)' });
      observer.complete();
    });
  }

  /**
   * Delete a topic
   * Note: Changes are in-memory only until Spring Boot backend is implemented
   */
  deleteTopic(topicId: string): Observable<any> {
    const cached = this.cachedData();
    if (!cached || !cached[topicId]) {
      return new Observable(observer => {
        observer.error('Topic not found in cache');
      });
    }

    // Unregister the topic ID
    const currentIds = new Set(this.topicIds());
    currentIds.delete(topicId);
    this.topicIds.set(currentIds);
    console.log('Unregistered topic ID:', topicId, 'Remaining topics:', currentIds.size);

    const { [topicId]: removed, ...remaining } = cached;
    this.cachedData.set(remaining);
    console.log(`Topic '${topicId}' deleted from cache`);
    
    return new Observable(observer => {
      observer.next({ message: 'Deleted from cache (temporary until Spring Boot backend)' });
      observer.complete();
    });
  }

  /**
   * Add a subtopic to an existing topic
   * Note: Changes are in-memory only until Spring Boot backend is implemented
   */
  addSubTopic(topicId: string, subTopic: SubTopicData): Observable<any> {
    const cached = this.cachedData();
    if (!cached || !cached[topicId]) {
      return new Observable(observer => {
        observer.error('Topic not found in cache');
      });
    }

    const topic = cached[topicId];
    const updatedSubTopics = {
      ...topic.subTopics,
      [subTopic.id]: subTopic
    };
    const updated = {
      ...cached,
      [topicId]: {
        ...topic,
        subTopics: updatedSubTopics
      }
    };
    this.cachedData.set(updated);
    console.log(`SubTopic added to '${topicId}':`, subTopic);
    
    return new Observable(observer => {
      observer.next({ message: 'Added to cache (temporary until Spring Boot backend)' });
      observer.complete();
    });
  }

  /**
   * Remove a subtopic from an existing topic
   * Note: Changes are in-memory only until Spring Boot backend is implemented
   */
  removeSubTopic(topicId: string, subTopicId: string): Observable<any> {
    const cached = this.cachedData();
    if (!cached || !cached[topicId]) {
      return new Observable(observer => {
        observer.error('Topic not found in cache');
      });
    }

    const topic = cached[topicId];
    const { [subTopicId]: removed, ...remaining } = topic.subTopics;
    const updated = {
      ...cached,
      [topicId]: {
        ...topic,
        subTopics: remaining
      }
    };
    this.cachedData.set(updated);
    console.log(`SubTopic '${subTopicId}' removed from '${topicId}'`);
    
    return new Observable(observer => {
      observer.next({ message: 'Removed from cache (temporary until Spring Boot backend)' });
      observer.complete();
    });
  }

  /**
   * Add a sub-subtopic to an existing subtopic
   * Note: Changes are in-memory only until Spring Boot backend is implemented
   */
  addSubSubTopic(topicId: string, subTopicId: string, subSubTopic: SubSubTopicData): Observable<any> {
    const cached = this.cachedData();
    if (!cached || !cached[topicId] || !cached[topicId].subTopics[subTopicId]) {
      return new Observable(observer => {
        observer.error('Topic or SubTopic not found in cache');
      });
    }

    const topic = cached[topicId];
    const subTopic = topic.subTopics[subTopicId];
    const subItems = subTopic.subItems || {};
    
    const updated = {
      ...cached,
      [topicId]: {
        ...topic,
        subTopics: {
          ...topic.subTopics,
          [subTopicId]: {
            ...subTopic,
            subItems: {
              ...subItems,
              [subSubTopic.id]: subSubTopic
            }
          }
        }
      }
    };
    
    this.cachedData.set(updated);
    console.log(`SubSubTopic '${subSubTopic.id}' added to '${topicId}/${subTopicId}'`);
    
    return new Observable(observer => {
      observer.next({ message: 'Added to cache (temporary until Spring Boot backend)' });
      observer.complete();
    });
  }

  /**
   * Remove a sub-subtopic from an existing subtopic
   * Note: Changes are in-memory only until Spring Boot backend is implemented
   */
  removeSubSubTopic(topicId: string, subTopicId: string, subSubTopicId: string): Observable<any> {
    const cached = this.cachedData();
    if (!cached || !cached[topicId] || !cached[topicId].subTopics[subTopicId]) {
      return new Observable(observer => {
        observer.error('Topic or SubTopic not found in cache');
      });
    }

    const topic = cached[topicId];
    const subTopic = topic.subTopics[subTopicId];
    
    if (!subTopic.subItems) {
      return new Observable(observer => {
        observer.error('No sub-subtopics found');
      });
    }

    const { [subSubTopicId]: removed, ...remaining } = subTopic.subItems;
    const updated = {
      ...cached,
      [topicId]: {
        ...topic,
        subTopics: {
          ...topic.subTopics,
          [subTopicId]: {
            ...subTopic,
            subItems: remaining
          }
        }
      }
    };
    
    this.cachedData.set(updated);
    console.log(`SubSubTopic '${subSubTopicId}' removed from '${topicId}/${subTopicId}'`);
    
    return new Observable(observer => {
      observer.next({ message: 'Removed from cache (temporary until Spring Boot backend)' });
      observer.complete();
    });
  }

  /**
   * Update a specific feature in a subtopic's info tab
   */
  updateSubTopicFeature(topicId: string, subTopicId: string, featureIndex: number, newFeature: string): void {
    const cached = this.cachedData();
    if (cached && cached[topicId] && cached[topicId].subTopics[subTopicId]) {
      const subTopic = cached[topicId].subTopics[subTopicId];
      const updatedFeatures = [...subTopic.tabs.info.features];
      updatedFeatures[featureIndex] = newFeature;
      
      const updatedSubTopic: SubTopicData = {
        ...subTopic,
        tabs: {
          ...subTopic.tabs,
          info: {
            ...subTopic.tabs.info,
            features: updatedFeatures
          }
        }
      };
      
      this.addSubTopic(topicId, updatedSubTopic);
      console.log(`Feature ${featureIndex} updated in '${topicId}/${subTopicId}':`, newFeature);
    }
  }

  /**
   * Update code snippet in a subtopic
   */
  updateSubTopicCodeSnippet(topicId: string, subTopicId: string, newSnippet: string): void {
    const cached = this.cachedData();
    if (cached && cached[topicId] && cached[topicId].subTopics[subTopicId]) {
      const subTopic = cached[topicId].subTopics[subTopicId];
      const updatedSubTopic: SubTopicData = {
        ...subTopic,
        tabs: {
          ...subTopic.tabs,
          info: {
            ...subTopic.tabs.info,
            code: {
              ...subTopic.tabs.info.code,
              snippet: newSnippet
            }
          }
        }
      };
      
      this.addSubTopic(topicId, updatedSubTopic);
      console.log(`Code snippet updated in '${topicId}/${subTopicId}'`);
    }
  }

  /**
   * Save a new or updated topic - saves to public/data/ folder via API
   */
  saveTopicToFile(topicData: TopicData): Observable<{ success: boolean; message: string; filePath?: string }> {
    console.log(`Saving topic '${topicData.id}' to file...`);
    
    // Use the Angular SSR server API endpoint to save the topic
    return this.http.post<{ message: string; topic: TopicData; error?: string }>(
      `/api/topics`,
      topicData
    ).pipe(
      map(response => {
        if (response.error) {
          throw new Error(response.error);
        }
        
        // Register the topic ID for loading
        const currentIds = this.topicIds();
        if (!currentIds.has(topicData.id)) {
          this.topicIds.set(new Set([...currentIds, topicData.id]));
          console.log(`Registered new topic ID: ${topicData.id}`);
        }
        
        // Add to cache immediately
        const cached = this.cachedData() || {};
        this.cachedData.set({
          ...cached,
          [topicData.id]: topicData
        });
        
        console.log(`✅ Topic saved: public/data/${topicData.id}.json`);
        
        return {
          success: true,
          message: 'Topic saved successfully to public/data/ folder!',
          filePath: `public/data/${topicData.id}.json`
        };
      }),
      catchError((error: any) => {
        console.error('Error saving topic to file:', error);
        
        // Check if it's a 409 conflict (file exists)
        if (error.status === 409) {
          return new Observable<{ success: boolean; message: string }>(observer => {
            observer.next({ 
              success: false, 
              message: 'A topic with this ID already exists. Please use a different ID or delete the existing file first.' 
            });
            observer.complete();
          });
        }
        
        return new Observable<{ success: boolean; message: string }>(observer => {
          observer.next({ 
            success: false, 
            message: `Failed to save: ${error.error?.message || error.message}. Make sure the server is running.` 
          });
          observer.complete();
        });
      })
    );
  }

  /**
   * Update visual diagrams and animations for an existing topic
   */
  updateTopicVisuals(topicId: string, diagram: VisualDiagramData, animation: AnimationData): Observable<{ success: boolean; message: string }> {
    console.log(`Updating visuals for topic '${topicId}'...`);
    
    // Get the existing topic from cache
    const cached = this.cachedData();
    if (!cached || !cached[topicId]) {
      return new Observable<{ success: boolean; message: string }>(observer => {
        observer.next({ 
          success: false, 
          message: `Topic '${topicId}' not found in cache. Please refresh the page.` 
        });
        observer.complete();
      });
    }
    
    const existingTopic = cached[topicId];
    
    // Update each subtopic with the new visual data
    const updatedSubTopics: { [key: string]: SubTopicData } = {};
    
    for (const [key, subTopic] of Object.entries(existingTopic.subTopics)) {
      updatedSubTopics[key] = {
        ...subTopic,
        tabs: {
          ...subTopic.tabs,
          visual: {
            ...subTopic.tabs.visual,
            diagram: diagram
          },
          animation: {
            ...subTopic.tabs.animation,
            animationData: animation
          }
        }
      };
      
      // Also update sub-items if they exist
      if (subTopic.subItems) {
        const updatedSubItems: { [key: string]: SubSubTopicData } = {};
        
        for (const [subKey, subItem] of Object.entries(subTopic.subItems)) {
          updatedSubItems[subKey] = {
            ...subItem,
            tabs: {
              ...subItem.tabs,
              visual: {
                ...subItem.tabs.visual,
                diagram: diagram
              },
              animation: {
                ...subItem.tabs.animation,
                animationData: animation
              }
            }
          };
        }
        
        updatedSubTopics[key].subItems = updatedSubItems;
      }
    }
    
    // Create updated topic data
    const updatedTopic: TopicData = {
      ...existingTopic,
      subTopics: updatedSubTopics
    };
    
    // Save the updated topic
    return this.saveTopicToFile(updatedTopic).pipe(
      tap(result => {
        if (result.success) {
          console.log(`✅ Visuals updated for topic '${topicId}'`);
        }
      })
    );
  }

  /**
   * Update a specific field in a topic's section
   */
  updateTopicSectionField(
    topicId: string,
    sectionKey: string,
    fieldPath: 'info.description' | 'info.features' | 'info.code.snippet',
    newContent: string
  ): Observable<{ success: boolean; message: string }> {
    console.log(`Updating ${fieldPath} for topic '${topicId}', section '${sectionKey}'...`);
    
    // Get the existing topic from cache
    const cached = this.cachedData();
    if (!cached || !cached[topicId]) {
      return new Observable<{ success: boolean; message: string }>(observer => {
        observer.next({ 
          success: false, 
          message: `Topic '${topicId}' not found in cache. Please refresh the page.` 
        });
        observer.complete();
      });
    }
    
    const existingTopic = cached[topicId];
    
    // Check if section exists
    if (!existingTopic.subTopics[sectionKey]) {
      return new Observable<{ success: boolean; message: string }>(observer => {
        observer.next({ 
          success: false, 
          message: `Section '${sectionKey}' not found in topic '${topicId}'.` 
        });
        observer.complete();
      });
    }
    
    // Create updated topic with modified field
    const updatedSubTopics = { ...existingTopic.subTopics };
    const subTopic = { ...updatedSubTopics[sectionKey] };
    
    // Update the specific field based on path
    if (fieldPath === 'info.description') {
      subTopic.tabs = {
        ...subTopic.tabs,
        info: {
          ...subTopic.tabs.info,
          description: newContent
        }
      };
    } else if (fieldPath === 'info.features') {
      // Parse newContent as array of features (can be string[] or FeatureDetail[])
      let features: (string | FeatureDetail)[] = [];
      
      // First, try to parse as JSON array (for FeatureDetail objects)
      try {
        let cleaned = newContent.trim();
        
        // Extract JSON from code blocks if present
        const jsonBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonBlockMatch) {
          cleaned = jsonBlockMatch[1].trim();
        }
        
        // Try to find JSON array
        const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          
          // Check if it's an array of FeatureDetail objects
          if (Array.isArray(parsed) && parsed.length > 0) {
            const firstItem = parsed[0];
            
            // If first item is an object with required FeatureDetail properties
            if (typeof firstItem === 'object' && firstItem !== null && 
                'name' in firstItem && 'description' in firstItem) {
              console.log('Parsed features as FeatureDetail array:', parsed);
              features = parsed;
            }
          }
        }
      } catch (e) {
        // JSON parsing failed, fall through to markdown list parsing
        console.log('JSON parsing failed for features, falling back to markdown list:', e);
      }
      
      // If JSON parsing didn't work, parse as markdown list (legacy format)
      if (features.length === 0) {
        const stringFeatures: string[] = [];
        const lines = newContent.split('\n').map(line => line.trim());
        
        for (const line of lines) {
          if (line.startsWith('- ') || line.startsWith('* ')) {
            // Markdown list item
            stringFeatures.push(line.substring(2).trim());
          } else if (line.match(/^\d+\.\s/)) {
            // Numbered list item
            stringFeatures.push(line.replace(/^\d+\.\s/, '').trim());
          } else if (line.length > 0 && !line.startsWith('#')) {
            // Plain text line (not a header)
            stringFeatures.push(line);
          }
        }
        
        // Filter out empty lines
        features = stringFeatures.filter(f => f.length > 0);
        
        console.log('Parsed features as string array:', features);
        
        // If no features parsed, split by newlines as fallback
        if (features.length === 0) {
          features = newContent.split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0 && !line.startsWith('#'));
        }
      }
      
      subTopic.tabs = {
        ...subTopic.tabs,
        info: {
          ...subTopic.tabs.info,
          features: features
        }
      };
    } else if (fieldPath === 'info.code.snippet') {
      subTopic.tabs = {
        ...subTopic.tabs,
        info: {
          ...subTopic.tabs.info,
          code: {
            ...subTopic.tabs.info.code,
            snippet: newContent
          }
        }
      };
    }
    
    updatedSubTopics[sectionKey] = subTopic;
    
    const updatedTopic: TopicData = {
      ...existingTopic,
      id: topicId,  // Use the cache key (filename) as the ID, not existingTopic.id
      subTopics: updatedSubTopics
    };
    
    // Save the updated topic
    return this.saveTopicToFile(updatedTopic).pipe(
      tap(result => {
        if (result.success) {
          console.log(`✅ Section field updated for topic '${topicId}'`);
        }
      })
    );
  }

  /**
   * Register a new topic ID for dynamic loading
   */
  registerTopicId(topicId: string): void {
    const currentIds = this.topicIds();
    if (!currentIds.has(topicId)) {
      this.topicIds.set(new Set([...currentIds, topicId]));
      console.log(`Registered topic ID: ${topicId}`);
    }
  }

  /**
   * Get all registered topic IDs
   */
  getTopicIds(): string[] {
    return Array.from(this.topicIds());
  }

  /**
   * Delete a topic file from the server
   */
  deleteTopicFile(topicId: string): Observable<{ success: boolean; message: string }> {
    console.log(`Deleting topic file '${topicId}'...`);
    
    return this.http.delete<{ success: boolean; message: string; error?: string }>(
      `/api/topics/${topicId}`
    ).pipe(
      map(response => {
        if (response.error) {
          throw new Error(response.error);
        }
        
        // Remove from cache
        const cached = this.cachedData();
        if (cached && cached[topicId]) {
          const updated = { ...cached };
          delete updated[topicId];
          this.cachedData.set(updated);
        }
        
        // Remove from topic IDs
        const currentIds = this.topicIds();
        if (currentIds.has(topicId)) {
          const updated = new Set(currentIds);
          updated.delete(topicId);
          this.topicIds.set(updated);
        }
        
        console.log(`✅ Topic file deleted: ${topicId}.json`);
        
        return {
          success: true,
          message: 'Topic file deleted successfully!'
        };
      }),
      catchError((error: any) => {
        console.error('Error deleting topic file:', error);
        
        return new Observable<{ success: boolean; message: string }>(observer => {
          observer.next({ 
            success: false, 
            message: `Failed to delete: ${error.error?.message || error.message}` 
          });
          observer.complete();
        });
      })
    );
  }
}
