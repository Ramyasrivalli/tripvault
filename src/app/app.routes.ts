import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { TripsComponent } from './pages/trips/trips.component';
import { CreateTripComponent } from './pages/create-trip/create-trip.component';
import { DocumentsComponent } from './pages/documents/documents.component';
import { VerifyComponent } from './pages/verify/verify.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: HomeComponent },
  { path: 'trips', component: TripsComponent },
  { path: 'trips/create', component: CreateTripComponent },
  { path: 'trips/:tripId/documents', component: DocumentsComponent },
  { path: 'trips/:tripId/verify/:documentId', component: VerifyComponent },
  { path: '**', redirectTo: 'home' }
];