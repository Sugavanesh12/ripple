import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { BookingStateService } from './booking-state';
import { bikeFee } from './fixtures';

@Component({
  imports: [RouterLink, MatButtonModule],
  template: `
    <p class="eyebrow">Step 4 of 4</p><h1 tabindex="-1">Review your booking</h1>
    <p>{{ state.trip().name }} · {{ state.trip().date }}</p>
    <dl class="price-list">
      <dt>{{ state.travellers() }} × £{{ state.trip().fare }} rail fare</dt><dd>£{{ state.fares() }}</dd>
      <dt>Bike space</dt><dd>£{{ state.hasBike() ? fee : 0 }}</dd>
      <dt>Total due today</dt><dd data-testid="total">£{{ state.total() }}</dd>
    </dl>
    <div role="status">@if (reference()) { Booking confirmed · {{ reference() }} }</div>
    @if (error()) { <p role="alert">Confirmation failed. Please try again.</p> }
    <div class="actions">
      @if (reference()) {
        <a mat-flat-button routerLink="../step-1" (click)="state.reset()">Book another trip</a>
      } @else {
        <a mat-button routerLink="../step-3">Back</a>
        <button mat-flat-button (click)="confirm()" [disabled]="busy()">Confirm booking</button>
      }
    </div>
  `,
})
export class ReviewStep {
  readonly state = inject(BookingStateService);
  readonly fee = bikeFee;
  readonly reference = signal('');
  readonly busy = signal(false);
  readonly error = signal(false);
  private readonly http = inject(HttpClient);

  confirm(): void {
    this.busy.set(true);
    this.error.set(false);
    this.http.post<{ reference: string }>('/api/confirm', this.state.payload()).subscribe({
      next: result => this.reference.set(result.reference),
      error: () => { this.busy.set(false); this.error.set(true); },
    });
  }
}
