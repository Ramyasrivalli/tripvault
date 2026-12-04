import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TripService } from '../trip.service';

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `<section class="page narrow-page"><a class="back-link" routerLink="/trips">← Back to My Trips</a><div class="form-heading"><div class="eyebrow">LET'S PLAN SOMETHING</div><h1>{{ editId ? 'Edit your trip' : 'Create a new trip' }}</h1><p class="muted">Add the basic details. You can organize your travel documents next.</p></div>
  <form class="form-card" [formGroup]="form" (ngSubmit)="save()"><div class="form-section-title"><span class="section-number">01</span><div><b>Trip details</b><small>Tell us a little about your journey.</small></div></div>
    <label>Trip name <em>*</em><input formControlName="name" placeholder="e.g. Summer in Europe"></label>
    <label>Destination <em>*</em><input formControlName="destination" placeholder="e.g. Paris, France"></label>
    <div class="field-grid"><label>Start date <em>*</em><input type="date" formControlName="startDate"></label><label>End date <em>*</em><input type="date" formControlName="endDate"></label></div>
    <label>Description <span class="optional">OPTIONAL</span><textarea rows="4" formControlName="description" placeholder="What are you looking forward to?"></textarea></label>
    @if (error) { <p class="error-text">{{ error }}</p> }
    <div class="form-footer"><a class="btn btn-outline" routerLink="/trips">Cancel</a><button class="btn btn-primary" type="submit">{{ editId ? 'Save changes' : 'Create trip' }} <span>→</span></button></div>
  </form></section>`
})
export class CreateTripComponent {
  private fb=inject(FormBuilder); private router=inject(Router); private route=inject(ActivatedRoute); private service=inject(TripService);
  editId: string|null = null; error='';
  form=this.fb.nonNullable.group({name:['',[Validators.required,Validators.maxLength(60)]],destination:['',Validators.required],startDate:['',Validators.required],endDate:['',Validators.required],description:['']});
  constructor() {
    this.editId=this.route.snapshot.queryParamMap.get('edit');
    if(this.editId){const t=this.service.getTrip(this.editId);if(t)this.form.patchValue(t);}
  }
  save(){this.error='';if(this.form.invalid){this.form.markAllAsTouched();this.error='Please complete all required fields.';return;}
    const v=this.form.getRawValue();if(v.endDate<v.startDate){this.error='End date must be on or after the start date.';return;}
    if(this.editId)this.service.updateTrip(this.editId,v);else this.service.addTrip(v);this.router.navigate(['/trips']);
  }
}