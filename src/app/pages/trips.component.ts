import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TripService } from '../trip.service';

@Component({
  standalone: true, imports: [DatePipe, RouterLink],
  template: `<section class="page">
    <div class="page-heading"><div><div class="eyebrow">YOUR WORKSPACE</div><h1>My Trips</h1><p class="muted">All your adventures, planned and organized.</p></div><a class="btn btn-primary" routerLink="/trips/create">＋ Create new trip</a></div>
    <div class="list-toolbar"><div class="search-box">⌕ <input placeholder="Search by trip name or destination..." (input)="query.set($any($event.target).value)"></div><span class="result-count">{{ filtered.length }} trips</span></div>
    @if (filtered.length) {
      <div class="trip-list">@for (trip of filtered; track trip.id) {
        <article class="trip-row"><div class="trip-thumb">✈</div><div class="trip-info"><div class="trip-dates">{{ trip.startDate | date:'MMM d, y' }} — {{ trip.endDate | date:'MMM d, y' }}</div><h3>{{ trip.name }}</h3><p>⌖ {{ trip.destination }}</p></div><div class="trip-meta"><span class="status-pill">● Planned</span><small>{{ service.getTripDocuments(trip.id).length }} documents</small></div><div class="row-actions"><a class="btn btn-outline btn-small" [routerLink]="['/trips',trip.id,'documents']">Open itinerary →</a><button class="more-btn" (click)="edit(trip.id)" title="Edit">✎</button><button class="more-btn danger" (click)="remove(trip.id)" title="Delete">×</button></div></article>
      }</div>
    } @else { <div class="empty-state"><div class="empty-illustration">▤</div><h3>No trips found</h3><p>Try another search or create a new trip.</p><a class="btn btn-primary" routerLink="/trips/create">Create a trip</a></div> }
  </section>`
})
export class TripsComponent {
  service = inject(TripService); query = signal('');
  get filtered() { const q=this.query().toLowerCase(); return this.service.trips().filter(t => `${t.name} ${t.destination}`.toLowerCase().includes(q)); }
  remove(id: string) { if (confirm('Delete this trip and its saved documents?')) this.service.deleteTrip(id); }
  edit(id: string) { location.href = `/trips/create?edit=${encodeURIComponent(id)}`; }
}