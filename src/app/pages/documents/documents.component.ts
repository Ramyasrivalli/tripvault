import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { TripService } from '../../trip.service';
import { formatTripDate } from '../../models';

@Component({
  standalone: true,
  imports: [RouterLink],
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.css'
})
export class DocumentsComponent {
 private route = inject(ActivatedRoute);
private router = inject(Router);

service = inject(TripService);
  formatDate = formatTripDate;

  trip = this.service.getTrip(
    this.route.snapshot.paramMap.get('tripId') || ''
  );

  get docs() {
    return this.trip
      ? this.service.getTripDocuments(this.trip.id)
      : [];
  }

  upload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file || !this.trip) return;

    const allowedTypes = [
  'application/pdf',
  'image/jpeg',
  'image/png'
];

const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png'];

const fileName = file.name.toLowerCase();

const isValidType =
  allowedTypes.includes(file.type) ||
  allowedExtensions.some(ext => fileName.endsWith(ext));

if (!isValidType) {
  alert('Please choose a PDF, JPG, JPEG or PNG file.');
  input.value = '';
  return;
}

    if (file.size > 10 * 1024 * 1024) {
      alert('The file must be 10 MB or smaller.');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const id = crypto.randomUUID();

      this.service.addDocument({
        id,
        tripId: this.trip!.id,
        fileName: file.name,
        dataUrl: String(reader.result),
        category: 'Flight',
        title: file.name.replace(/\.pdf$/i, ''),
        confirmationCode: '',
        dateTime: '',
        origin: '',
        destination: '',
        terminal: '',
        status: 'Pending review'
      });

      this.router.navigate([
  '/trips',
  this.trip!.id,
  'verify',
  id
]);
    };

    reader.readAsDataURL(file);
  }
}