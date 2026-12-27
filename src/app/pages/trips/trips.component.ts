import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TripService } from '../../trip.service';
import { formatTripDate, isTripCompleted, isTripUpcoming } from '../../models';

type TripFilter = 'all' | 'upcoming' | 'completed';

@Component({
  standalone: true,
  imports: [RouterLink],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.css'
})
export class TripsComponent {
  service = inject(TripService);
  query = signal('');
  filter = signal<TripFilter>('all');
  formatDate = formatTripDate;

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(params => {
        const requested = params.get('filter');

        this.filter.set(
          requested === 'upcoming' || requested === 'completed'
            ? requested
            : 'all'
        );
      });
  }

  get filterLabel(): string {
    return this.filter() === 'all'
      ? 'All trips'
      : `${this.filter()[0].toUpperCase()}${this.filter().slice(1)} trips`;
  }

  isCompleted = isTripCompleted;

  get filtered() {
    const q = this.query().toLowerCase();

    return this.service.trips().filter(trip => {
      const matchesSearch =
        `${trip.tripName} ${trip.origin} ${trip.destination}`
          .toLowerCase()
          .includes(q);

      const matchesFilter =
        this.filter() === 'all' ||
        (this.filter() === 'upcoming'
          ? isTripUpcoming(trip)
          : isTripCompleted(trip));

      return matchesSearch && matchesFilter;
    });
  }

  onCardKeydown(event: KeyboardEvent, id: string): void {
    if (
      event.target !== event.currentTarget ||
      (event.key !== 'Enter' && event.key !== ' ')
    ) {
      return;
    }

    event.preventDefault();
    this.router.navigate(['/trips', id, 'documents']);
  }

  remove(id: string): void {
    if (confirm('Delete this trip and its saved documents?')) {
      this.service.deleteTrip(id);
    }
  }

  edit(id: string): void {
    this.router.navigate(['/trips/create'], {
      queryParams: { edit: id }
    });
  }
}