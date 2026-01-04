import { Routes } from '@angular/router';
import { HomePage } from '../layout/homepage/homepage';
import { AboutPage } from './pages/about.page';
import { ContactPage } from './pages/contact.page';
import { AdminPage } from '../layout/admin/admin';
import { LLMSettingsComponent } from '../layout/llm-settings/llm-settings';
import { FeatureDetailPage } from './pages/feature-detail.page';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomePage },
  { 
    path: 'feature/:topicId/:subtopicId/:featureName', 
    component: FeatureDetailPage
  },
  { path: 'about', component: AboutPage },
  { path: 'contact', component: ContactPage },
  { path: 'admin', component: AdminPage },
  { path: 'llm-settings', component: LLMSettingsComponent },
  { path: '**', redirectTo: '/home' }
];
