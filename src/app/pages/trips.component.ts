import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TripService } from '../trip.service';
import { formatTripDate, isTripCompleted, isTripUpcoming } from '../models';

type TripFilter = 'all' | 'upcoming' | 'completed';

@Component({
  standalone: true, imports: [RouterLink],
  template: `<section class="page">
    <div class="page-heading"><div><div class="eyebrow">YOUR WORKSPACE</div><h1>My Trips</h1><p class="muted">All your adventures, planned and organized.</p></div><a class="btn btn-primary" routerLink="/trips/create">＋ Create new trip</a></div>
    <div class="list-toolbar"><div class="search-box">⌕ <input placeholder="Search by trip name or destination..." (input)="query.set($any($event.target).value)"></div><span class="result-count">{{ filterLabel }} · {{ filtered.length }} trips</span></div>
    @if (filtered.length) {
      <div class="trip-list">@for (trip of filtered; track trip.id) {
        <article class="trip-row" [routerLink]="['/trips',trip.id,'documents']" role="link" tabindex="0"
          [attr.aria-label]="'Open trip details for ' + trip.tripName"
          (keydown)="onCardKeydown($event, trip.id)">
          <div class="trip-thumb">✈</div>
          <div class="trip-info"><div class="trip-dates">{{ formatDate(trip.startDate) }} — {{ formatDate(trip.endDate) }}</div><h3>{{ trip.tripName }}</h3><p>⌖ {{ trip.origin || 'Origin not set' }} → {{ trip.destination }}</p></div>
          <div class="trip-meta"><span class="status-pill">● {{ isCompleted(trip) ? 'Completed' : 'Planned' }}</span><small>{{ service.getTripDocuments(trip.id).length }} documents</small></div>
          <div class="row-actions" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()">
            <a class="btn btn-outline btn-small" [routerLink]="['/trips',trip.id,'documents']">Open itinerary →</a>
            <button class="more-btn" (click)="edit(trip.id)" title="Edit" [attr.aria-label]="'Edit ' + trip.tripName">✎</button>
            <button class="more-btn danger" (click)="remove(trip.id)" title="Delete" [attr.aria-label]="'Delete ' + trip.tripName">×</button>
          </div>
        </article>
      }</div>
    } @else { <div class="empty-state"><div class="empty-illustration">▤</div><h3>No {{ filter() === 'all' ? '' : filter() + ' ' }}trips found</h3><p>Try another search or create a new trip.</p><a class="btn btn-primary" routerLink="/trips/create">Create a trip</a></div> }
  </section>`
})
export class TripsComponent {
  service = inject(TripService);
  query = signal('');
  filter = signal<TripFilter>('all');
  formatDate = formatTripDate;
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(params => {
      const requested = params.get('filter');
      this.filter.set(requested === 'upcoming' || requested === 'completed' ? requested : 'all');
    });
  }

  get filterLabel(): string {
    return this.filter() === 'all' ? 'All trips' : `${this.filter()[0].toUpperCase()}${this.filter().slice(1)} trips`;
  }

  isCompleted = isTripCompleted;

  get filtered() {
    const q = this.query().toLowerCase();
    return this.service.trips().filter(trip => {
      const matchesSearch = `${trip.tripName} ${trip.origin} ${trip.destination}`.toLowerCase().includes(q);
      const matchesFilter = this.filter() === 'all' ||
        (this.filter() === 'upcoming' ? isTripUpcoming(trip) : isTripCompleted(trip));
      return matchesSearch && matchesFilter;
    });
  }

  onCardKeydown(event: KeyboardEvent, id: string): void {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    this.router.navigate(['/trips', id, 'documents']);
  }

  remove(id: string) { if (confirm('Delete this trip and its saved documents?')) this.service.deleteTrip(id); }
  edit(id: string) { this.router.navigate(['/trips/create'], { queryParams: { edit: id } }); }
}