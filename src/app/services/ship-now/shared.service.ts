import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private shipmentSubject = new BehaviorSubject<any>(null);
  shipment$ = this.shipmentSubject.asObservable();

  private trackingStatusSubject = new BehaviorSubject<any>(null);
  trackingStatus$ = this.trackingStatusSubject.asObservable();

  private internationalHUSubject = new BehaviorSubject<any>(null);
  internationalHU$ = this.internationalHUSubject.asObservable();

  private shipmentDataSource = new BehaviorSubject<any>(null);
  currentShipmentData = this.shipmentDataSource.asObservable();

  private autopackSubject = new BehaviorSubject<boolean>(false);
  autopack$ = this.autopackSubject.asObservable();

  private autoscanSubject = new BehaviorSubject<boolean>(false);
  autoscan$ = this.autoscanSubject.asObservable();

  private fromUrlSubject = new BehaviorSubject<any>(null);
  fromUrlSubject$ = this.fromUrlSubject.asObservable();
  shipmentCountryDetail: any;
  plantedLocationDetail: any;
  userRoleAccessDetail: any;


  updateShipment(shipment: any): void {
    this.shipmentSubject.next(shipment);
  }

  updateTrackingStatus(trackingStatus: any): void {
    this.trackingStatusSubject.next(trackingStatus);
  }

  updateinternationalHU(internationalHU: any): void {
    this.internationalHUSubject.next(internationalHU);
  }

  clearInternationalHU(): void {
    this.internationalHUSubject.next(null);
  }

  setShipmentData(data: any) {
    this.shipmentDataSource.next(data);
  }

  getShipmentData() {
    return this.currentShipmentData;
  }

  setAutopack(status: boolean): void {
    this.autopackSubject.next(status);
  }

  setAutoscan(status: boolean): void {
    this.autoscanSubject.next(status);
  }

  updatefromURL(fromUrlSubject: any): void {
    this.fromUrlSubject.next(fromUrlSubject);
  }

  setShipmentCountryDetail(data: any) {
    this.shipmentCountryDetail = data;
  }

  getShipmentCountryDetail() {
    return this.shipmentCountryDetail;
  }

  setPlantedLocationDetail(data: any) {
    this.plantedLocationDetail = data;
  }

  getPlantedLocationDetail() {
    return this.plantedLocationDetail;
  }

  clearShipmentCountryDetail() {
    this.shipmentCountryDetail = null;
  }

  setUserRoleAccessDetail(data: any) {
    this.userRoleAccessDetail = data;
  }
  
  getUserRoleAccessDetail() {
    return this.userRoleAccessDetail;
  }

  clearUserRoleAccessDetail() {
    this.userRoleAccessDetail = null;
  }
}
