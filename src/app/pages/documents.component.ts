import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TripService } from '../trip.service';
import { formatTripDate } from '../models';

@Component({
  standalone: true, imports: [RouterLink],
  template: `<section class="page"><a class="back-link" routerLink="/trips">← Back to My Trips</a>
    @if (trip) {
      <div class="page-heading"><div><div class="eyebrow">YOUR ITINERARY</div><h1>{{ trip.tripName }}</h1><p class="muted">⌖ {{ trip.origin || 'Origin not set' }} → {{ trip.destination }} <span class="dot-sep">•</span> {{ formatDate(trip.startDate) }} — {{ formatDate(trip.endDate) }}</p></div><button class="btn btn-primary" (click)="picker.click()">＋ Upload document</button></div>
      <input #picker type="file" accept="application/pdf,.pdf" hidden (change)="upload($event)">
      <div class="upload-panel"><div class="upload-symbol">↑</div><h3>Add your travel documents</h3><p>Upload flight tickets, hotel confirmations and other PDF bookings.</p><button class="btn btn-outline" (click)="picker.click()">Browse PDF files</button><small>PDF only · Maximum file size 10 MB</small></div>
      <div class="section-head compact"><div><div class="eyebrow">TRIP DOCUMENTS</div><h2>Bookings & documents</h2></div><span class="result-count">{{ docs.length }} items</span></div>
      @if(docs.length){<div class="document-list">@for(doc of docs;track doc.id){<div class="document-row"><div class="pdf-icon">PDF</div><div class="document-info"><b>{{ doc.title || doc.fileName }}</b><small>{{ doc.fileName }} · {{ doc.status }}</small></div><a class="btn btn-outline btn-small" [routerLink]="['/trips',trip.id,'verify',doc.id]">Review details →</a></div>}</div>}
      @else{<p class="muted helper-text">Your uploaded documents will appear here.</p>}
    } @else { <div class="empty-state"><h3>Trip not found</h3><a routerLink="/trips">Return to My Trips</a></div> }
  </section>`
})
export class DocumentsComponent {
  private route=inject(ActivatedRoute); service=inject(TripService);
  formatDate = formatTripDate;
  trip=this.service.getTrip(this.route.snapshot.paramMap.get('tripId')||'');
  get docs(){return this.trip?this.service.getTripDocuments(this.trip.id):[];}
  upload(event:Event){
    const input=event.target as HTMLInputElement;const file=input.files?.[0];if(!file||!this.trip)return;
    if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf')){alert('Please choose a PDF file.');input.value='';return;}
    if(file.size>10*1024*1024){alert('The PDF must be 10 MB or smaller.');input.value='';return;}
    const reader=new FileReader();reader.onload=()=>{const id=crypto.randomUUID();this.service.addDocument({id,tripId:this.trip!.id,fileName:file.name,dataUrl:String(reader.result),category:'Flight',title:file.name.replace(/\.pdf$/i,''),confirmationCode:'',dateTime:'',origin:'',destination:'',terminal:'',status:'Pending review'});location.href=`/trips/${this.trip!.id}/verify/${id}`;};reader.readAsDataURL(file);
  }
}