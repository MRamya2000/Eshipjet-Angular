import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ShippingChargesService {
  private shippingChargesData: any;
  private carrierSelection = new BehaviorSubject<any>(null);  // Initialize with null or default value

  constructor() {}

  // Set the shipping charges data
  setShippingChargesData(data: any) {
    this.shippingChargesData = data;
  }

  // Get the shipping charges data
  getShippingChargesData() {
    return this.shippingChargesData;
  }

  // Clear all data (optional utility method)
  clearData() {
    this.shippingChargesData = null;
    this.carrierSelection.next(null);  // Reset carrier selection
  }

  // Set the carrier selection data
  setShippingCarrierData(data: any) {
    this.carrierSelection.next(data);  // Emit new value for carrier selection
  }

  // Observable to get carrier selection data
  getShippingCarrierData() {
    return this.carrierSelection.asObservable();  // Return as observable
  }
}
