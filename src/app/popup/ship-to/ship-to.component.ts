import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ERPSHIPService } from 'src/app/erpship.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { WarningPopupComponent } from '../warning-popup/warning-popup.component';
import { LoqateService } from 'src/app/loqate.service';

@Component({
  selector: 'app-ship-to',
  templateUrl: './ship-to.component.html',
  styleUrl: './ship-to.component.scss'
})
export class ShipToComponent implements OnInit, OnDestroy {

  showPopUp: boolean = false;
  private ngUnsubscribe = new Subject<void>();
  @Input() shipment : any;
  @Input() isDisabled = false;
  @Input() addressTypes: any;
  @Input() countries: any;
  @Output() formError: EventEmitter<any> = new EventEmitter<any>();
  addressBook:any;
  constructor(
    private dataService: GetAllDataService,
    private service: ERPSHIPService,private loqateService:LoqateService
  ){}

  ngOnInit(): void {
    this.addressBook={
      COMPANY: '',
      CONTACT: '',
      ADDRESS_LINE1: '',
      ADDRESS_LINE2: '',
      ADDRESS_LINE3: '',
      CITY: '',
      STATE: '',
      ZIPCODE: '',
      COUNTRY: '',
      PHONE: '',
      EMAIL: '',
      ADDRESS_TYPE:'',
      IsActive:true
  }
  console.log(this.addressTypes);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['shipment'] && this.shipment) {    
      this.addressBook={
        COMPANY: this.shipment.COMPANY,
      CONTACT: this.shipment.CONTACT,
      ADDRESS_LINE1: this.shipment.ADDRESS_LINE1,
      ADDRESS_LINE2: this.shipment.ADDRESS_LINE2,
      ADDRESS_LINE3: this.shipment.ADDRESS_LINE3,
      CITY: this.shipment.CITY,
      STATE: this.shipment.STATE,
      ZIPCODE: this.shipment.ZIPCODE,
      COUNTRY: this.shipment.COUNTRY,
      PHONE: this.shipment.PHONE,
      ADDRESS_TYPE: this.shipment.ADDRESS_TYPE,
      // EMAIL: this.shipment.EMAIL,
      IsActive:true
      }
    }
  }

  onSelectAddress(id: string) {
    this.loqateService.retrieveAddress(id).subscribe((response) => {
      const addressDetails = response.Items?.[0]; // Adjust based on actual response structure
      console.log(addressDetails);
      
      this.addressBook.ADDRESS_LINE1 = addressDetails.Line1 || '';
      this.addressBook.ADDRESS_LINE2 = addressDetails.Line2 || '';
      this.addressBook.ADDRESS_LINE3 = addressDetails.Line3 || '';
      this.addressBook.CITY = addressDetails.City || '';
      this.addressBook.STATE = addressDetails.Province || '';
      this.addressBook.ZIPCODE = addressDetails.PostalCode ? addressDetails.PostalCode.split('-')[0] : '';
      this.addressBook.COUNTRY = addressDetails.CountryIso2 || '';
  
      // Map the address type from the response to match dropdown values
      const typeMapping = {
        'Residential': 'residential',
        'Commercial': 'commercial',
      };
  
      this.addressBook.ADDRESS_TYPE = typeMapping[addressDetails.Type] || ''; // Ensure it matches dropdown values
  
      this.searchResults = [];
    });
  }

  saveShipTo(): void{
    if (this.validform()){
      this.service.updateShipToDetails(this.addressBook).subscribe((data) => {
        this.showPopUp = false;
      })
    }
    
  }

  query: string = '';
searchResults: any[] = [];
onCompanyNameInput() {
  if (this.addressBook.ADDRESS_LINE1.length > 2) {
    this.loqateService.lookupAddress(this.addressBook.ADDRESS_LINE1).subscribe((response) => {
      this.searchResults = response.Items; // Adjust based on actual API response structure
    });
  }
}

  cancelShipTo(): void {
    this.showPopUp = false;
  }

  ngOnDestroy() {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
}

validform(){
  if(!this.addressBook.COMPANY){
    this.formError.emit('Company name is required');
    return false
  }
  else if(!this.addressBook.CONTACT){
    this.formError.emit('Contact name is required');
    return false

  }
  else if(!this.addressBook.ADDRESS_LINE1){
    this.formError.emit('Address Line1 is required');
    return false
  }
  else if(!this.addressBook.ADDRESS_LINE2){
    this.formError.emit('Address Line2 is required');
    return false
  }
  else if(!this.addressBook.CITY){
    this.formError.emit('City is required');
    return false
  }
  else if(!this.addressBook.STATE){
    this.formError.emit('State is required');
    return false
  }
  else if(!this.addressBook.ZIPCODE){
    this.formError.emit('Zip Code is required');
    return false
  }
  else if(!this.addressBook.COUNTRY){
    this.formError.emit('Country is required');
    return false
  }
  else if(!this.addressBook.EMAIL){
    this.formError.emit('Email is required');
    return false
  }
  else if(!this.addressBook.PHONE){
    this.formError.emit('Phone is required');
    return false
  }
  else if(!this.addressBook.ADDRESS_TYPE){
    this.formError.emit('Address Type is required');
    return false
  }
  return true
}
}
