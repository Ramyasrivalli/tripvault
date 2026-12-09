export interface Trip {
  id: string;
  tripName: string;
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  description: string;
  createdAt: string;
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isTripUpcoming(trip: Trip, today = new Date()): boolean {
  const endDate = trip.endDate.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(endDate) && endDate >= localDateKey(today);
}

export function isTripCompleted(trip: Trip, today = new Date()): boolean {
  const endDate = trip.endDate.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(endDate) && endDate < localDateKey(today);
}

export function formatTripDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.slice(0, 10));
  if (!match) return 'Date not set';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return 'Date not set';
  }
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}

export interface TravelDocument {
  id: string;
  tripId: string;
  fileName: string;
  dataUrl: string;
  category: string;
  title: string;
  confirmationCode: string;
  dateTime: string;
  origin: string;
  destination: string;
  terminal: string;
  status: 'Pending review' | 'Saved';
}