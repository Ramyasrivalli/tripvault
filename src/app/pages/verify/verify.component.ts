import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { TripService } from '../../trip.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './verify.component.html',
  styleUrl: './verify.component.css'
})
export class VerifyComponent {
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private service = inject(TripService);
  private sanitizer = inject(DomSanitizer);

  tripId =
    this.route.snapshot.paramMap.get('tripId') || '';

  doc = this.service
  .getTripDocuments(this.tripId)
  .find(
    d => d.id === this.route.snapshot.paramMap.get('documentId')
  );

  error = '';

  safeUrl: SafeResourceUrl | null = null;
  isPdf = false;

  form = this.fb.nonNullable.group({
    category: ['Flight', Validators.required],
    title: ['', Validators.required],
    confirmationCode: [''],
    dateTime: [''],
    origin: [''],
    destination: [''],
    terminal: ['']
  });
constructor() {
  if (this.doc) {
    this.form.patchValue(this.doc);

    this.isPdf = this.doc.fileName
      .toLowerCase()
      .endsWith('.pdf');

    if (this.isPdf && this.doc.dataUrl) {
      const parts = this.doc.dataUrl.split(',');
      const mimeType = parts[0]
        .match(/:(.*?);/)?.[1] || 'application/pdf';

      const byteCharacters = atob(parts[1]);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);

      const blob = new Blob(
        [byteArray],
        { type: mimeType }
      );

      const blobUrl = URL.createObjectURL(blob);

      this.safeUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(
          blobUrl
        );
    }
  }
}
discard(): void {
  if (!this.doc) return;

  this.service.deleteDocument(this.doc.id);

  this.router.navigate([
    '/trips',
    this.tripId,
    'documents'
  ]);
}

  save(): void {
    if (this.form.invalid) {
      this.error = 'Please enter a booking title.';
      return;
    }

    if (!this.doc) return;

    this.service.updateDocument(this.doc.id, {
      ...this.form.getRawValue(),
      status: 'Saved'
    });

    this.router.navigate([
      '/trips',
      this.tripId,
      'documents'
    ]);
  }
}