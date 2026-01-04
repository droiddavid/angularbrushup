import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { TopicDisplay } from './topic-display/topic-display';
import { TopicsDataService } from '../../app/services/topics-data.service';

interface MenuItem {
  id: string;
  label: string;
  children?: MenuItem[];
  parentId?: string;
}

@Component({
  selector: 'app-home',
  imports: [TopicDisplay],
  templateUrl: './homepage.html',
  styleUrl: './homepage.scss'
})
export class HomePage implements OnInit {
  private readonly topicsService = inject(TopicsDataService);
  
  protected readonly selectedTopic = signal<string>('components');
  protected readonly selectedSubTopic = signal<string | null>(null);
  protected readonly selectedSubSubTopic = signal<string | null>(null);
  protected readonly menuOpen = signal<boolean>(false);
  protected readonly expandedMenus = signal<Set<string>>(new Set(['components']));
  protected readonly expandedSubMenus = signal<Set<string>>(new Set());
  
  // Reactive menu items that update automatically when data changes
  protected readonly menuItems = computed(() => {
    const data = this.topicsService.getCachedDataSignal()();
    if (!data) return [];
    
    // Use cache keys (filenames) as the ID, not the internal topic.id
    return Object.entries(data).map(([cacheKey, topic]) => {
      // Safety check: ensure subTopics exists and is an object
      if (!topic.subTopics || typeof topic.subTopics !== 'object') {
        console.warn(`Topic ${cacheKey} has invalid subTopics:`, topic.subTopics);
        return {
          id: cacheKey, // Use cache key (filename) as menu ID
          label: topic.title,
          children: []
        };
      }
      
      return {
        id: cacheKey, // Use cache key (filename) as menu ID
        label: topic.title,
        children: Object.values(topic.subTopics).map(subTopic => {
          // Safety check: ensure subItems exists if present
          const subItems = subTopic.subItems && typeof subTopic.subItems === 'object' 
            ? Object.values(subTopic.subItems).map(subSubTopic => ({
                id: subSubTopic.id,
                label: subSubTopic.label,
                parentId: subTopic.id
              }))
            : undefined;
          
          return {
            id: subTopic.id,
            label: subTopic.label,
            parentId: cacheKey, // Use cache key (filename) as parent ID
            children: subItems
          };
        })
      };
    });
  });

  ngOnInit(): void {
    // Load topics data into the service cache
    this.topicsService.loadAllTopics().subscribe({
      next: () => {
        // Auto-select first subtopic of the default topic
        const items = this.menuItems();
        const firstItem = items.find(item => item.id === this.selectedTopic());
        if (firstItem?.children && firstItem.children.length > 0) {
          this.selectedSubTopic.set(firstItem.children[0].id);
        }
      },
      error: (err) => {
        console.error('Error loading menu data:', err);
      }
    });
  }

  protected selectTopic(topicId: string): void {
    this.selectedTopic.set(topicId);
    
    // Auto-select first subtopic if available
    const items = this.menuItems();
    const selectedItem = items.find(item => item.id === topicId);
    if (selectedItem?.children && selectedItem.children.length > 0) {
      this.selectedSubTopic.set(selectedItem.children[0].id);
    } else {
      this.selectedSubTopic.set(null);
    }
    
    this.selectedSubSubTopic.set(null);
    
    // Close menu on mobile after selection
    if (window.innerWidth <= 768) {
      this.menuOpen.set(false);
    }
  }

  protected selectSubTopic(subTopicId: string | null, parentTopicId?: string): void {
    if (parentTopicId) {
      this.selectedTopic.set(parentTopicId);
    }
    this.selectedSubTopic.set(subTopicId);
    this.selectedSubSubTopic.set(null);
    
    // Close menu on mobile after selection
    if (window.innerWidth <= 768) {
      this.menuOpen.set(false);
    }
  }

  protected selectSubSubTopic(subSubTopicId: string | null, parentSubTopicId?: string, parentTopicId?: string): void {
    if (parentTopicId) {
      this.selectedTopic.set(parentTopicId);
    }
    if (parentSubTopicId) {
      this.selectedSubTopic.set(parentSubTopicId);
    }
    this.selectedSubSubTopic.set(subSubTopicId);
    
    // Close menu on mobile after selection
    if (window.innerWidth <= 768) {
      this.menuOpen.set(false);
    }
  }

  protected toggleSubmenu(menuId: string): void {
    const expanded = this.expandedMenus();
    if (expanded.has(menuId)) {
      // Close the currently open menu
      this.expandedMenus.set(new Set());
    } else {
      // Close all menus and open only this one
      this.expandedMenus.set(new Set([menuId]));
    }
  }

  protected isExpanded(menuId: string): boolean {
    return this.expandedMenus().has(menuId);
  }

  protected toggleSubSubmenu(subMenuId: string): void {
    const expanded = new Set(this.expandedSubMenus());
    if (expanded.has(subMenuId)) {
      expanded.delete(subMenuId);
    } else {
      expanded.add(subMenuId);
    }
    this.expandedSubMenus.set(expanded);
  }

  protected isSubExpanded(subMenuId: string): boolean {
    return this.expandedSubMenus().has(subMenuId);
  }

  protected toggleMenu(): void {
    this.menuOpen.set(!this.menuOpen());
  }
}
