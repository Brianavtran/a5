import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Genres } from './pages/genres/genres';
import { Studios } from './pages/studios/studios';
import { Explorer } from './pages/explorer/explorer';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard },
  { path: 'genres', component: Genres },
  { path: 'studios', component: Studios },
  { path: 'explorer', component: Explorer },
  { path: '**', redirectTo: 'dashboard' }
];