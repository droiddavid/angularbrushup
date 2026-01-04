import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TopicsDataService, FeatureDetail } from '../services/topics-data.service';

@Component({
  selector: 'app-feature-detail-page',
  imports: [CommonModule],
  templateUrl: './feature-detail.page.html',
  styleUrl: './feature-detail.page.scss'
})
export class FeatureDetailPage implements OnInit {
  protected readonly feature = signal<FeatureDetail | null>(null);
  protected readonly loading = signal<boolean>(true);
  protected readonly error = signal<string | null>(null);
  protected readonly topicId = signal<string>('');
  protected readonly subtopicId = signal<string>('');
  protected readonly featureName = signal<string>('');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private topicsService: TopicsDataService
  ) {}

  ngOnInit(): void {
    // Get route parameters
    this.route.params.subscribe(params => {
      const topicId = params['topicId'];
      const subtopicId = params['subtopicId'];
      const featureName = params['featureName'];

      this.topicId.set(topicId);
      this.subtopicId.set(subtopicId);
      this.featureName.set(decodeURIComponent(featureName));

      this.loadFeatureDetail(topicId, subtopicId, featureName);
    });
  }

  private loadFeatureDetail(topicId: string, subtopicId: string, featureName: string): void {
    this.loading.set(true);
    this.error.set(null);

    // Load the topic data
    this.topicsService.getTopic(topicId).subscribe({
      next: (topicData: any) => {
        // Find the subtopic
        const subtopic = topicData.subTopics[subtopicId];
        
        if (!subtopic) {
          this.error.set(`Subtopic "${subtopicId}" not found`);
          this.loading.set(false);
          return;
        }

        // Find the feature
        const decodedFeatureName = decodeURIComponent(featureName);
        const features = subtopic.tabs.info.features;
        const feature = features.find((f: any) => {
          if (typeof f === 'string') {
            return f === decodedFeatureName;
          } else if (typeof f === 'object' && f !== null && 'name' in f) {
            return f.name === decodedFeatureName;
          }
          return false;
        });

        if (!feature) {
          this.error.set(`Feature "${decodedFeatureName}" not found`);
          this.loading.set(false);
          return;
        }

        // Check if it's a FeatureDetail object
        if (typeof feature === 'object' && 'name' in feature) {
          this.feature.set(feature as FeatureDetail);
        } else {
          this.error.set(`Feature "${decodedFeatureName}" does not have detailed information yet`);
        }

        this.loading.set(false);
      },
      error: (err: any) => {
        console.error('Error loading feature detail:', err);
        this.error.set('Failed to load feature details. Please try again.');
        this.loading.set(false);
      }
    });
  }

  protected goBack(): void {
    // Navigate back to the topic view
    this.router.navigate(['/home']);
  }
}
