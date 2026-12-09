import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TripService } from '../trip.service';
import { formatTripDate, isTripCompleted, isTripUpcoming } from '../models';

@Component({
  standalone: true, imports: [CommonModule, RouterLink],
  template: `
  <section class="page">
    <div class="welcome">
      <div><div class="eyebrow light">YOUR TRAVEL HUB</div><h1>Every journey,<br>beautifully organized.</h1><p>All your trips, bookings and travel documents — together in one place.</p><div class="welcome-actions"><a class="btn btn-white" routerLink="/trips/create">＋ Create a trip</a><a class="text-link light-link" routerLink="/trips">View my trips <span>→</span></a></div></div>
      <div class="hero-art"><div class="sun"></div><div class="mountain m1"></div><div class="mountain m2"></div><div class="plane">✈</div><div class="hero-note">YOUR NEXT ADVENTURE<br><b>STARTS HERE</b></div></div>
    </div>
    <div class="section-head"><div><div class="eyebrow">YOUR OVERVIEW</div><h2>Travel at a glance</h2><p class="muted">A little overview of what you have planned.</p></div><a class="btn btn-outline" routerLink="/trips">All trips <span>→</span></a></div>
    <div class="stats-grid"><a class="stat-card stat-link" routerLink="/trips" [queryParams]="{filter:'all'}"><div class="stat-icon purple">▤</div><div class="stat-label">Total trips</div><strong>{{ trips.trips().length }}</strong><small>View all trips →</small></a><a class="stat-card stat-link" routerLink="/trips" [queryParams]="{filter:'upcoming'}"><div class="stat-icon blue">✈</div><div class="stat-label">Upcoming trips</div><strong>{{ upcoming }}</strong><small>Ready for your next journey →</small></a><a class="stat-card stat-link" routerLink="/trips" [queryParams]="{filter:'completed'}"><div class="stat-icon green">✓</div><div class="stat-label">Completed trips</div><strong>{{ completed }}</strong><small>View completed trips →</small></a></div>
    <div class="section-head compact"><div><div class="eyebrow">RECENTLY PLANNED</div><h2>Your trips</h2></div><a class="text-link" routerLink="/trips">See all trips →</a></div>
    <div class="trip-grid" *ngIf="trips.trips().length; else empty">
      @for (trip of trips.trips().slice(0,3); track trip.id) {
        <a class="trip-card" [routerLink]="['/trips',trip.id,'documents']"><div class="trip-cover"><span class="cover-tag">✦ TRIP</span><span class="cover-plane">✈</span></div><div class="trip-card-body"><div class="trip-dates">{{ formatDate(trip.startDate) }} — {{ formatDate(trip.endDate) }}</div><h3>{{ trip.tripName }}</h3><p>⌖ {{ trip.origin || 'Origin not set' }} → {{ trip.destination }}</p><div class="card-link">Open itinerary <span>→</span></div></div></a>
      }
    </div>
    <ng-template #empty><div class="empty-state"><div class="empty-illustration">✈</div><h3>Your next adventure awaits</h3><p>Create your first trip to start organizing bookings and travel documents.</p><a class="btn btn-primary" routerLink="/trips/create">Create your first trip</a></div></ng-template>
  </section>`
})
export class HomeComponent {
  trips = inject(TripService);
  formatDate = formatTripDate;
  get upcoming(): number {
    return this.trips.trips().filter(trip => isTripUpcoming(trip)).length;
  }
  get completed(): number {
    return this.trips.trips().filter(trip => isTripCompleted(trip)).length;
  }
}