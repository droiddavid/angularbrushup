# Topics Data Service - CRUD Operations Guide

## Overview
The `TopicsDataService` provides a centralized service for managing topic data with full CRUD (Create, Read, Update, Delete) operations. Since we're using a static JSON file, all modifications are stored in-memory only. In a production environment, these would be API calls to a backend server.

## Service Location
`src/app/services/topics-data.service.ts`

## Data Location
`public/topics-data.json` (served as `/topics-data.json`)

## Data Structure
Topics are stored in JSON format with the following structure:

```typescript
interface TopicData {
  id: string;
  title: string;
  subTopics: Array<{ id: string; label: string }>;
  tabs: {
    info: { ... },
    visual: { ... },
    animation: { ... }
  };
}
```

## CRUD Operations

### 1. READ Operations

#### Load All Topics
```typescript
import { TopicsDataService } from './services/topics-data.service';

constructor(private topicsService: TopicsDataService) {}

loadTopics() {
  this.topicsService.loadAllTopics().subscribe({
    next: (data) => console.log('All topics:', data),
    error: (err) => console.error('Error:', err)
  });
}
```

#### Get Single Topic
```typescript
getTopic() {
  this.topicsService.getTopic('component').subscribe({
    next: (topic) => console.log('Component topic:', topic),
    error: (err) => console.error('Error:', err)
  });
}
```

#### Get Cached Data (Synchronous)
```typescript
getCachedTopics() {
  const cached = this.topicsService.getCachedData();
  console.log('Cached data:', cached);
}
```

### 2. CREATE Operations

#### Add New Topic
```typescript
addNewTopic() {
  const newTopic: TopicData = {
    id: 'services',
    title: 'Services',
    subTopics: [
      { id: 'services-di', label: 'Dependency Injection' },
      { id: 'services-http', label: 'HTTP Client' }
    ],
    tabs: {
      info: {
        title: 'Services',
        description: 'Services are singleton objects used for business logic.',
        features: [
          'Singleton by default',
          'Dependency injection',
          'Shared state management'
        ],
        code: {
          title: 'Example:',
          snippet: '@Injectable({ providedIn: \'root\' })\nexport class DataService { }'
        }
      },
      visual: {
        title: 'Services Architecture',
        type: 'service-diagram'
      },
      animation: {
        title: 'Service Lifecycle',
        description: 'Watch how services are instantiated and injected.',
        animationType: 'services'
      }
    }
  };
  
  this.topicsService.addTopic('services', newTopic);
  console.log('New topic added!');
}
```

#### Add SubTopic
```typescript
addSubTopic() {
  this.topicsService.addSubTopic('component', {
    id: 'component-inputs',
    label: 'Inputs & Outputs'
  });
  console.log('SubTopic added!');
}
```

### 3. UPDATE Operations

#### Update Entire Topic
```typescript
updateTopic() {
  this.topicsService.updateTopic('component', {
    title: 'Angular Components (Updated)',
    tabs: {
      info: {
        description: 'Updated description for components...'
      }
    }
  });
  console.log('Topic updated!');
}
```

#### Update Single Feature
```typescript
updateFeature() {
  this.topicsService.updateFeature(
    'component',
    0,
    'Enhanced encapsulated view logic and styling'
  );
  console.log('Feature updated!');
}
```

#### Update Code Snippet
```typescript
updateCode() {
  const newCode = `@Component({
  selector: 'app-new-example',
  template: '<div>{{ message() }}</div>'
})
export class NewComponent {
  protected message = signal('Updated!');
}`;
  
  this.topicsService.updateCodeSnippet('component', newCode);
  console.log('Code snippet updated!');
}
```

### 4. DELETE Operations

#### Delete Topic
```typescript
deleteTopic() {
  this.topicsService.deleteTopic('forms');
  console.log('Topic deleted!');
}
```

#### Remove SubTopic
```typescript
removeSubTopic() {
  this.topicsService.removeSubTopic('component', 'component-styles');
  console.log('SubTopic removed!');
}
```

## Example Usage in Components

### Example 1: Admin Panel Component
```typescript
import { Component, inject } from '@angular/core';
import { TopicsDataService, TopicData } from './services/topics-data.service';

@Component({
  selector: 'app-admin-panel',
  template: `
    <div class="admin-panel">
      <h2>Topic Management</h2>
      
      <button (click)="loadTopics()">Load Topics</button>
      <button (click)="addDemonstrationTopic()">Add Demo Topic</button>
      <button (click)="updateComponentTopic()">Update Component</button>
      <button (click)="deleteLastTopic()">Delete Last Topic</button>
      
      @if (topics()) {
        <pre>{{ topics() | json }}</pre>
      }
    </div>
  `
})
export class AdminPanel {
  private readonly topicsService = inject(TopicsDataService);
  protected readonly topics = signal<any>(null);

  loadTopics() {
    this.topicsService.loadAllTopics().subscribe({
      next: (data) => this.topics.set(data)
    });
  }

  addDemonstrationTopic() {
    const demo: TopicData = {
      id: 'pipes',
      title: 'Pipes',
      subTopics: [
        { id: 'pipes-built-in', label: 'Built-in Pipes' },
        { id: 'pipes-custom', label: 'Custom Pipes' }
      ],
      tabs: { /* ... */ }
    };
    this.topicsService.addTopic('pipes', demo);
    this.loadTopics(); // Refresh
  }

  updateComponentTopic() {
    this.topicsService.updateTopic('component', {
      title: 'Angular Components [UPDATED]'
    });
    this.loadTopics(); // Refresh
  }

  deleteLastTopic() {
    this.topicsService.deleteTopic('pipes');
    this.loadTopics(); // Refresh
  }
}
```

### Example 2: Topic Editor Component
```typescript
import { Component, inject, signal } from '@angular/core';
import { TopicsDataService } from './services/topics-data.service';

@Component({
  selector: 'app-topic-editor',
  template: `
    <div class="editor">
      <h2>Edit Topic Features</h2>
      
      <select [(ngModel)]="selectedTopic">
        <option value="component">Component</option>
        <option value="router">Router</option>
        <option value="forms">Forms</option>
      </select>
      
      <div class="features">
        <h3>Features:</h3>
        @for (feature of features(); track $index) {
          <div class="feature-item">
            <input [(ngModel)]="features()[$index]" />
            <button (click)="updateFeature($index)">Update</button>
          </div>
        }
      </div>
      
      <div class="code-editor">
        <h3>Code Snippet:</h3>
        <textarea [(ngModel)]="codeSnippet" rows="10"></textarea>
        <button (click)="updateCode()">Update Code</button>
      </div>
    </div>
  `
})
export class TopicEditor {
  private readonly topicsService = inject(TopicsDataService);
  protected selectedTopic = 'component';
  protected features = signal<string[]>([]);
  protected codeSnippet = '';

  ngOnInit() {
    this.loadTopicData();
  }

  loadTopicData() {
    this.topicsService.getTopic(this.selectedTopic).subscribe({
      next: (topic) => {
        if (topic) {
          this.features.set([...topic.tabs.info.features]);
          this.codeSnippet = topic.tabs.info.code.snippet;
        }
      }
    });
  }

  updateFeature(index: number) {
    const newFeature = this.features()[index];
    this.topicsService.updateFeature(this.selectedTopic, index, newFeature);
    console.log('Feature updated!');
  }

  updateCode() {
    this.topicsService.updateCodeSnippet(this.selectedTopic, this.codeSnippet);
    console.log('Code updated!');
  }
}
```

## Important Notes

### In-Memory Only
Since we're using a static JSON file (`/assets/topics-data.json`), all CRUD operations only affect the in-memory cache. Changes will be lost on page refresh.

### Production Implementation
For a real application with persistent storage, you would:

1. **Create a Backend API** (Node.js, .NET, Java, etc.)
   ```typescript
   // Example API endpoints
   GET    /api/topics           // Get all topics
   GET    /api/topics/:id       // Get single topic
   POST   /api/topics           // Create topic
   PUT    /api/topics/:id       // Update topic
   DELETE /api/topics/:id       // Delete topic
   ```

2. **Update Service Methods**
   ```typescript
   updateTopic(topicId: string, data: Partial<TopicData>): Observable<TopicData> {
     return this.http.put<TopicData>(`/api/topics/${topicId}`, data);
   }
   ```

3. **Use a Database** (MongoDB, PostgreSQL, etc.)
   ```javascript
   // Example MongoDB schema
   const topicSchema = new Schema({
     id: String,
     title: String,
     subTopics: [{ id: String, label: String }],
     tabs: { ... }
   });
   ```

## Testing CRUD Operations

Open browser console and run:

```javascript
// Get the service (assuming it's injected in a component)
// In browser console with Angular DevTools:

// Read all topics
topicsService.loadAllTopics().subscribe(data => console.log(data));

// Add new topic
topicsService.addTopic('testing', { id: 'testing', title: 'Testing', ... });

// Update topic
topicsService.updateTopic('component', { title: 'Components (Modified)' });

// Delete topic
topicsService.deleteTopic('testing');

// Check cached data
console.log(topicsService.getCachedData());
```

## File Structure
```
src/
├── app/
│   └── services/
│       └── topics-data.service.ts      # CRUD service
├── assets/
│   └── topics-data.json                # Data source
└── layout/
    └── homepage/
        ├── homepage.ts                  # Uses service to load menu
        └── topic-display/
            └── topic-display.ts         # Uses service to load topic data
```

## Benefits of This Architecture

1. **Single Source of Truth**: All data management in one service
2. **Reusability**: Service can be used anywhere in the app
3. **Testability**: Easy to mock for unit tests
4. **Maintainability**: Changes to data structure only affect the service
5. **Scalability**: Easy to swap JSON file for API calls later
6. **Type Safety**: Full TypeScript interfaces for data structures
