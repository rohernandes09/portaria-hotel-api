import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard';
import { GuestsComponent } from './pages/guests';
import { RoomsComponent } from './pages/rooms';
import { StaysComponent } from './pages/stays';
import { AccessComponent } from './pages/access';
import { DeliveriesComponent } from './pages/deliveries';
import { LoginComponent } from './pages/login';
import { OperatorsComponent } from './pages/operators';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'guests', component: GuestsComponent },
  { path: 'rooms', component: RoomsComponent },
  { path: 'stays', component: StaysComponent },
  { path: 'access', component: AccessComponent },
  { path: 'deliveries', component: DeliveriesComponent },
  { path: 'operators', component: OperatorsComponent },
  { path: '**', redirectTo: 'dashboard' }
];
