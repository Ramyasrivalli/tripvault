import { Injectable, signal } from '@angular/core';
import { Trip, TravelDocument } from './models';

@Injectable({ providedIn: 'root' })
export class TripService {
  trips = signal<Trip[]>(this.read<Trip[]>('tv-trips', []));
  documents = signal<TravelDocument[]>(this.read<TravelDocument[]>('tv-documents', []));

  private read<T>(key: string, fallback: T): T {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
    catch { return fallback; }
  }
  private persist(): void {
    localStorage.setItem('tv-trips', JSON.stringify(this.trips()));
    localStorage.setItem('tv-documents', JSON.stringify(this.documents()));
  }
  addTrip(data: Omit<Trip, 'id' | 'createdAt'>): Trip {
    const trip: Trip = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    this.trips.update(items => [trip, ...items]); this.persist(); return trip;
  }
  updateTrip(id: string, data: Omit<Trip, 'id' | 'createdAt'>): void {
    this.trips.update(items => items.map(t => t.id === id ? { ...t, ...data } : t)); this.persist();
  }
  deleteTrip(id: string): void {
    this.trips.update(items => items.filter(t => t.id !== id));
    this.documents.update(items => items.filter(d => d.tripId !== id)); this.persist();
  }
  getTrip(id: string): Trip | undefined { return this.trips().find(t => t.id === id); }
  addDocument(doc: TravelDocument): void {
    this.documents.update(items => [doc, ...items]); this.persist();
  }
  updateDocument(id: string, patch: Partial<TravelDocument>): void {
    this.documents.update(items => items.map(d => d.id === id ? { ...d, ...patch } : d)); this.persist();
  }
  getTripDocuments(tripId: string): TravelDocument[] {
    return this.documents().filter(d => d.tripId === tripId);
  }
}