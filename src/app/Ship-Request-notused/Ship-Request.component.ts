import { Component } from '@angular/core';
import { Table } from 'primeng/table'
import { HttpClient } from '@angular/common/http';
import { ERPSHIPService } from '../erpship.service';
import { MessageService } from 'primeng/api';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-Ship-Request',
  templateUrl: './ship-request.component.html',
  styleUrls: ['./ship-request.component.scss']
})
export class ShipRequestComponent {

  selectedConnection: any;
  connections: Array<any> = [{"id": 1, "name": "d365"}, {"id": 2, "name": "Salesforce"}, {"id": 3, "name": "snowflake"}];
  selectedFilter: any;
  filters: Array<any> = [{"id": 1, "name": "Delivery Number"}, {"id": 2, "name": "Ship Request"}, {"id": 3, "name": "Sales Order"}];
  inputSearch: string = "";
  states: Array<any> = [
    { label: 'Select', value: null },
    { label: 'State 1', value: 'state1' },
    { label: 'State 2', value: 'state2' }
  ];
  addressTypes: Array<any> = [
    { label: 'Residential', value: 'residential' },
    { label: 'Commercial', value: 'commercial' }
  ];
  countries: Array<any> = [
    { label: 'Select', value: null },
    { label: 'Country 1', value: 'country1' },
    { label: 'Country 2', value: 'country2' }
  ];


  shipMethods = [
    { label: 'Ship Method 1', value: 'Ship Method 1' },
    { label: 'Ship Method 2', value: 'Ship Method 2' }
  ];

  serviceTypes = [
    { label: 'Service 1', value: 'Service 1' },
    { label: 'Service 2', value: 'Service 2' }
  ];

  paymentTypes = [
    { label: 'Payment 1', value: 'Payment 1' },
    { label: 'Payment 2', value: 'Payment 2' }
  ];

  costCenters = [
    { label: 'Cost Centre 1', value: 'Cost Centre 1' },
    { label: 'Cost Centre 2', value: 'Cost Centre 2' }
  ];
  ItemsList= [{}];

  selectedShipMethod: string = "";
  selectedServiceType: string = "";
  carrierId: string = "";
  accountNumber: string = "";
  selectedPaymentType: string = "";
  selectedCostCenter: string = "";
  poNo: string = "";
  invoiceNo: string = "";
  notes: string = "";

  selectedValues: string[] = [];

  constructor( ) {

  }

  ngOnInit() {
    this.selectedFilter = this.filters[0];
  }


  handleLocationChange(event: any) {
    console.log("handleLocationChange", event);
  }

  handleDeliveryChange(event: any) {
    console.log("handleDeliveryChange", event);
  }

  


}
