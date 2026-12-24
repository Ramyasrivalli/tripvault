import { Injectable, signal } from '@angular/core';
import { Trip, TravelDocument } from './models';

@Injectable({ providedIn: 'root' })
export class TripService {
  trips = signal<Trip[]>(this.readTrips());
  documents = signal<TravelDocument[]>(this.read<TravelDocument[]>('tv-documents', []));
  private fileData = new Map<string, string>();
  private readTrips(): Trip[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('tv-trips') || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter((item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null
      ).flatMap(item => {
        const destination = typeof item['destination'] === 'string' ? item['destination'] : '';
        const id = typeof item['id'] === 'string' ? item['id'] : '';
        if (!id || !destination) return [];
        return [{
          id,
          tripName: typeof item['tripName'] === 'string' ? item['tripName'] :
            typeof item['name'] === 'string' ? item['name'] : '',
          origin: typeof item['origin'] === 'string' ? item['origin'] : '',
          destination,
          startDate: typeof item['startDate'] === 'string' ? item['startDate'] : '',
          endDate: typeof item['endDate'] === 'string' ? item['endDate'] : '',
          description: typeof item['description'] === 'string' ? item['description'] : '',
          createdAt: typeof item['createdAt'] === 'string' ? item['createdAt'] : ''
        }];
      });
    } catch {
      return [];
    }
  }

  private read<T>(key: string, fallback: T): T {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
    catch { return fallback; }
  }
private persist(): void {
  localStorage.setItem('tv-trips', JSON.stringify(this.trips()));

  const documentsWithoutFiles = this.documents().map(doc => ({
    ...doc,
    dataUrl: ''
  }));

  localStorage.setItem(
    'tv-documents',
    JSON.stringify(documentsWithoutFiles)
  );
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
  this.fileData.set(doc.id, doc.dataUrl);

  const documentWithoutFile = {
    ...doc,
    dataUrl: ''
  };

  this.documents.update(items => [
    documentWithoutFile,
    ...items
  ]);

  this.persist();
}
  updateDocument(
  id: string,
  patch: Partial<TravelDocument>
): void {
  this.documents.update(items =>
    items.map(d =>
      d.id === id
        ? { ...d, ...patch }
        : d
    )
  );

  this.persist();
}
deleteDocument(id: string): void {
  this.documents.update(items =>
    items.filter(d => d.id !== id)
  );

  this.fileData.delete(id);

  this.persist();
}
  getTripDocuments(tripId: string): TravelDocument[] {
  return this.documents()
    .filter(d => d.tripId === tripId)
    .map(doc => ({
      ...doc,
      dataUrl: this.fileData.get(doc.id) || doc.dataUrl
    }));
}
}