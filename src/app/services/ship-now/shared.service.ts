import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import * as CryptoJS from 'crypto-js';


@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private selectedTabIndex = new BehaviorSubject<number>(0);
  selectedTabIndex$ = this.selectedTabIndex.asObservable();

  private shipmentSubject = new BehaviorSubject<any>(null);
  shipment$ = this.shipmentSubject.asObservable();

  private invoiceNumber = new BehaviorSubject<any>(null);
  invoiceNumber$ = this.invoiceNumber.asObservable();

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

  private roleDetailsSubject = new BehaviorSubject<any>(null);
  roleDetails$ = this.roleDetailsSubject.asObservable();

  private carrierChangeSubject = new BehaviorSubject<any>(null);
  carrierDetails$ = this.carrierChangeSubject.asObservable();

  private carrierAdditionalOptionsFormDataSubject = new BehaviorSubject<any>(null);
  carrierAdditionalOptionsFormData$ = this.carrierAdditionalOptionsFormDataSubject.asObservable();
  
  shipmentCountryDetail: any;
  plantedLocationDetail: any;
  userRoleAccessDetail: any;
  dashboardTablenDetail: any;
  routingGuideData: any;


  updateShipment(shipment: any): void {
    this.shipmentSubject.next(shipment);
  }

  updateInvoiceNumber(shipment: any): void {
    this.invoiceNumber.next(shipment);
  }

  updateRoleDetails(shipment: any): void {
    this.roleDetailsSubject.next(shipment);
  }

  updateCarrierDetails(shipment: any): void {
    this.carrierChangeSubject.next(shipment);
  }

  
  updatecarrierAdditionalOptionsFormData(data: any): void {
    this.carrierAdditionalOptionsFormDataSubject.next(data);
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
  
  setDashboardTableDetail(data: any) {
    this.dashboardTablenDetail = data;
  }

  getDashboardTableDetail() {
    return this.dashboardTablenDetail;
  }

  private encryptionKey = 'n6xEPeoH2gC3RQYZHL98nL5BHV8v0VqaHmpYFFh0DdQ=';

   encryptArray(array: any[]): string {
    const jsonString = JSON.stringify(array);
    const encryptedData = CryptoJS.AES.encrypt(jsonString, this.encryptionKey).toString();
    return encryptedData;
  }

  decryptArray(encryptedData: string) {
    if(encryptedData){
      const bytes = CryptoJS.AES.decrypt(encryptedData, this.encryptionKey);    
      const decryptedString = bytes.toString(CryptoJS.enc.Utf8);      
      if (decryptedString) {
        return JSON.parse(decryptedString);
      } else {
        console.error('Decryption failed or the data is corrupted.');
        return [];
      }
    }
  }

  private mappedRoleDetailsSubject = new BehaviorSubject<any>(this.getStoredRoleDetails());
  mappedRoleDetails$ = this.mappedRoleDetailsSubject.asObservable();

  private getStoredRoleDetails() {
    const storedData = window.sessionStorage.getItem('roleAccessData');
    return this.decryptArray(storedData)
  }

  private setStoredRoleDetails(data: any) {
    window.sessionStorage.setItem('roleAccessData', this.encryptArray(data))
  }

  updateMappedRoleDetails(shipment: any): void {
    this.setStoredRoleDetails(shipment);
    this.mappedRoleDetailsSubject.next(shipment);
  }

  private freightQuoteApproverSource = new BehaviorSubject<string>(this.getStoredFreightQuoteApprover());
  freightQuoteApprover = this.freightQuoteApproverSource.asObservable();
  
  private getStoredFreightQuoteApprover(): string {
    // Retrieve value from local storage or return the default value
    const storedValue = localStorage.getItem('freightQuoteApprover');
    return storedValue ? storedValue : 'Shipper';
  }

  changeCostCenter(costCenter: string) {
    // Update the BehaviorSubject
    this.freightQuoteApproverSource.next(costCenter);
  
    // Persist the value to local storage
    localStorage.setItem('freightQuoteApprover', costCenter);
  }

  private freightSubmissionStatus: boolean = false;

  setFreightSubmission(status: boolean) {
    this.freightSubmissionStatus = status;
  }

  getFreightSubmission(): boolean {
    return this.freightSubmissionStatus;
  }
  setRoutingGuideData(data: any) {
    this.routingGuideData = data;
  }

  getRoutingGuideData() {
    return this.routingGuideData;
  }

  setSelectedTab(index: number) {
    this.selectedTabIndex.next(index);
  }
 
}
