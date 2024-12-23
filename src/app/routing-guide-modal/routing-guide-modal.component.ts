import { Component, ElementRef, NgZone, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { HttpClient } from '@angular/common/http';
import { ERPSHIPService } from '../erpship.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ActivatedRoute, Router } from '@angular/router';
import { Location,DatePipe  } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { GalleriaThumbnails } from 'primeng/galleria';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { UserDataService } from '../services/user-data.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { AddressBookPopupComponent } from '../popup/address-book-popup/address-book-popup.component';
import { CookieService } from 'ngx-cookie-service';

export interface DropdownOption {
  label: string;
  value: any;
}

@Component({
  selector: 'app-routing-guide-modal',
  templateUrl: './routing-guide-modal.component.html',
  styleUrl: './routing-guide-modal.component.scss',
  providers: [MessageService, ConfirmationService,DatePipe],

})
export class RoutingGuideModalComponent {

  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(AddressBookPopupComponent) popup: AddressBookPopupComponent;
  
  routingGuide:any;
  

  shipment: any = {}; //super master data
  isDataLoaded: boolean = false;
  
  saveButtontitle = 'Save';
  showOverlayPopup: boolean;
  countryOptions: any;
  today: Date;

  paymentTypes = [
    { label: 'Sender', value: 'Sender' },
    { label: 'Receipient', value: 'Receipient' },
    { label: 'Third Party', value: 'Third Party' },
    { label: 'Collect', value: 'Collect' }
  ];
  carrierData: any;
  allCarrierServicesData: any;
  carrierServiceData: any;
  
  closeShipScreen(): void {
    this.router.navigate(['home/routingguide']);
  }

  selectedShipmentType: string = 'Shipped';
  shipments: any[] = [];

  locationId:any;
  userContext:any;

  // Filtered shipments based on selectedShipmentType, sorted by ShipDate, and limited to the top 20 recent
  get filteredShipments() {
    return this.shipments
      .filter(
        (shipment) =>
          shipment &&
          shipment.details &&
          shipment.details.TrackingStatus === this.selectedShipmentType
      )
      .sort(
        (a, b) =>
          new Date(b.details.HeaderInfo.ShipDate).getTime() -
          new Date(a.details.HeaderInfo.ShipDate).getTime()
      )
      .slice(0, 20); // Get only the top 20 recent shipments
  }
  constructor(
    private confirmationService: ConfirmationService,
    private xfservice: ERPSHIPService,
    private router: Router,
    private location: Location,
    public messageService: MessageService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private shipNowService: ShipNowService,
    private cookieService: CookieService,
    private datePipe: DatePipe,
    private userdata: UserDataService,
    private ngZone: NgZone
    
  ) {
    // Initialize with current date

    const payload = {
      "locationid": this.locationId,
      "formname":"shiprequest",
      "type":"modules",
      "defaultmodules": [
        "countrylist",
        'carrierconfiguration'

      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
 
      this.countryOptions = data.countrylist;

      this.carrierData = data?.carrierconfiguration.filter((x: any) => x.LocationId == data['xLocationId']);
      this.carrierData=this.sortByField(this.carrierData,'CarrierName');
      this.allCarrierServicesData = data?.carrierconfiguration?.flatMap(item => item.carrierServices);
    
    });
      
  }

  ngOnInit() {
    this.resetform()
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    
    this.today = new Date();
    
  }
  getTimelineData(): void {
    try {
      this.shipNowService
        .getTimelineData()
        .toPromise()
        .then((data) => {
          this.shipments = data;
          // this.connections = data.erp;
          // this.orderTypeFilters = data.ordertypes;
        })
        .catch((error) => {
          console.error('Error fetching shipping data:', error);
        });
    } catch (error) {
      console.error('Unexpected error:', error);
    }
  }

  confirmDelete(rowIndex: number) {
    this.confirmationService.confirm({
      icon: 'pi pi-info-circle',
      message: `
      <div>
        <p>Are you sure you want to delete this record?</p>
        <hr />
      </div>`,
      header: 'Confirmation',
      acceptButtonStyleClass: 'p-button-danger p-button-text',
      rejectButtonStyleClass: 'p-button-text p-button-text',
      acceptIcon: 'none',
      rejectIcon: 'none',

      accept: () => {
        this.deleteRouting(rowIndex);
      },
    });
  }
  deleteRouting(rowIndex: number) {
    // this.products.splice(rowIndex, 1);
  }
  
  showOverlay(event: Event) {
    if (this.overlayPanel) {
      this.overlayPanel.show(event);
      // Call your function here when the panel is shown
      this.getTimelineData();
    }
  }
  selectHistory(shipment: any) {
    shipment.details.HeaderInfo.ShipDate = new Date(
      shipment.details.HeaderInfo.ShipDate
    );
    this.shipment = shipment.details;
    this.overlayPanel.hide();
  }

  onSave() {
    this.xfservice.postRoutingGuide(this.routingGuide).subscribe(
      (data) => {})
  }
  
  saveClose() { 
    this.onSave();
    this.closeShipScreen();
  }

  saveNew(){
    this.onSave();
    this.ngOnInit();
  }
  

  saveOptions = [
    {
      label: 'Save and New',
      command: () => {
        this.saveNew();
      },
    },
    {
      label: 'Save and Close',
      command: () => {
        this.saveClose();
      },
    },
  ];
  
  handlePopupClose() {
    this.showOverlayPopup = false;
  }

  resetform() {
    this.routingGuide = {
      ruleName: '', applicableDays: '', priority: '', statusRuleType: '', activeFromDate: '', activeToDate: '', notes: '',
      
       fromCity: '', fromRegion: '', fromState: '', fromMinZip: '', fromMaxZip: '', fromCountry: '',
       toCity: '', toRegion: '', toState: '', toMinZip: '', toMaxZip: '', toCountry: '' ,
      
      shippingPoint: '', shipToPlantId:'', vendorId: '', customerId: '', serviceLevel: '', hazmatFlag: '', FTZFlag: '',
        maxWeight: '', minWeight: '', minLength: '', maxLength: '', minWidth: '', maxWidth: '', minHeight: '', maxHeight: '', minGirthHeight: '',
        maxGirthHeight: '', minVolume: '', maxVolume: '', incoTerms: '', orderType: '',      
      
        primaryCarrier: '', primaryServiceLevel: '', primaryTransitTime: '', paymentType: '', firstLegCarrier: '',
        firstLegServiceLevel: '', firstLegTransitTime: '', freightAccNum: '', exportBroker: '', exportBrokerService: '', exportBrokerTransitTime: '',
        primaryMOT: '', importBroker: '', importBrokerServiceLevel: '', importBrokerTransitTime: '', primaryDimfactory: '', lastLegCarrier: '',
        lastLegServiceLevel: '', lastLegCarrierTransitTime: '',      
      
        billToContact: '', billToAddress1: '', billToAddress2: '', billToCity: '', billToState: '', billToCountry: '',
        billToZip: '', billToPhone: '', billToCompany: ''
      
    }
  }

  resetform1(){
    this.routingGuide={
      Header: { applicableDays: '', priority: '', statusRuleType: '', shipFrom: '', shipTo: '', notes: '' },
      ShipFrom: { fromCity: '', fromRegion: '', fromState: '', fromMinZip: '', fromMaxZip: '', fromCountry: '' },
      ShipTo: { toCity: '', toRegion: '', toState: '', toMinZip: '', toMaxZip: '', toCountry: '' },
      ShipmentCritieria: {
          shippingPoint: '', vendorId: '', shipToPlantId: '', customerId: '', serviceLevel: '', hazmatFlag: '', FTZFlag: '',
          maxWeight: '', minWeight: '', minLength: '', maxLength: '', minWidth: '', maxWidth: '', minHeight: '', maxHeight: '', minGirthHeight: '',
          maxGirthHeight: '', minVolume: '', maxVolume: '', incoTerms: '', orderType: ''
      },
      ShipmentMethodDetails: {
          primaryCarrier: '', primaryServiceLevel: '', primaryTransitTime: '', paymentType: '', firstLegCarrier: '',
          firstLegServiceLevel: '', firstLegTransitTime: '', freightAccNum: '', exportBroker: '', exportBrokerService: '', exportBrokerTransitTime: '',
          primaryMOT: '', importBroker: '', importBrokerServiceLevel: '', importBrokerTransitTime: '', primaryDimfactory: '', lastLegCarrier: '',
          lastLegServiceLevel: '', lastLegCarrierTransitTime: '',
      },
      BillingDetails: {
          billToContact: '', billToAddress1: '', billToAddress2: '', billToCity: '', billToState: '', billToCountry: '',
          billToZip: '', billToPhone: '', billToCompany: ''
      }}
  }

  sortByField<T>(array: T[], fieldName: keyof T, ascending: boolean = true): T[] {
    return array.sort((a, b) => {
      const valueA = a[fieldName];
      const valueB = b[fieldName];
  
      if (valueA === undefined || valueB === undefined) {
        return 0;
      }
  
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        return ascending ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
      }
  
      if (valueA < valueB) return ascending ? -1 : 1;
      if (valueA > valueB) return ascending ? 1 : -1;
      return 0;
    });
  }

  onCarrierChange(event){
    if(event != undefined)
    {
      const value = event?.value?.CarrierName || event.CarrierName;
      this.carrierServiceData = this.allCarrierServicesData.filter((rec)=>{
        return rec.CarrierName == value;
      });
      this.carrierServiceData=this.sortByField(this.carrierServiceData,'ServiceName')
    }
  }
}
