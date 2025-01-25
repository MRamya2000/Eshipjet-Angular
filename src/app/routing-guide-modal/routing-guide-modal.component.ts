import { Component, ViewChild } from '@angular/core';
import { ERPSHIPService } from '../erpship.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DatePipe } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { UserDataService } from '../services/user-data.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { AddressBookPopupComponent } from '../popup/address-book-popup/address-book-popup.component';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { SharedService } from '../services/ship-now/shared.service';

export interface DropdownOption {
  label: string;
  value: any;
}

@Component({
  selector: 'app-routing-guide-modal',
  templateUrl: './routing-guide-modal.component.html',
  styleUrl: './routing-guide-modal.component.scss',
  providers: [MessageService, ConfirmationService, DatePipe],

})
export class RoutingGuideModalComponent {

  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(AddressBookPopupComponent) popup: AddressBookPopupComponent;

  routingGuideFormData: any;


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

  statusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' },
  ];

  applicableDaysOptions = [
    { label: 'Monday', value: 'Monday' },
    { label: 'Tuesday', value: 'Tuesday' },
    { label: 'Wednesday', value: 'Wednesday' },
    { label: 'Thursday', value: 'Thursday' },
    { label: 'Friday', value: 'Friday' },
    { label: 'Saturday', value: 'Saturday' },
    { label: 'Sunday', value: 'Sunday' },
  ];
  carrierData: any;
  allCarrierServicesData: any;
  carrierServiceData: any;
  primaryCarrierServiceData: any = [];
  firstLegCarrierServiceData: any = [];
  lastLegCarrierServiceData: any = [];
  isEditFlag: boolean = false;


  closeShipScreen(): void {
    this.router.navigate(['home/routingguide']);
  }

  selectedShipmentType: string = 'Shipped';
  shipments: any[] = [];

  locationId: any;
  userContext: any;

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
    public messageService: MessageService,
    private cdr: ChangeDetectorRef,
    private shipNowService: ShipNowService,
    private cookieService: CookieService,
    private userdata: UserDataService,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.today = new Date();
    this.resetform()
    this.fetchDefualtMasterData();
  }

  fetchDefualtMasterData() {
    const payload = {
      "locationid": this.locationId,
      "formname": "shiprequest",
      "type": "modules",
      "defaultmodules": [
        "countrylist",
        'carrierconfiguration'
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.countryOptions = data.countrylist;
      this.carrierData = data?.carrierconfiguration.filter((x: any) => x.LocationId == data['xLocationId']);
      this.carrierData = this.sortByField(this.carrierData, 'CarrierName');
      this.allCarrierServicesData = data?.carrierconfiguration?.flatMap(item => item.carrierServices);
      const recordId = this.sharedService.getRoutingGuideData();
      if (recordId) {
        this.fetchRoutingGuide(recordId);
        this.sharedService.setRoutingGuideData(null);
      }
    });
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

  saveClose() {
    this.saveRoutingGuide();
    this.closeShipScreen();
  }

  saveNew() {
    this.saveRoutingGuide();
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
    this.routingGuideFormData = {
      Header: { applicableDays: '', priority: '', statusRuleType: 'Active', activeFrom: '', activeTo: '', notes: '' },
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
      },
      "CreatedUser": this.userContext.body.user_id,
      "UpdatedUser": this.userContext.body.user_id,
      "CreatedDate": new Date(),
      "UpdatedDate": new Date(),
    }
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

  onCarrierChange(event, fieldName) {
    if (event != undefined) {
      const value = event?.value ?? event;
      var serviceData = this.carrierData.find(rec => rec.CarrierName == value)?.carrierServices;
      if (fieldName == 'primaryCarrier') {
        this.primaryCarrierServiceData = this.sortByField(serviceData, 'ServiceName');
      } else if (fieldName == 'firstLegCarrier') {
        this.firstLegCarrierServiceData = this.sortByField(serviceData, 'ServiceName');
      } else if (fieldName == 'lastLegCarrier') {
        this.lastLegCarrierServiceData = this.sortByField(serviceData, 'ServiceName');
      }
    }
  }


  saveRoutingGuide() {
    if (this.validform()) {
      this.xfservice.postMasters('routingguide', this.routingGuideFormData).subscribe(
        (response) => {
          this.ngOnInit();
        },
        (error) => {
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      );
    }

  }

  UpdateRoutingGuide() {
    if (this.validform()) {
      this.routingGuideFormData.UpdatedDate = new Date();
      this.routingGuideFormData.UpdatedUser = this.userContext.body.user_id;
      delete this.routingGuideFormData?.buttonItem;
      this.xfservice.putMasters('routingguide', this.routingGuideFormData).subscribe(
        (response) => {
          this.ngOnInit();
        },
        (error) => {
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      );
    }

  }

  validform() {
    if (!this.routingGuideFormData?.Header?.applicableDays) {
      this.warningPopup.showWarning('Please Enter Applicable Days');
      return false;
    }
    if (!this.routingGuideFormData?.Header?.priority) {
      this.warningPopup.showWarning('Please Enter Priority');
      return false;
    }
    if (!this.routingGuideFormData?.Header?.statusRuleType) {
      this.warningPopup.showWarning('Please Select Status');
      return false;
    }
    if (!this.routingGuideFormData?.ShipFrom?.fromCity) {
      this.warningPopup.showWarning('Please Enter Ship From City');
      return false;
    }
    if (!this.routingGuideFormData?.ShipFrom?.fromRegion) {
      this.warningPopup.showWarning('Please Enter Ship From Region');
      return false;
    }
    if (!this.routingGuideFormData?.ShipFrom?.fromState) {
      this.warningPopup.showWarning('Please Enter Ship From State');
      return false;
    }
    if (!this.routingGuideFormData?.ShipFrom?.fromMinZip) {
      this.warningPopup.showWarning('Please Enter Ship From Min Zip');
      return false;
    }
    if (!this.routingGuideFormData?.ShipFrom?.fromMaxZip) {
      this.warningPopup.showWarning('Please Enter Ship From Max Zip');
      return false;
    }
    if (!this.routingGuideFormData?.ShipFrom?.fromCountry) {
      this.warningPopup.showWarning('Please Enter Ship From Country');
      return false;
    }
    if (!this.routingGuideFormData?.ShipTo?.toCity) {
      this.warningPopup.showWarning('Please Enter Ship To City');
      return false;
    }
    if (!this.routingGuideFormData?.ShipTo?.toRegion) {
      this.warningPopup.showWarning('Please Enter Ship To Region');
      return false;
    }
    if (!this.routingGuideFormData?.ShipTo?.toState) {
      this.warningPopup.showWarning('Please Enter Ship To State');
      return false;
    }
    if (!this.routingGuideFormData?.ShipTo?.toMinZip) {
      this.warningPopup.showWarning('Please Enter Ship To Min Zip');
      return false;
    }
    if (!this.routingGuideFormData?.ShipTo?.toMaxZip) {
      this.warningPopup.showWarning('Please Enter Ship To Max Zip');
      return false;
    }
    if (!this.routingGuideFormData?.ShipTo?.toCountry) {
      this.warningPopup.showWarning('Please Enter Ship To Country');
      return false;
    }
    if (!this.routingGuideFormData?.ShipmentMethodDetails?.primaryCarrier) {
      this.warningPopup.showWarning('Please Select Shipment Method Primary Carrier');
      return false;
    }
    if (!this.routingGuideFormData?.ShipmentMethodDetails?.primaryServiceLevel) {
      this.warningPopup.showWarning('Please Select Shipment Method Primary Service Level');
      return false;
    }
    if (!this.routingGuideFormData?.ShipmentMethodDetails?.paymentType) {
      this.warningPopup.showWarning('Please Select Shipment Method Payment Type');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToContact) {
      this.warningPopup.showWarning('Please Enter Bill To Contact');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToAddress1) {
      this.warningPopup.showWarning('Please Enter Bill To Address1 ');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToAddress2) {
      this.warningPopup.showWarning('Please Enter Bill To Address2');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToCity) {
      this.warningPopup.showWarning('Please Enter Bill To City');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToState) {
      this.warningPopup.showWarning('Please Enter Bill To State');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToCountry) {
      this.warningPopup.showWarning('Please Enter Bill To Country');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToZip) {
      this.warningPopup.showWarning('Please Enter Bill To Zip');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToPhone) {
      this.warningPopup.showWarning('Please Enter Bill To Phone');
      return false;
    }
    if (!this.routingGuideFormData?.BillingDetails?.billToCompany) {
      this.warningPopup.showWarning('Please Enter Bill To Company');
      return false;
    }
    return true;
  }

  fetchRoutingGuide(id) {
    this.xfservice.getMastersById('routingguide', id).subscribe(
      (response) => {
        if (response) {
          this.routingGuideFormData = response?.[0]?.details;
          this.isEditFlag = true;
          this.onCarrierChange(this.routingGuideFormData?.ShipmentMethodDetails?.primaryCarrier, 'primaryCarrier');
          this.onCarrierChange(this.routingGuideFormData?.ShipmentMethodDetails?.firstLegCarrier, 'firstLegCarrier');
          this.onCarrierChange(this.routingGuideFormData?.ShipmentMethodDetails?.lastLegCarrier, 'lastLegCarrier');

        }
      },
      (error) => {
      }
    );
  }

}
