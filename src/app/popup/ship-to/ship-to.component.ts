import { Component, Input } from '@angular/core';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';

@Component({
  selector: 'app-ship-to',
  templateUrl: './ship-to.component.html',
  styleUrl: './ship-to.component.scss'
})
export class ShipToComponent {

  showPopUp: boolean = false;
  @Input() shipment : any = {
    ShipTo: {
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
    }
  };
  @Input() isDisabled = false;
  @Input() addressTypes: any;
  @Input() countries: any;

  constructor(
    private dataService: GetAllDataService
  ){}

  changeCountryShipTo(val): void {

  }

  onInputChange() {
    //this.dataService.setShipToFromData(this.shipment);
  }
}
