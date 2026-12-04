import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { TripService } from '../trip.service';

@Component({
  standalone:true,imports:[ReactiveFormsModule,RouterLink],
  template:`<section class="page"><a class="back-link" [routerLink]="['/trips',tripId,'documents']">← Back to itinerary</a>
    @if(doc){<div class="form-heading"><div class="eyebrow">DOCUMENT REVIEW</div><h1>Review & verify</h1><p class="muted">Check the PDF and add the booking details to your itinerary.</p></div>
    <div class="verify-grid"><div class="preview-card"><div class="preview-head"><div><b>Document preview</b><small>{{ doc.fileName }}</small></div><span class="pdf-badge">PDF</span></div><iframe [src]="safeUrl" title="PDF preview"></iframe><p class="preview-note">Preview is displayed from the uploaded PDF. Text extraction/OCR can be added as a future enhancement.</p></div>
    <form class="form-card verify-form" [formGroup]="form" (ngSubmit)="save()"><div class="form-section-title"><span class="section-number">02</span><div><b>Booking information</b><small>Enter details exactly as shown in your document.</small></div></div>
      <label>Category <em>*</em><select formControlName="category"><option>Flight</option><option>Hotel</option><option>Activity</option><option>Transport</option><option>Coupon</option></select></label>
      <label>Booking title <em>*</em><input formControlName="title" placeholder="e.g. Flight to Paris"></label>
      <label>Confirmation code<input formControlName="confirmationCode" placeholder="Enter booking reference"></label>
      <label>Date & time<input type="datetime-local" formControlName="dateTime"></label>
      <div class="field-grid"><label>Origin<input formControlName="origin" placeholder="From"></label><label>Destination<input formControlName="destination" placeholder="To"></label></div>
      <label>Terminal / Gate<input formControlName="terminal" placeholder="e.g. Terminal 2, Gate A12"></label>
      @if(error){<p class="error-text">{{error}}</p>}
      <div class="form-footer"><a class="btn btn-outline" [routerLink]="['/trips',tripId,'documents']">Discard</a><button class="btn btn-primary" type="submit">Confirm & save <span>→</span></button></div>
    </form></div>} @else{<div class="empty-state"><h3>Document not found</h3><a [routerLink]="['/trips',tripId,'documents']">Return to itinerary</a></div>}
  </section>`
})
export class VerifyComponent {
  private route=inject(ActivatedRoute);private fb=inject(FormBuilder);private router=inject(Router);private service=inject(TripService);private sanitizer=inject(DomSanitizer);
  tripId=this.route.snapshot.paramMap.get('tripId')||'';doc=this.service.documents().find(d=>d.id===this.route.snapshot.paramMap.get('documentId'));error='';
  safeUrl: SafeResourceUrl | null = null;
  form=this.fb.nonNullable.group({category:['Flight',Validators.required],title:['',Validators.required],confirmationCode:[''],dateTime:[''],origin:[''],destination:[''],terminal:['']});
  constructor(){if(this.doc){this.form.patchValue(this.doc);this.safeUrl=this.sanitizer.bypassSecurityTrustResourceUrl(this.doc.dataUrl);}}
  save(){if(this.form.invalid){this.error='Please enter a booking title.';return;}if(!this.doc)return;this.service.updateDocument(this.doc.id,{...this.form.getRawValue(),status:'Saved'});this.router.navigate(['/trips',this.tripId,'documents']);}
}