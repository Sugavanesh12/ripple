import { computed, Injectable, signal } from '@angular/core';
import { bikeFee, trips, type Trip } from './fixtures';

@Injectable({ providedIn: 'root' })
export class BookingStateService {
  private readonly selectedTrip = signal<Trip>(trips[0]);
  private readonly partySize = signal(1);
  private readonly bike = signal(false);

  readonly trip = this.selectedTrip.asReadonly();
  readonly travellers = this.partySize.asReadonly();
  readonly hasBike = this.bike.asReadonly();
  readonly fares = computed(() => this.trip().fare * this.travellers());
  readonly total = computed(() => this.fares() + (this.hasBike() ? bikeFee : this.trip().id === 'coast' ? 10 : 0));

  chooseTrip(id: string): void {
    const trip = trips.find(item => item.id === id);
    if (trip) this.selectedTrip.set(trip);
  }

  setTravellers(count: number): void {
    if (Number.isInteger(count) && count >= 1 && count <= 4) this.partySize.set(count);
  }

  setBike(selected: boolean): void {
    this.bike.set(selected);
  }

  payload() {
    return { tripId: this.trip().id, travellers: this.travellers(), bike: this.hasBike(), total: this.total() };
  }

  reset(): void {
    this.chooseTrip(trips[0].id);
    this.setTravellers(1);
    this.setBike(false);
  }
}
