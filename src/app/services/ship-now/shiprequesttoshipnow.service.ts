import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ShipRequestToShipNowService {
  private rowData: any;
  private shipData: any;
  private fromURL: any;

  setData(data: any) {
    this.rowData = data;
    console.log('setData called. Data saved:', data);
  }

  getData() {
    console.log('getData called. Data retrieved:', this.rowData);
    return this.rowData;
  }

  clearData() {
    console.log('clearData called. Clearing rowData.');
    this.rowData = null;
  }

  setShipFromData(data: any) {
    this.shipData = data;
    console.log('setShipFromData called. Ship data saved:', data);
  }

  getShipFromData() {
    console.log('getShipFromData called. Ship data retrieved:', this.shipData);
    return this.shipData;
  }

  setFromURLData(data: any) {
    this.fromURL = data;
    console.log('setFromURLData called. URL data saved:', data);
  }

  getFromURLData() {
    console.log('getFromURLData called. URL data retrieved:', this.fromURL);
    return this.fromURL;
  }
}
