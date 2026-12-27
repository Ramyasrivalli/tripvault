import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TripService } from '../../trip.service';

interface LocationOption {
  city: string;
  country: string;
  code: string;
  label: string;
}

type LocationField = 'origin' | 'destination';
type DateField = 'startDate' | 'endDate';

const LOCATIONS: LocationOption[] = [
  ['Hyderabad', 'India', 'HYD'],
  ['Bengaluru', 'India', 'BLR'],
  ['Chennai', 'India', 'MAA'],
  ['New Delhi', 'India', 'DEL'],
  ['Mumbai', 'India', 'BOM'],
  ['Kolkata', 'India', 'CCU'],
  ['Pune', 'India', 'PNQ'],
  ['Kochi', 'India', 'COK'],
  ['Goa', 'India', 'GOI'],
  ['Ahmedabad', 'India', 'AMD'],
  ['Paris', 'France', 'CDG'],
  ['London', 'United Kingdom', 'LHR'],
  ['New York', 'United States', 'JFK'],
  ['Los Angeles', 'United States', 'LAX'],
  ['San Francisco', 'United States', 'SFO'],
  ['Chicago', 'United States', 'ORD'],
  ['Washington, D.C.', 'United States', 'IAD'],
  ['Toronto', 'Canada', 'YYZ'],
  ['Vancouver', 'Canada', 'YVR'],
  ['Mexico City', 'Mexico', 'MEX'],
  ['Tokyo', 'Japan', 'HND'],
  ['Osaka', 'Japan', 'KIX'],
  ['Seoul', 'South Korea', 'ICN'],
  ['Singapore', 'Singapore', 'SIN'],
  ['Bangkok', 'Thailand', 'BKK'],
  ['Kuala Lumpur', 'Malaysia', 'KUL'],
  ['Dubai', 'United Arab Emirates', 'DXB'],
  ['Abu Dhabi', 'United Arab Emirates', 'AUH'],
  ['Doha', 'Qatar', 'DOH'],
  ['Istanbul', 'Türkiye', 'IST'],
  ['Amsterdam', 'Netherlands', 'AMS'],
  ['Frankfurt', 'Germany', 'FRA'],
  ['Munich', 'Germany', 'MUC'],
  ['Zurich', 'Switzerland', 'ZRH'],
  ['Rome', 'Italy', 'FCO'],
  ['Barcelona', 'Spain', 'BCN'],
  ['Madrid', 'Spain', 'MAD'],
  ['Lisbon', 'Portugal', 'LIS'],
  ['Sydney', 'Australia', 'SYD'],
  ['Melbourne', 'Australia', 'MEL'],
  ['Auckland', 'New Zealand', 'AKL'],
  ['Cape Town', 'South Africa', 'CPT'],
  ['Cairo', 'Egypt', 'CAI'],
  ['Nairobi', 'Kenya', 'NBO'],
  ['Rio de Janeiro', 'Brazil', 'GIG'],
  ['Buenos Aires', 'Argentina', 'EZE']
].map(([city, country, code]) => ({
  city,
  country,
  code,
  label: `${city} (${code})`
}));

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-trip.component.html',
  styleUrl: './create-trip.component.css'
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

  calendarMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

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

    const query = this.form.controls[
      this.activeLocationField
    ].value.trim().toLowerCase();

    const otherSelection =
      this.activeLocationField === 'origin'
        ? this.selectedDestination
        : this.selectedOrigin;

    return LOCATIONS.filter(
      option =>
        (!otherSelection || option.code !== otherSelection.code) &&
        (!query ||
          `${option.city} ${option.country} ${option.code}`
            .toLowerCase()
            .includes(query))
    ).slice(0, 8);
  }

  get calendarDays(): Array<Date | null> {
    const first = new Date(
      this.calendarMonth.getFullYear(),
      this.calendarMonth.getMonth(),
      1
    );

    const count = new Date(
      this.calendarMonth.getFullYear(),
      this.calendarMonth.getMonth() + 1,
      0
    ).getDate();

    return [
      ...Array.from({ length: first.getDay() }, () => null),
      ...Array.from(
        { length: count },
        (_, day) =>
          new Date(
            this.calendarMonth.getFullYear(),
            this.calendarMonth.getMonth(),
            day + 1
          )
      )
    ];
  }

  get calendarMonthLabel(): string {
    return new Intl.DateTimeFormat(undefined, {
      month: 'long',
      year: 'numeric'
    }).format(this.calendarMonth);
  }

  get todayKey(): string {
    return this.dateKey(new Date());
  }

  @HostListener('document:click', ['$event'])
  closePopups(event: Event): void {
    const target = event.target;

    if (
      target instanceof Element &&
      !target.closest('.autocomplete-wrap')
    ) {
      this.activeLocationField = null;
    }

    if (
      target instanceof Element &&
      !target.closest('.calendar-wrap')
    ) {
      this.openDateField = null;
    }
  }

  openLocation(field: LocationField): void {
    this.activeLocationField = field;
    this.activeSuggestionIndex = 0;
  }

  showLocationError(field: LocationField): boolean {
    const selected =
      field === 'origin'
        ? this.selectedOrigin
        : this.selectedDestination;

    return !selected &&
      (this.submitted || this.form.controls[field].touched);
  }

  tripNameError(): string {
    const control = this.form.controls.tripName;

    if (!control.value.trim()) {
      return 'Please enter your trip name.';
    }

    if (control.hasError('maxlength')) {
      return 'Trip name must be 60 characters or fewer.';
    }

    return '';
  }

  showTripNameError(): boolean {
    return (
      Boolean(this.tripNameError()) &&
      (this.submitted || this.form.controls.tripName.touched)
    );
  }

  dateFieldError(field: DateField): string {
    const value = this.form.controls[field].value;

    if (!value) {
      return field === 'startDate'
        ? 'Please select a start date.'
        : 'Please select an end date.';
    }

    if (value <= this.todayKey) {
      return field === 'startDate'
        ? 'Start date must be in the future.'
        : 'End date must be in the future.';
    }

    if (
      field === 'endDate' &&
      this.form.controls.startDate.value &&
      value <= this.form.controls.startDate.value
    ) {
      return 'End date must be later than start date.';
    }

    return '';
  }

  showDateError(field: DateField): boolean {
    return (
      Boolean(this.dateFieldError(field)) &&
      (this.submitted || this.form.controls[field].touched)
    );
  }

  onLocationInput(field: LocationField): void {
    if (field === 'origin') {
      this.selectedOrigin = null;
    } else {
      this.selectedDestination = null;
    }

    this.activeLocationField = field;
    this.activeSuggestionIndex = 0;
  }

  handleLocationKeydown(
    event: KeyboardEvent,
    field: LocationField
  ): void {
    if (event.key === 'Escape') {
      this.activeLocationField = null;
    } else if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp'
    ) {
      event.preventDefault();

      const options = this.locationOptions;

      if (options.length) {
        const delta = event.key === 'ArrowDown' ? 1 : -1;

        this.activeSuggestionIndex =
          (this.activeSuggestionIndex + delta + options.length) %
          options.length;
      }
    } else if (
      event.key === 'Enter' &&
      this.activeLocationField === field
    ) {
      const option =
        this.locationOptions[this.activeSuggestionIndex];

      if (option) {
        event.preventDefault();
        this.selectLocation(field, option);
      }
    }
  }

  selectLocation(
    field: LocationField,
    option: LocationOption
  ): void {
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
    if (
      field === 'endDate' &&
      !this.form.controls.startDate.value
    ) {
      return;
    }

    this.openDateField = field;

    const currentValue = this.form.controls[field].value;

    const dateToShow = currentValue
      ? this.parseDate(currentValue)
      : field === 'endDate' &&
        this.form.controls.startDate.value
      ? this.parseDate(this.form.controls.startDate.value)
      : new Date();

    this.calendarMonth = new Date(
      dateToShow.getFullYear(),
      dateToShow.getMonth(),
      1
    );
  }

  changeMonth(offset: number): void {
    this.calendarMonth = new Date(
      this.calendarMonth.getFullYear(),
      this.calendarMonth.getMonth() + offset,
      1
    );
  }

  isDateDisabled(date: Date): boolean {
    const key = this.dateKey(date);

    if (key <= this.todayKey) {
      return true;
    }

    return (
      this.openDateField === 'endDate' &&
      key <= this.form.controls.startDate.value
    );
  }

  isSelectedDate(date: Date): boolean {
    return (
      this.openDateField !== null &&
      this.dateKey(date) ===
        this.form.controls[this.openDateField].value
    );
  }

  selectDate(date: Date): void {
    if (!this.openDateField || this.isDateDisabled(date)) {
      return;
    }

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
      this.form.controls.endDate.setValue(
        this.dateKey(date)
      );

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

    return new Intl.DateTimeFormat(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  }

  private parseDate(value: string): Date {
    const [year, month, day] = value
      .slice(0, 10)
      .split('-')
      .map(Number);

    return new Date(year, month - 1, day);
  }

  private findLocation(value: string): LocationOption | null {
    const normalized = value.trim().toLowerCase();

    return (
      LOCATIONS.find(
        option =>
          option.label.toLowerCase() === normalized ||
          option.code.toLowerCase() === normalized ||
          option.city.toLowerCase() === normalized
      ) ?? null
    );
  }

  save(): void {
    this.submitted = true;
    this.form.markAllAsTouched();

    if (
      this.tripNameError() ||
      !this.selectedOrigin ||
      !this.selectedDestination ||
      this.dateFieldError('startDate') ||
      this.dateFieldError('endDate') ||
      this.form.invalid
    ) {
      return;
    }

    if (
      this.selectedOrigin.code ===
      this.selectedDestination.code
    ) {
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

    if (this.editId) {
      this.service.updateTrip(this.editId, trip);
    } else {
      this.service.addTrip(trip);
    }

    this.router.navigate(['/trips']);
  }
}