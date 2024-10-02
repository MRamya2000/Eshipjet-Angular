import { Component, Input, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ERPSHIPService } from 'src/app/erpship.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';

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
  addressBook:any;
  constructor(
    private dataService: GetAllDataService,
    private service: ERPSHIPService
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
      IsActive:true
  }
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
      // EMAIL: this.shipment.EMAIL,
      IsActive:true
      }
    }
  }

  saveShipTo(): void{
    this.service.updateShipToDetails(this.addressBook).subscribe((data) => {
      this.showPopUp = false;
    })
  }

  cancelShipTo(): void {
    this.showPopUp = false;
  }

  ngOnDestroy() {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
}
isFormValid(): boolean {
  return this.addressBook.COMPANY && this.addressBook.CONTACT && 
         this.addressBook.ADDRESS_LINE1 && this.addressBook.CITY && 
         this.addressBook.STATE && this.addressBook.ZIPCODE && 
         this.addressBook.COUNTRY && this.addressBook.EMAIL && 
         this.addressBook.PHONE;
}
}
