import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TripService } from '../trip.service';

interface LocationOption {
  city: string;
  country: string;
  code: string;
  label: string;
}

type LocationField = 'origin' | 'destination';
type DateField = 'startDate' | 'endDate';

const LOCATIONS: LocationOption[] = [
  ['Hyderabad', 'India', 'HYD'], ['Bengaluru', 'India', 'BLR'],
  ['Chennai', 'India', 'MAA'], ['New Delhi', 'India', 'DEL'],
  ['Mumbai', 'India', 'BOM'], ['Kolkata', 'India', 'CCU'],
  ['Pune', 'India', 'PNQ'], ['Kochi', 'India', 'COK'],
  ['Goa', 'India', 'GOI'], ['Ahmedabad', 'India', 'AMD'],
  ['Paris', 'France', 'CDG'], ['London', 'United Kingdom', 'LHR'],
  ['New York', 'United States', 'JFK'], ['Los Angeles', 'United States', 'LAX'],
  ['San Francisco', 'United States', 'SFO'], ['Chicago', 'United States', 'ORD'],
  ['Washington, D.C.', 'United States', 'IAD'], ['Toronto', 'Canada', 'YYZ'],
  ['Vancouver', 'Canada', 'YVR'], ['Mexico City', 'Mexico', 'MEX'],
  ['Tokyo', 'Japan', 'HND'], ['Osaka', 'Japan', 'KIX'],
  ['Seoul', 'South Korea', 'ICN'], ['Singapore', 'Singapore', 'SIN'],
  ['Bangkok', 'Thailand', 'BKK'], ['Kuala Lumpur', 'Malaysia', 'KUL'],
  ['Dubai', 'United Arab Emirates', 'DXB'], ['Abu Dhabi', 'United Arab Emirates', 'AUH'],
  ['Doha', 'Qatar', 'DOH'], ['Istanbul', 'Türkiye', 'IST'],
  ['Amsterdam', 'Netherlands', 'AMS'], ['Frankfurt', 'Germany', 'FRA'],
  ['Munich', 'Germany', 'MUC'], ['Zurich', 'Switzerland', 'ZRH'],
  ['Rome', 'Italy', 'FCO'], ['Barcelona', 'Spain', 'BCN'],
  ['Madrid', 'Spain', 'MAD'], ['Lisbon', 'Portugal', 'LIS'],
  ['Sydney', 'Australia', 'SYD'], ['Melbourne', 'Australia', 'MEL'],
  ['Auckland', 'New Zealand', 'AKL'], ['Cape Town', 'South Africa', 'CPT'],
  ['Cairo', 'Egypt', 'CAI'], ['Nairobi', 'Kenya', 'NBO'],
  ['Rio de Janeiro', 'Brazil', 'GIG'], ['Buenos Aires', 'Argentina', 'EZE']
].map(([city, country, code]) => ({
  city, country, code, label: `${city} (${code})`
}));

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
  <section class="page narrow-page">
    <a class="back-link" routerLink="/trips">← Back to My Trips</a>
    <div class="form-heading">
      <div class="eyebrow">LET'S PLAN SOMETHING</div>
      <h1>{{ editId ? 'Edit your trip' : 'Create a new trip' }}</h1>
      <p class="muted">Add the basic details. You can organize your travel documents next.</p>
    </div>
    <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="form-section-title">
        <span class="section-number">01</span>
        <div><b>Trip details</b><small>Tell us a little about your journey.</small></div>
      </div>
      <label>Trip name <em>*</em>
        <input formControlName="tripName" placeholder="e.g. Summer in Europe" maxlength="60"
          [class.invalid-field]="showTripNameError()"
          [attr.aria-invalid]="showTripNameError()"
          [attr.aria-describedby]="showTripNameError() ? 'trip-name-error' : null">
        @if (showTripNameError()) {
          <small id="trip-name-error" class="location-error" role="alert">{{ tripNameError() }}</small>
        }
      </label>

      <div class="field-grid">
        <label>Origin <em>*</em>
          <div class="autocomplete-wrap">
            <input formControlName="origin" placeholder="Search a city or airport code"
              autocomplete="off" role="combobox" aria-autocomplete="list"
              [attr.aria-expanded]="activeLocationField === 'origin' && locationOptions.length > 0"
              [class.invalid-field]="showLocationError('origin')"
              [attr.aria-invalid]="showLocationError('origin')"
              [attr.aria-describedby]="showLocationError('origin') ? 'origin-location-error' : null"
              (focus)="openLocation('origin')" (input)="onLocationInput('origin')"
              (keydown)="handleLocationKeydown($event, 'origin')">
            @if (showLocationError('origin')) {
              <small id="origin-location-error" class="location-error" role="alert">Please select your departure city.</small>
            }
            @if (activeLocationField === 'origin') {
              <div class="suggestion-list" role="listbox">
                @for (option of locationOptions; track option.code; let i = $index) {
                  <button type="button" class="suggestion-option" role="option"
                    [class.active]="i === activeSuggestionIndex"
                    [attr.aria-selected]="selectedOrigin?.code === option.code"
                    (mouseenter)="activeSuggestionIndex = i"
                    (click)="selectLocation('origin', option)">
                    <span><b>{{ option.city }}</b><small>{{ option.country }}</small></span>
                    <strong>{{ option.code }}</strong>
                  </button>
                }
                @if (!locationOptions.length) { <div class="suggestion-empty">No matching cities or airport codes.</div> }
              </div>
            }
          </div>
        </label>
        <label>Destination <em>*</em>
          <div class="autocomplete-wrap">
            <input formControlName="destination" placeholder="Search a city or airport code"
              autocomplete="off" role="combobox" aria-autocomplete="list"
              [attr.aria-expanded]="activeLocationField === 'destination' && locationOptions.length > 0"
              [class.invalid-field]="showLocationError('destination')"
              [attr.aria-invalid]="showLocationError('destination')"
              [attr.aria-describedby]="showLocationError('destination') ? 'destination-location-error' : null"
              (focus)="openLocation('destination')" (input)="onLocationInput('destination')"
              (keydown)="handleLocationKeydown($event, 'destination')">
            @if (showLocationError('destination')) {
              <small id="destination-location-error" class="location-error" role="alert">Please select your destination city.</small>
            }
            @if (activeLocationField === 'destination') {
              <div class="suggestion-list" role="listbox">
                @for (option of locationOptions; track option.code; let i = $index) {
                  <button type="button" class="suggestion-option" role="option"
                    [class.active]="i === activeSuggestionIndex"
                    [attr.aria-selected]="selectedDestination?.code === option.code"
                    (mouseenter)="activeSuggestionIndex = i"
                    (click)="selectLocation('destination', option)">
                    <span><b>{{ option.city }}</b><small>{{ option.country }}</small></span>
                    <strong>{{ option.code }}</strong>
                  </button>
                }
                @if (!locationOptions.length) { <div class="suggestion-empty">No matching cities or airport codes.</div> }
              </div>
            }
          </div>
        </label>
      </div>
      @if (selectedOrigin && selectedDestination && selectedOrigin.code === selectedDestination.code) {
        <small class="field-error">Origin and destination must be different locations.</small>
      }

      <div class="field-grid">
        <label>Start date <em>*</em>
          <div class="calendar-wrap">
            <button type="button" class="date-input" [class.placeholder]="!form.controls.startDate.value"
              [class.invalid-field]="showDateError('startDate')"
              [attr.aria-invalid]="showDateError('startDate')"
              [attr.aria-describedby]="showDateError('startDate') ? 'start-date-error' : null"
              [attr.aria-expanded]="openDateField === 'startDate'"
              (click)="openCalendar('startDate')" (blur)="form.controls.startDate.markAsTouched()">
              {{ form.controls.startDate.value ? formatDate(form.controls.startDate.value) : 'Select a future date' }}
              <span aria-hidden="true">▦</span>
            </button>
            @if (openDateField === 'startDate') { <ng-container [ngTemplateOutlet]="calendar"></ng-container> }
          </div>
          @if (showDateError('startDate')) {
            <small id="start-date-error" class="location-error" role="alert">{{ dateFieldError('startDate') }}</small>
          }
        </label>
        <label>End date <em>*</em>
          <div class="calendar-wrap">
            <button type="button" class="date-input" [class.placeholder]="!form.controls.endDate.value"
              [disabled]="!form.controls.startDate.value"
              [class.invalid-field]="showDateError('endDate')"
              [attr.aria-invalid]="showDateError('endDate')"
              [attr.aria-describedby]="showDateError('endDate') ? 'end-date-error' : null"
              [attr.aria-expanded]="openDateField === 'endDate'"
              (click)="openCalendar('endDate')" (blur)="form.controls.endDate.markAsTouched()">
              {{ form.controls.endDate.value ? formatDate(form.controls.endDate.value) : 'Select after start date' }}
              <span aria-hidden="true">▦</span>
            </button>
            @if (openDateField === 'endDate') { <ng-container [ngTemplateOutlet]="calendar"></ng-container> }
          </div>
          @if (showDateError('endDate')) {
            <small id="end-date-error" class="location-error" role="alert">{{ dateFieldError('endDate') }}</small>
          }
        </label>
      </div>

      <label>Description <span class="optional">OPTIONAL</span>
        <textarea rows="4" formControlName="description" placeholder="What are you looking forward to?"></textarea>
      </label>
      <div class="form-footer">
        <a class="btn btn-outline" routerLink="/trips">Cancel</a>
        <button class="btn btn-primary" type="submit">{{ editId ? 'Save changes' : 'Create trip' }} <span>→</span></button>
      </div>
    </form>
  </section>

  <ng-template #calendar>
    <div class="calendar-popover" (click)="$event.stopPropagation()">
      <div class="calendar-header">
        <button type="button" aria-label="Previous month" (click)="changeMonth(-1)">‹</button>
        <b>{{ calendarMonthLabel }}</b>
        <button type="button" aria-label="Next month" (click)="changeMonth(1)">›</button>
      </div>
      <div class="calendar-grid calendar-weekdays">
        @for (weekday of weekdays; track weekday) { <span>{{ weekday }}</span> }
      </div>
      <div class="calendar-grid">
        @for (day of calendarDays; track $index) {
          @if (day) {
            <button type="button" class="calendar-day" [class.is-today]="dateKey(day) === todayKey"
            [class.is-selected]="isSelectedDate(day)"
              [disabled]="isDateDisabled(day)"
              (click)="selectDate(day)">{{ day.getDate() }}</button>
          } @else { <span class="calendar-empty"></span> }
        }
      </div>
      <small class="calendar-hint">Only future dates are available.</small>
    </div>
  </ng-template>`
})
export class CreateTripComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private service = inject(TripService);

  readonly weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  editId: string | null = null;
  activeLocationField: LocationField | null = null;
  activeSuggestionIndex = 0;
  submitted = false;
  selectedOrigin: LocationOption | null = null;
  selectedDestination: LocationOption | null = null;
  openDateField: DateField | null = null;
  calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  form = this.fb.nonNullable.group({
    tripName: ['', [Validators.required, Validators.maxLength(60)]],
    origin: ['', Validators.required],
    destination: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    description: ['']
  });

  constructor() {
    this.editId = this.route.snapshot.queryParamMap.get('edit');
    if (this.editId) {
      const trip = this.service.getTrip(this.editId);
      if (trip) {
        this.form.patchValue({
          tripName: trip.tripName,
          origin: trip.origin,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          description: trip.description
        });
        this.selectedOrigin = this.findLocation(trip.origin);
        this.selectedDestination = this.findLocation(trip.destination);
      }
    }
  }

  get locationOptions(): LocationOption[] {
    if (!this.activeLocationField) return [];
    const query = this.form.controls[this.activeLocationField].value.trim().toLowerCase();
    const otherSelection = this.activeLocationField === 'origin' ? this.selectedDestination : this.selectedOrigin;
    return LOCATIONS.filter(option =>
      (!otherSelection || option.code !== otherSelection.code) &&
      (!query || `${option.city} ${option.country} ${option.code}`.toLowerCase().includes(query))
    ).slice(0, 8);
  }

  get calendarDays(): Array<Date | null> {
    const first = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), 1);
    const count = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: first.getDay() }, () => null),
      ...Array.from({ length: count }, (_, day) =>
        new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), day + 1))
    ];
  }

  get calendarMonthLabel(): string {
    return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(this.calendarMonth);
  }

  get todayKey(): string {
    return this.dateKey(new Date());
  }

  @HostListener('document:click', ['$event'])
  closePopups(event: Event): void {
    const target = event.target;
    if (target instanceof Element && !target.closest('.autocomplete-wrap')) this.activeLocationField = null;
    if (target instanceof Element && !target.closest('.calendar-wrap')) this.openDateField = null;
  }

  openLocation(field: LocationField): void {
    this.activeLocationField = field;
    this.activeSuggestionIndex = 0;
  }

  showLocationError(field: LocationField): boolean {
    const selected = field === 'origin' ? this.selectedOrigin : this.selectedDestination;
    return !selected && (this.submitted || this.form.controls[field].touched);
  }

  tripNameError(): string {
    const control = this.form.controls.tripName;
    if (!control.value.trim()) return 'Please enter your trip name.';
    if (control.hasError('maxlength')) return 'Trip name must be 60 characters or fewer.';
    return '';
  }

  showTripNameError(): boolean {
    return Boolean(this.tripNameError()) &&
      (this.submitted || this.form.controls.tripName.touched);
  }

  dateFieldError(field: DateField): string {
    const value = this.form.controls[field].value;
    if (!value) {
      return field === 'startDate' ? 'Please select a start date.' : 'Please select an end date.';
    }
    if (value <= this.todayKey) {
      return field === 'startDate' ? 'Start date must be in the future.' : 'End date must be in the future.';
    }
    if (field === 'endDate' && this.form.controls.startDate.value &&
        value <= this.form.controls.startDate.value) {
      return 'End date must be later than start date.';
    }
    return '';
  }

  showDateError(field: DateField): boolean {
    return Boolean(this.dateFieldError(field)) &&
      (this.submitted || this.form.controls[field].touched);
  }

  onLocationInput(field: LocationField): void {
    if (field === 'origin') this.selectedOrigin = null;
    else this.selectedDestination = null;
    this.activeLocationField = field;
    this.activeSuggestionIndex = 0;
  }

  handleLocationKeydown(event: KeyboardEvent, field: LocationField): void {
    if (event.key === 'Escape') {
      this.activeLocationField = null;
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const options = this.locationOptions;
      if (options.length) {
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        this.activeSuggestionIndex = (this.activeSuggestionIndex + delta + options.length) % options.length;
      }
    } else if (event.key === 'Enter' && this.activeLocationField === field) {
      const option = this.locationOptions[this.activeSuggestionIndex];
      if (option) {
        event.preventDefault();
        this.selectLocation(field, option);
      }
    }
  }

  selectLocation(field: LocationField, option: LocationOption): void {
    if (field === 'origin') {
      this.selectedOrigin = option;
      this.form.controls.origin.setValue(option.label);
      this.form.controls.origin.markAsTouched();
    } else {
      this.selectedDestination = option;
      this.form.controls.destination.setValue(option.label);
      this.form.controls.destination.markAsTouched();
    }
    this.activeLocationField = null;
  }

  openCalendar(field: DateField): void {
    if (field === 'endDate' && !this.form.controls.startDate.value) return;
    this.openDateField = field;
    const currentValue = this.form.controls[field].value;
    const dateToShow = currentValue ? this.parseDate(currentValue) :
      field === 'endDate' && this.form.controls.startDate.value ?
        this.parseDate(this.form.controls.startDate.value) : new Date();
    this.calendarMonth = new Date(dateToShow.getFullYear(), dateToShow.getMonth(), 1);
  }

  changeMonth(offset: number): void {
    this.calendarMonth = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + offset, 1);
  }

  isDateDisabled(date: Date): boolean {
    const key = this.dateKey(date);
    if (key <= this.todayKey) return true;
    return this.openDateField === 'endDate' && key <= this.form.controls.startDate.value;
  }

  isSelectedDate(date: Date): boolean {
    return this.openDateField !== null &&
      this.dateKey(date) === this.form.controls[this.openDateField].value;
  }

  selectDate(date: Date): void {
    if (!this.openDateField || this.isDateDisabled(date)) return;
    if (this.openDateField === 'startDate') {
      const oldEnd = this.form.controls.endDate.value;
      const nextStart = this.dateKey(date);
      this.form.controls.startDate.setValue(nextStart);
      this.form.controls.startDate.markAsTouched();
      if (oldEnd && oldEnd <= nextStart) {
        this.form.controls.endDate.setValue('');
        this.form.controls.endDate.markAsTouched();
      }
    } else {
      this.form.controls.endDate.setValue(this.dateKey(date));
      this.form.controls.endDate.markAsTouched();
    }
    this.openDateField = null;
  }

  dateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatDate(value: string): string {
    const date = this.parseDate(value);
    return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }

  private parseDate(value: string): Date {
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  private findLocation(value: string): LocationOption | null {
    const normalized = value.trim().toLowerCase();
    return LOCATIONS.find(option =>
      option.label.toLowerCase() === normalized ||
      option.code.toLowerCase() === normalized ||
      option.city.toLowerCase() === normalized
    ) ?? null;
  }

  save(): void {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.tripNameError() || !this.selectedOrigin || !this.selectedDestination ||
        this.dateFieldError('startDate') || this.dateFieldError('endDate') || this.form.invalid) return;
    if (this.selectedOrigin.code === this.selectedDestination.code) {
      return;
    }
    const value = this.form.getRawValue();
    const trip = {
      tripName: value.tripName.trim(),
      origin: this.selectedOrigin.label,
      destination: this.selectedDestination.label,
      startDate: value.startDate,
      endDate: value.endDate,
      description: value.description.trim()
    };
    if (this.editId) this.service.updateTrip(this.editId, trip);
    else this.service.addTrip(trip);
    this.router.navigate(['/trips']);
  }
}
