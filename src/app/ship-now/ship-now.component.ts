import { animate, style, transition, trigger } from '@angular/animations';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ChangeDetectorRef, Component, ViewEncapsulation, ViewChild, SimpleChanges, NgZone, OnInit, AfterContentInit, HostListener } from '@angular/core';
import { ShipToFromComponent } from '../pages/dashboard/ship-to-from/ship-to-from.component';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { GetAllDataService } from '../services/ship-now/get-all-data.service';
import { ShipNowService } from '../services/ship-now/ship-now.service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { ERPSHIPService } from '../erpship.service';
import { SharedService } from '../services/ship-now/shared.service';
import { ShipNowPackComponent } from '../pages/dashboard/ship-now-pack/ship-now-pack.component';
import { RoutingBillingDetailComponent } from '../pages/dashboard/routing-billing-detail/routing-billing-detail.component';
import { DashboardHeaderComponent } from '../pages/dashboard/dashboard-header/dashboard-header.component';
import { UserDataService } from '../services/user-data.service';
import { ShipRequestToShipNowService } from '../services/ship-now/shiprequesttoshipnow.service';
import { ColumnConfigService } from '../services/column-config-service';
import { BehaviorSubject, lastValueFrom, retry } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';

import { OverlayPanel } from 'primeng/overlaypanel';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import { OrderService } from '../services/order/order.service';
import { InternationalDetailsComponent } from '../pages/dashboard/international-details/international-details.component';
import { LoadingService } from '../services/loading-service.service';
import { Router } from '@angular/router';
import { DefaultLocationService } from '../services/defaultLocation.service';
import { ShippingChargesService } from '../services/shipping-charges.service';
import { AdditionalInfoComponent } from '../additional-info/additional-info.component';
import {UtilityService} from '../utils/Utility';
import { ZIndexService } from '../services/zindex.service';
import { PrintserviceService } from '../shared/printservice.service';

@Component({
  selector: 'app-ship-now',
  templateUrl: './ship-now.component.html',
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./ship-now.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('500ms ease-in', style({ opacity: 1 })),
      ]),
    ]),
  ],
})
export class ShipNowComponent implements OnInit,AfterContentInit {
  @ViewChild(ShipToFromComponent) shipToFromComponent: ShipToFromComponent;
  @ViewChild(ShipNowPackComponent) shipNowPackComponent: ShipNowPackComponent;
  @ViewChild(RoutingBillingDetailComponent)
  RoutingBillingComponent: RoutingBillingDetailComponent;
  @ViewChild(DashboardHeaderComponent)
  dashboardHeaderComponent: DashboardHeaderComponent;
  @ViewChild(InternationalDetailsComponent) internationalDetailsComponent: InternationalDetailsComponent;
  @ViewChild(AdditionalInfoComponent) AdditionalInfoComponent: AdditionalInfoComponent;
  @ViewChild('ot') overlayPanel: OverlayPanel;

  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
  @ViewChild('fsdt') freightdt: any;

  selectedFreightDataShop: any;
  showWarning: boolean = false;
  warningMessage: string = '';
  selectedOrder: any;
  pickupDate: any;
  shipDate: any;
  selectedConnection: any;
  connections: Array<any> = [
    { id: 1, name: 'd365' },
    { id: 2, name: 'Salesforce' },
    { id: 3, name: 'snowflake' },
  ];
  selectedFilter: any;
  filters: Array<any> = [
    { id: 1, name: 'Fedex' },
    { id: 2, name: 'BlueDart' },
    { id: 3, name: 'Delihvery' },
  ];
  inputSearch: string = '';
  clearShip: any = {};
  shipment: any = {}; //super master data
  Original_LocationMasterData: any;
  carrierAccounts: any[] = [];
  Userid: string = '';
  Password: string = '';
  trackingStatusFlag: boolean = false;
  staticLTLClass = '50';

  refreshFlag = false;
  FreightShop_dialog: boolean = false;
  FreightShopResult: any = [];
  isFreightShopResultLoaded: boolean = false;
  selectedFreightProduct: any = {};
  userContext: any;
  carrierServices: any = [];
  selectAllTabs: boolean = false;
  isFooterEnabled: boolean = true;
  locationId: any;
  isShippedRecord: boolean = false;
  voidPopUpVisible: boolean = false;
  voidPayload: any = {};
  dataFromShipRequest: any = {};
  VoidShipmentPayload: {};
  returnLabel: any = {};
  shipFromToForRouteAndBill: any = {};
  additionalOptPopupData: any = {};
  additionalOptionsFormData: any;
  cartonizationValue: any;
  ShipmentSpecialServiceType:any=[];
  makefreightDatafromShipReq : any = [];
  rowDataService: any;
  checkStatus : any;
  selectedShippingRate: any;
  selectedTabIndex;
  ConfigKey = 'shipnow';
  saveShipmentBtnName = 'Save';
  shipNowBtnFlag: boolean = true;
  ApproveFreightConfirmFieldsData= { email:'', UpgradeReason:'Urgent Delivery Customer Request Lost Package Priority Upgrade Other', UpgradeDescription: '', name:''};
  ApproveFreightPopUpVisible: boolean = false;
  ApproveFreightConfirmInvalidEmail: boolean = false;
  shipmentPayload: any;

  mandatoryTabs = ['Ship From / To', 'Routing & Billing Details', 'Pack', 'Additional Info', 'International Details', 'Charges', 'Documents', 'Track']
  tabs = [
    {
      header: 'Ship From / To',
      label: 'Ship From / To',
      content: 'ship-to-from',
      visible: true,
      default: true,
    },
    {
      header: 'Routing & Billing Details',
      label: 'Routing & Billing Details',
      content: 'routing-billing-detail',
      visible: true,
      default: true,
    },
    {
      header: 'Additional Info',
      label: 'Additional Info',
      content: 'additional-info',
      visible: true,
      default: true,
    },
    { header: 'Pack', label: 'Pack', content: 'ship-now-pack', visible: true, default: true },
    {
      header: 'International Details',
      label: 'International Details',
      content: 'international-details',
      visible: true,
      default: true,
    },
    { header: 'DG', label: 'DG', content: 'dg', visible: true, default: false },
    { header: 'Charges', label: 'Charges', content: 'charges', visible: true, default: true },
    { header: 'Documents', label: 'Documents', content: 'documents', visible: true, default: true },
    { header: 'Track', label: 'Track', content: 'track', visible: true, default: false,class:'borderBottom'},
    { header: 'AutoPack', label: 'AutoPack', content: 'AutoPack', visible: false, default: false },
    { header: 'AutoScan', label: 'AutoScan', content: 'AutoScan', visible: false, default: false },
    { header: 'Cartonization', label: 'Cartonization', content: 'Cartonization', visible: false, default: false },
    { header: 'Return Label', label: 'ReturnLabel', content: 'ReturnLabel', visible: false, default: false },
  ];

  RateALlConfigKey = 'rateall';
  rateShopMandatoryTabs = ['Carrier', 'Service Name']
  rateShoptabs = [
    {
      header: 'Carrier',
      label: 'Carrier',
      content: 'rate-shop-carriers',
      visible: true,
      default: true,
    },
    {
      header: 'Service Name',
      label: 'Service Name',
      content: 'rate-shop-serviceName',
      visible: true,
      default: true,
    },
    {
      header: 'Published Rate $',
      label: 'Published Rate $',
      content: 'publishedFreight',
      visible: true,
      default: true,
    },
    {
      header: 'Discount Rate $',
      label: 'Discount Rate $',
      content: 'discountFreight',
      visible: true,
      default: true,
    },
    {
      header: 'Estimated Arrival',
      label: 'Estimated Arrival',
      content: 'expectedDeliveryDate',
      visible: true,
      default: true,
    },
    {
      header: 'Transit Days',
      label: 'Transit Days',
      content: 'transitDay',
      visible: true,
      default: true,
    }
  ]
  rateAllfinalColumns: any;
  onPopupClose: any;

  recieveRateAllColumns(rateAllData) {
    this.rateAllfinalColumns = structuredClone(rateAllData);
  }
  
  showSidebarOverlay: boolean;
  isFreightShopLastCarrierCall: boolean;
  defaultLocationDeatils: any;
  frieghtShopParams:any = {};
  matchedArray :any = [];
  unmatchedArray:any = [];
  shipLabelConfirmPopUpVisible: boolean = false;
  shipLabelInvalidEmail: boolean;
  shipLabelConfirmFieldsData: any = {};
  minPublishedFreight
  defaultTabName = "Pack";
  constructor(
    private cdr: ChangeDetectorRef,
    private xfservice: ERPSHIPService,
    private dataService: GetAllDataService,
    private shipNowService: ShipNowService,
    private messageService: MessageService,
    private storageService: StorageService,
    private sharedService: SharedService,
    private userdata: UserDataService,
    private rowDataFromShipRequest: ShipRequestToShipNowService,
    private columnConfigService: ColumnConfigService,
    private cookieService: CookieService,
    private orderService: OrderService,
    private zone: NgZone,
    private loaderService: LoadingService,
    private router: Router,
    private defaultLocationService: DefaultLocationService,
    private ngZone :NgZone,
    private freightService : ShippingChargesService,
    private UtilityServices : UtilityService,
    private zIndexService: ZIndexService,
    private printService : PrintserviceService


  ) { 
   
  }
  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    switch (event.key) {
      case 'F1':
       event.preventDefault();
       console.log('triggered f1')
       this.shipNowPackComponent.openPackInfoDialog('PackAll');
        break;
      case 'F2':
        console.log('triggered f2');
        this.saveShipment();
        break;
      case 'F3':
        console.log('triggered f3');
        this.onSubmit();
        break;
      default:
        break;
    }
  }

  ngOnInit() {
    // this.sharedService.selectedTabIndex$.subscribe((index) => {
    //   this.selectedTabIndex = index;
    //   console.log("index",this.selectedTabIndex)
    // });
    const navigation = this.router.getCurrentNavigation();

    // Try to get shipment from router state first
    if (navigation && navigation.extras.state && navigation.extras.state['shipment']) {
      this.shipment = navigation.extras.state['shipment'];
      console.log("Shipment received in ShipNow via state:", this.shipment);
    } else {
      // If not available in state, try sessionStorage
      const storedShipment = sessionStorage.getItem('shipment');
      if (storedShipment) {
        this.shipment = JSON.parse(storedShipment);
        console.log("Shipment received in ShipNow via sessionStorage:", this.shipment);
      }
    }
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    if (this.userContext !== undefined && this.userContext.body.user_id) {
      // this.saveProfile();
    }
    this.sharedService.trackingStatus$.subscribe((trackingStatus) => {
      if (trackingStatus === 'Shipped') {
        this.trackingStatusFlag = true;
        this.sharedService.updateTrackingStatus(null);
      } else {
        this.trackingStatusFlag = false;
      }
    });
    this.loadLocationMaster();
    this.selectedFilter = this.filters[0];

    this.shipment = {
      HeaderInfo: {
        FeederSystem: '',
        DocumentNumber: '',
        DocumentType: '',
        ShipDate: '',
        CreatedDate: '',
        ShipmentType: '',
        Location: '',
        ERP: '',
        TotalWeight: '',
      },
      Shipper: {
        COMPANY: '',
        CONTACT: '',
        ADDRESS_LINE1: '',
        address_line2: '',
        address_line3: '',
        city: '',
        state: '',
        zipcode: '',
        country: '',
        phone: '',
        email: '',
      },
      ShipTo: {
        COMPANY: '',
        CONTACT: '',
        ADDRESS_LINE1: '',
        address_line2: '',
        address_line3: '',
        city: '',
        state: '',
        zipcode: '',
        country: '',
        phone: '',
        email: '',
        TAXID: '',
      },
      ShipFrom: {
        COMPANY: '',
        CONTACT: '',
        ADDRESS_LINE1: '',
        address_line2: '',
        address_line3: '',
        city: '',
        state: '',
        zipcode: '',
        country: '',
        phone: '',
        email: '',
      },
      SoldTo: {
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
      },
      CarrierDetails: {
        Carrier: '',
        ServiceName: '',
        PaymentType: '',
        ShippingAccount: '',
        BillingAccount: '',
        BillingCountry: '',
        BillingZipCode: '',
        Reference1: '',
        Reference2: '',
        Reference3: '',
        Reference4: '',
        Note: '',
        UserId: '',
        Password: '',
        AccessKey: '',
      },
      Items: [],
      Packages: [
        {
          ItemsInfo: [
            {
              ItemNo: '',
              ProductNo: '',
              Description: '',
              IsDG: null,
              UnitCost: '',
              UnitWeight: '',
              Dimension: '',
              HTSCode: '',
              ECCN: '',
              UN: '',
              Class: '',
              NMFC: '',
              Category: '',
              IsSerial: null,
              IsBatch: null,
              IsStackable: null,
              IsActive: true,
              LocationId: '',
              id: null,
              Sno: null,
              Quantity: '',
              Partial: '',
              Balance: '',
            },
          ],
          SpecialServices: {},
          Weightunits: '',
          DimensionUnits: '',
          Sno: null,
          HU: null,
          Weight: '',
          Dimension: '',
          PackageSpecialServiceTyeps: [],
        },
      ],
      ShipmentLevelServices: {},
      InternationalDetails: {
        ItemInfo: [
          {
            ItemNo: '',
            ProductNo: '',
            Description: '',
            IsDG: null,
            UnitCost: '',
            UnitWeight: '',
            Dimension: '',
            HTSCode: '',
            ECCN: '',
            UN: '',
            Class: '',
            NMFC: '',
            Category: '',
            IsSerial: null,
            IsBatch: null,
            IsStackable: null,
            IsActive: null,
            LocationId: '',
            id: null,
            Sno: null,
            Quantity: '',
            Partial: '',
            Balance: '',
          },
        ],
      },
      id: null,
      ShipmentSpecialServiceTypes: [],
      ShipmentLevelSpecialServices: {}
    };
    // this.triggerRefresh()
    let dataFromShipRequest = this.rowDataFromShipRequest.getShipFromData() || {},
      dataFromShipRequestCarrierDetails =
        dataFromShipRequest?.CarrierDetails ?? {};
    this.dataFromShipRequest = dataFromShipRequest;
    this.isFooterEnabled =
      dataFromShipRequest?.isFooterEnabled ?? this.isFooterEnabled;
    dataFromShipRequest.isFooterEnabled = true;
    this.rowDataFromShipRequest.setShipFromData(null);
    if (this.dataFromShipRequest?.HeaderInfo){
      this.checkStatus = this.dataFromShipRequest.HeaderInfo.Status;
    }else{
      this.makefreightDatafromShipReq = this.shipToFromComponent?.getFormValues();
      this.checkStatus = this.makefreightDatafromShipReq?.HeaderInfo?.Status;
    }
    let fromURL = this.rowDataFromShipRequest.getFromURLData();
    this.isShippedRecord = !(
      dataFromShipRequest?.isOpenStatus ?? dataFromShipRequest?.isFooterEnabled
    );
    this.isFooterEnabled = !this.isShippedRecord;
    this.ShipmentSpecialServiceType = dataFromShipRequest?.ShipmentSpecialServiceTypes || [];
    this.voidPayload = this.isShippedRecord
      ? this.constructVoidPayload(
        dataFromShipRequestCarrierDetails,
        dataFromShipRequest
      )
      : {};
    this.carrierOnChange();
  }

  ngAfterViewInit(): void {
    this.migrateTab(this.defaultTabName);

  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['shipment'] && this.shipment) {
      console.log(this.shipment);
    }
  }


  drop(event: CdkDragDrop<string[]>) {
    const prevIndex = event.previousIndex;
    const newIndex = event.currentIndex;

    // Move the item in the array
    moveItemInArray(this.tabs, prevIndex, newIndex);

    // Update the selected tab index
    this.selectedTabIndex = newIndex;
  }

  // Method to handle the data received from the child component
  receiveData(data: any) {
    this.selectedOrder = data;
    if(this.selectedOrder?.shipment_id && this.selectedOrder?.shipment_id != ''){
      this.saveShipmentBtnName = 'Update';
    }
    try {
      let carrierDetails = data?.CarrierDetails || {},
        packages = data?.Packages,
        status = data?.HeaderInfo?.Status || data.TrackingStatus;
      packages = packages?.length && packages[0];
      this.isShippedRecord = (status == "Shipped");
      this.isFooterEnabled = !this.isShippedRecord;
      this.checkStatus = data?.HeaderInfo?.Status;
      this.voidPayload = this.constructVoidPayload(carrierDetails, packages);
      this.VoidShipmentPayload = { "DocumentNumber": data?.HeaderInfo?.DocumentNumber, "Status": "Cancelled", "ShipmentId": data?.id }
      if(data?.CarrierDetails?.CarrierType?.toLowerCase() == 'other'){
        if(data?.ShipmentLevelSpecialServices?.FreightApprovalStatus != 'Approved' && data?.ShipmentLevelSpecialServices?.ApproveFreight == 'Yes'){
          this.shipNowBtnFlag = false;
        }
      }
    } catch (err) {
      console.log(err);
    }
  }

  onTabChange(value) {
    this.selectedTabIndex = value;
  }

  validateForm(formValues: any,type): boolean {
    if (!formValues?.ShipTo?.COUNTRY) {
      this.warningPopup.showWarning('Please Enter Ship To Country');
      return false;
    }
    if (!formValues?.ShipTo?.ADDRESS_LINE1) {
      this.warningPopup.showWarning('Please Enter Address Line 1');
      return false;
    }
    if (!formValues?.ShipTo?.CITY) {
      this.warningPopup.showWarning('Please Enter Ship To City');
      return false;
    }
    if (!formValues?.ShipTo?.ZIPCODE) {
      this.warningPopup.showWarning('Please Enter Ship To ZipCode');
      return false;
    }
    if (!formValues?.ShipTo?.STATE) {
      this.warningPopup.showWarning('Please Enter Ship To State');
      return false;
    }
    if (!formValues?.ShipTo?.COMPANY) {
      this.warningPopup.showWarning('Please Enter Ship To Company Name');
      return false;
    }
    if (!formValues?.ShipTo?.CONTACT) {
      this.warningPopup.showWarning('Please Enter Ship To Contact Name');
      return false;
    }
    if (!formValues?.ShipTo?.ADDRESS_LINE2) {
      this.warningPopup.showWarning('Please Enter Ship To Address Line 2');
      return false;
    }
    if (!formValues?.ShipTo?.EMAIL) {
      this.warningPopup.showWarning('Please Enter Ship To Email');
      return false;
    }
    if (!formValues?.ShipTo?.PHONE) {
      this.warningPopup.showWarning('Please Enter Ship To Phone No');
      return false;
    }
    if (!formValues?.CarrierDetails?.Carrier && type!='GetShippingRate' && type!='saveShipment') {
      this.warningPopup.showWarning('Please select Ship Method');
      return false;
    }
    if (!formValues?.CarrierDetails?.ServiceName?.trim() && type!='GetShippingRate' && type!='saveShipment') {
      this.warningPopup.showWarning('Please select Service Name');
      return false;
    }
    if (!formValues?.CarrierDetails?.PaymentType && type!='GetShippingRate' && type!='saveShipment') {
      this.warningPopup.showWarning('Please select Payment Type');
      return false;
    }
    if (!formValues?.HeaderInfo?.DocumentNumber && type!='GetShippingRate') {
      this.warningPopup.showWarning('Enter Delivery/Shipment #');
      return false;
    }
    if (!formValues?.Packages && type=='GetShippingRate') {
      this.warningPopup.showWarning('Please create a package in the packs tab.');
      return false;
    }
    if (formValues?.CarrierDetails?.CarrierType?.toLowerCase() == 'other' && type=='GetShippingRate') {
      if(!formValues?.CarrierDetails?.Freight){
        this.warningPopup.showWarning('Please Enter the Freight.');
        return false;
      }
    }
    if (formValues?.IsDutiable && type!='GetShippingRate' && type!='saveShipment') {
      if (!this.validateInternationalForm(formValues)){
        return false;
      };
    }
    if (type=='saveShipment' && formValues?.Packages.length == 0){
      if(!this.validateProducts(formValues?.Items ?? [])){
        return false;
      }
    }
    return true;
  }


  shipLableOrderConfirm() {
    console.log(this.shipLabelConfirmFieldsData, this.Original_LocationMasterData);

    let { email } = this.shipLabelConfirmFieldsData,
      { xLocationId } = this.Original_LocationMasterData,
      emailValid = email.match(
        /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
    let payload = {
      "locationid": xLocationId,
      "toemail": [
        {
          "email": email
        }
      ],
      "emailtype": "rateschange",
      "name": this.shipment.ShipTo.CONTACT,
      "documentnumber": ""
    };
    if (emailValid) {
      this.shipLabelInvalidEmail = false;
      this.shipLabelConfirmPopUpVisible = false;
      this.shipLabelConfirmFieldsData = {};
      this.shipNowService.sendMail(payload).subscribe(
        {

          next: (response) => {
            if (response.status === 'Error') {
              const errorMessage = response.Errors
                ? response.Errors.join(', ')
                : 'Unknown error occurred.';
              this.warningPopup.showWarning(errorMessage);
              return;
            }
          },
          error: (err) => {
            console.error('Error in sendmail API call:', err);
            this.warningPopup.showWarning(`Error processing sendmail request. Please try again.`);
          },
        });
    } else {
      this.shipLabelInvalidEmail = true;
    }
    this.onPopupClose(); 

  }

  
  shipLabelconfirmCancel() {
    this.shipLabelConfirmFieldsData = {};
    this.shipLabelConfirmPopUpVisible = false;
    this.shipLabelInvalidEmail = false;
    this.onPopupClose(); 
  }


  onSubmit() {

    const dashboardData = this.dashboardHeaderComponent.getFormValues();
    const shipToFromData = this.shipToFromComponent.getFormValues();
    const routingAndBillingData = this.RoutingBillingComponent.getFormValues();
    const packNowData = this.shipNowPackComponent.getFormValues();
    const internationalData = this.internationalDetailsComponent.getFormValues();
    const additionalInfoData = this.AdditionalInfoComponent.getFormValues();
    const IsDutiable = this.internationalDetailsComponent.isInternationalFlag;

    var res = {
      HeaderInfo: dashboardData,
      ShipTo: shipToFromData?.ShipTo,
      ShipFrom: shipToFromData?.ShipFrom,
      CarrierDetails: routingAndBillingData?.CarrierDetails,
      Items: packNowData?.Items,
      Packages: packNowData,
      InternationalDetails:internationalData,
      AdditionalInfoData: additionalInfoData,
      IsDutiable: IsDutiable,
      freightQuoteData : shipToFromData.freightQuoteData,
      SpecialServices : shipToFromData.SpecialServices
    };
    console.log(res.CarrierDetails);
    const isValid = this.validateForm(res,'');
    if(!isValid){
      return
    }

    if(res && res.CarrierDetails?.Carrier?.CarrierName === "Other") {
      this.ngZone.run(() => {
        this.zIndexService.setZIndex(true);
        this.shipLabelConfirmPopUpVisible = false; // Set it false first
        setTimeout(() => {
          this.shipLabelConfirmPopUpVisible = true; // Then set it true
        });
      });
      this.shipLabelInvalidEmail = false;

      this.shipLabelConfirmFieldsData.email = 'info@eshipjet.ai';
      this.shipLabelConfirmFieldsData.message =
        'Carrier or service Name changes will be communicated to the cost center manager. Our policy is to adhere to the company-approved default carrier and service name, unless there is an urgent need for an exception.';
      this.showWarning = true;
      
      this.onPopupClose = () => {
         // Validate form values

        if (isValid) {
          // If form values are valid, proceed with the API call
          this.makeAPICall();
        } else {
          // If form values are not valid, set showWarning to false
          this.showWarning = false;
        }
      }
    } else if (res) {
      this.showWarning = true;
      // Validate form values

      if (isValid) {
        // If form values are valid, proceed with the API call
        this.makeAPICall();
      } else {
        // If form values are not valid, set showWarning to false
        this.showWarning = false;
      }
    }
  }


  // collect ALl Data from Tabs

  checkisConsolidation : boolean = false;

  makeAPICall() {
    if (this.trackingStatusFlag) {
      this.warningPopup.showWarning('Shipment is already proccessed for this order!!!');
      return;
    }
    
    let shipFromAddr = {
      CITY: 'Harrison',
      STATE: 'AR',
      ZIPCODE: '72601',
    };
    let payload = this.makePayload();
    // If both aut    console.log(this.autoPackEnabled);
    if (this.validateData(payload)) {
      // If autoScan is enabled, call autoScan()
      // Make the first API call based on Carrier
      let actionName = payload.CarrierDetails?.Carrier?.replace(/\s+/g, '');
      payload.HeaderInfo.ShipDate = this.updateShipDate(payload); // Assign the formatted date
      if (payload.CarrierDetails?.Carrier === 'FedEx Freight') {
        payload.ShipFrom = { ...payload.ShipFrom, ...shipFromAddr };
        actionName = 'FedExFreight';
        const filteredCarrier = this.carrierAccounts.find(item=>item.CarrierName=='FedEx');
        payload.CarrierDetails.UserId = filteredCarrier?.UserId;
        payload.CarrierDetails.Password = filteredCarrier?.Password;
        payload.CarrierDetails.BillingAccount = payload?.CarrierDetails?.ShippingAccount;
        payload.CarrierDetails.ShippingAccount = filteredCarrier?.Account;
        
      }
      else if (payload.CarrierDetails?.CarrierType?.toLowerCase() === 'generic') {
        payload.ShipFrom = { ...payload.ShipFrom, ...shipFromAddr };
        actionName = 'generic';
      }

       // Handle DHL specific cases
 if (payload.CarrierDetails.Carrier === "DHL") {

  // Parse and validate ShipDate
  const shipDate = new Date(payload.HeaderInfo.ShipDate); // Use existing ShipDate
  const currentDate = new Date();
  shipDate.setHours(shipDate.getHours() + 2);

  // Check if ShipDate is in the past
  if (shipDate < currentDate) {
      console.error("Error: ShipDate is in the past.");
      this.ngZone.run(() => {
          this.warningPopup.showWarning("Please provide a future ShipDate.");
      });
      return;
  }

  // Check if ShipDate is more than 10 days in the future
  const tenDaysFromNow = new Date();
  tenDaysFromNow.setDate(currentDate.getDate() + 10);
  if (shipDate > tenDaysFromNow) {
      console.error("Error: ShipDate is more than 10 days in the future.");
      this.ngZone.run(() => {
          this.warningPopup.showWarning("ShipDate must not be more than 10 days in the future.");
      });
      return;
  }

  // Format the ShipDate for DHL
  // Use toISOString() for UTC format or toLocaleString() for local time
  const formattedShipDate = shipDate.toISOString(); // Formats to 'YYYY-MM-DDTHH:MM:SSZ'
  payload.HeaderInfo.ShipDate = formattedShipDate; // Assign the formatted date

  // Check for any DHL-specific fields that are required
  if (!payload.Packages[0].Dimension) {
      console.error("Error: Missing dimensions for DHL shipment.");
      this.ngZone.run(() => {
          this.warningPopup.showWarning("Please provide dimensions for DHL shipment.");
      });
      return;
  }
}

if(payload.HeaderInfo.DocumentType === "Freight Quote Order")
{
  const shipToFromData = this.shipToFromComponent.getFormValues();
  payload.freightQuoteData = shipToFromData.freightQuoteData,
  payload.SpecialServices = shipToFromData.SpecialServices
}


      this.shipNowService.sendCarrierRequest(payload, actionName).subscribe({
        next: (response) => {
          // Check if the status is 'Error'
          if (response.status === 'Error') {
            const errorMessage = response.Errors
              ? response.Errors.join(', ')
              : 'Unknown error occurred.';
            this.warningPopup.showWarning(errorMessage);
            return; // Exit the function without making the second API call
          }

          if (response?.Notes){
            response.Notes.unshift(this.updateShipmentNotes('Shipped successfully'))
          }
          // If no error, proceed to update the status and make the second API call
          this.prepareAndSendShipRequest(response);
          this.triggerRefresh();
        },
        error: (err) => {
          console.error('Error in FedEx API call:', err);
          this.warningPopup.showWarning(`Error processing ${actionName} request. Please try again.`);
        },
      });
    }
  }

  loading$ = new BehaviorSubject<boolean>(false);
  loading: boolean = false;




  // Helper function to prepare response and send the second API request
  prepareAndSendShipRequest(response: any, givenStatus = '') {
    if(this.checkisConsolidation)
    {
      this.updateConsolidationDataShippped(response);
    }
    if (response.HeaderInfo) {
      response.HeaderInfo.Status = givenStatus || 'Shipped';
      response.HeaderInfo.CreatedUser = this.userContext.body.user_id;
    } else {
      response.HeaderInfo = {
        Status: givenStatus || 'Shipped',
        CreatedUser: this.userContext.body.user_id,
      };
    }
    if (givenStatus != ''){
      if(!this.selectedOrder?.Notes){
        response.Notes = [this.updateShipmentNotes('Shipment saved successfully')];
      }
      else{
        this.selectedOrder.Notes.unshift(this.updateShipmentNotes('Shipment saved successfully'));
        response.Notes = this.selectedOrder.Notes;
      }
    }
    if (response.HeaderInfo.DocumentType === 'Freight Quote Order') 
    {
      console.log(response);
      // Step 1: Filter the relevant data
      let mapPricing = response.freightQuoteData.filter(
        (x) =>
          x.selected &&
          x.feedback &&
          x.feedback.totalFreight &&
          x.feedback.totalFreightCost &&
          x.feedback.totalPublishedFreight
      );
      console.log("Filtered mapPricing:", mapPricing);

      // Step 2: Update `shippingCharges`
      const updatedShippingCharges = mapPricing.flatMap((quote) => {
        const totalFreight = quote.feedback?.totalPublishedFreight || "0"; // Total freight charge
        const discountedFreight = quote.feedback?.totalFreight || "0"; // Discounted freight charge

        return [
          {
            amount: totalFreight,
            type: "Total Charges",
            currency: "USD", // Assuming USD, update as necessary
            description: `Total Freight Charge - ${quote.CarrierName}`,
          },
          {
            amount: discountedFreight,
            type: "Discounted Charges",
            currency: "USD",
            description: `Discounted Freight Charge - ${quote.CarrierName}`,
          },
        ];
      });

      // Assign updated shipping charges
      response.shippingCharges = updatedShippingCharges;

      // Step 3: Update `shippingDocuments`
      if (!response.shippingDocuments) {
        response.shippingDocuments = []; // Initialize if undefined
      }

      const additionalDocuments = mapPricing
        .filter((quote) => quote.shipperApprovedPdfUrl) // Filter quotes with `shipperApprovedPdfUrl`
        .map((quote) => ({
          docProvider: "EshipJet",
          contentType: "Shipper Approved Form",
          copiesToPrint: 1,
          docName: quote.shipperApprovedPdfUrl, // Use the shipperApprovedPdfUrl value
          encodedLabel: "",
          docType: "PDF",
        }));

        const additionalDocuments2 = mapPricing
        .filter((quote) => quote.customerApprovedPdfUrl) // Filter quotes with `shipperApprovedPdfUrl`
        .map((quote) => ({
          docProvider: "EshipJet",
          contentType: "Customer Approved Form",
          copiesToPrint: 1,
          docName: quote.customerApprovedPdfUrl, // Use the shipperApprovedPdfUrl value
          encodedLabel: "",
          docType: "PDF",
        }));

      // Append the additional documents to shippingDocuments
      response.shippingDocuments = [...response.shippingDocuments, ...additionalDocuments,...additionalDocuments2];

      // Log final results for debugging
      console.log("Updated Shipping Charges:", response.shippingCharges);
      console.log("Updated Shipping Documents:", response.shippingDocuments);
      let baseurl = "https://eshipjetsatge.blob.core.windows.net/shipping-labels/";

      let labelUrls = response.shippingDocuments
          .filter(item => item.contentType === "Label")
          .map(item => {
              // Check if docName is a full URL
              if (item.docName.startsWith("http://") || item.docName.startsWith("https://")) {
                  return item.docName; // Return full URL as is
              } else {
                  return baseurl + item.docName; // Append base URL to partial path
              }
          });
      let getLabelURL = labelUrls[0];
      let printer = this.loadPrinterFromLocalStorage();
                  let payload = {
                    "printerName": printer,    // The name of the printer (as listed by the system)
                    "fileUrl": getLabelURL, // The URL of the file to be printed    // Print type (e.g., "Normal", "Label", etc.)
                  }            
                  this.sendPrintRequest(payload);
                }
      console.log(response);
        // Step 3: Update the `shippingCharges` field  
      
    this.shipNowService.sendShipRequestCarrier(response).subscribe({
      next: (shipRequestResponse: any) => {
        this.zone.run(() => {
          console.log(shipRequestResponse);
          console.log("Here");
          const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
          alertSound.play().catch(error => {
            console.error("Error playing sound:", error);
          });
          this.triggerRefresh();
          this.loading$.next(false);
          this.loaderService.hide(); // End loading inside NgZone to trigger change detection
          this.loaderService.updateLoaderText('Please wait....');
          // Optionally show a success message or handle the response
          // this.warningPopup.showWarning('Shipment processed successfully!');
          let baseurl = "https://eshipjetsatge.blob.core.windows.net/shipping-labels/";

          let labelUrls = response.shippingDocuments
    .filter(item => item.contentType === "Label")
    .map(item => {
        // Check if docName is a full URL
        if (item.docName.startsWith("http://") || item.docName.startsWith("https://")) {
            return item.docName; // Return full URL as is
        } else {
            return baseurl + item.docName; // Append base URL to partial path
        }
    });

console.log(labelUrls);
let getLabelURL = labelUrls[0];
let printer = this.loadPrinterFromLocalStorage();
            let payload = {
              "printerName": printer,    // The name of the printer (as listed by the system)
              "fileUrl": getLabelURL, // The URL of the file to be printed    // Print type (e.g., "Normal", "Label", etc.)
            }            
            this.sendPrintRequest(payload);

        });
        // this.warningPopup.showWarning('Shipment processed successfully!');
        // window.location.reload(); // Refresh the component or reload the page
        if (response?.HeaderInfo?.ERP.startsWith('SAP') || response?.HeaderInfo?.ERP.startsWith('Acumatica')) {
          this.orderService.updateAcumaticaData(response.HeaderInfo.DocumentNumber, shipRequestResponse?.shipment_id).subscribe(
            (data) => { });
        }
        this.triggerRefresh()
      },
      error: (err) => {
        this.zone.run(() => {
          console.error('Error in Ship Request API call:', err);
          this.loading$.next(false); // End loading inside NgZone
          this.loaderService.updateLoaderText('Please wait....');
          this.warningPopup.showWarning('Error processing ship request. Please try again.');
        });
        // console.error('Error in Ship Request API call:', err);
        // this.warningPopup.showWarning('Error processing ship request. Please try again.');
      },
    });
  }
  products: any = [];
  idforHU: any;
  shipmentData;
  DefaultPrinter : any;
  loadPrinterFromLocalStorage(): void {
    this.DefaultPrinter = localStorage.getItem('defaultPrinter') || "";
    console.log("this.DefaultPrinter",this.DefaultPrinter);
    return  this.DefaultPrinter;
    // if (savedPrinterId) {
    //   // Find the printer that matches the saved deviceId
    //   this.DefaultPrinter = this.printers.find(printer => printer.deviceId === savedPrinterId) || null;
    // }
  }
  packAllItems(shipmentData): void {
    if(shipmentData){
      this.products = shipmentData?.Items;
    let  totalWeight = 0;
    this.products.forEach(product=>{
      const quantity = parseInt(product.partialQuantity);
      const unitWeight = parseFloat(product.unitWeight);
      if(quantity > 0 && unitWeight > 0){
        totalWeight += quantity *  unitWeight;
      }
      })
    // Get dimension units from the first valid product, or default if not present
    const dimensionUnits =
      this.products.length > 0 ? this.products[0].UnitWeight : '';

    // Prepare the payload
    const payload = {
      ItemsInfo: this.products.map((product) => ({
        ...product,
        partialQuantity: product.Quantity,
        totalQuantity: product.Quantity,
        balanceQuantity: 0,
      })),
      SpecialServices: {},
      Weightunits: totalWeight.toFixed(2), // Set the total weight, rounded to 2 decimal places
      DimensionUnits: dimensionUnits, // Use dimension units from the first product
      id: this.idforHU,
      IsInternal: true,
    };

    this.shipNowService.packAllItems(payload).subscribe(
      (response) => {
        let res = response;
        if (res && res.ItemsInfo) {
          // Mapping ItemsInfo from response to package structure
          // const newPackages = res.ItemsInfo.map(item => ({
          //   ItemsInfo: [{
          //     ItemNo: '',  // Update with your logic
          //     ProductNo: item.ProductNo,
          //     product:item.ProductNo,
          //     partialQuantity :item.partialQuantity,
          //     totalQuantity : item.totalQuantity,
          //     Description: item.Description || '',  // Map Description if available
          //     IsDG: false,
          //     UnitCost: '',  // Map UnitCost if needed
          //     UnitWeight: item.UnitWeight,
          //     Dimension: item.Dimension || '',  // Map Dimension if available
          //     HTSCode: '',
          //     ECCN: '',
          //     UN: '',
          //     Class: '',
          //     NMFC: '',
          //     Category: '',
          //     IsSerial: null,
          //     IsBatch: null,
          //     IsStackable: null,
          //     IsActive: true,
          //     LocationId: '',
          //     id: 1,
          //     Sno: 1,
          //     Quantity: item.totalQuantity,
          //     Partial: item.partialQuantity,
          //     Balance: 0
          //   }],
          //   SpecialServices: {},
          //   Weightunits: item.UnitWeight,
          //   DimensionUnits: res.DimensionUnits,
          //   Sno: 1,
          //   HU: res.HU,  // Example HU, map as needed
          //   Weight: totalWeight.toString(),
          //   Dimension: item.Dimension || '',  // Add dimension from response if available
          //   PackageSpecialServiceTyeps: []
          // }));
          const aggregatedItems = res.ItemsInfo.map((item, index) => ({
            ItemNo: '', // Update with your logic
            ProductNo: item.ProductNo,
            product: item.ProductNo,
            partialQuantity: item.partialQuantity,
            totalQuantity: item.totalQuantity,
            Description: item.Description || '', // Map Description if available
            IsDG: false,
            UnitCost: '', // Map UnitCost if needed
            UnitWeight: item.UnitWeight,
            Dimension: item.Dimension || '', // Map Dimension if available
            HTSCode: '',
            ECCN: '',
            UN: '',
            Class: '',
            NMFC: '',
            Category: '',
            IsSerial: null,
            IsBatch: null,
            IsStackable: null,
            IsActive: true,
            LocationId: '',
            id: index + 1,
            Sno: index + 1,
            Quantity: item.totalQuantity,
            Partial: item.partialQuantity,
            Balance: 0,
          }));

          const newPackages: any = {
            ItemsInfo: aggregatedItems, // Single array of items
            SpecialServices: {}, // Use the original SpecialServices or add your logic
            Weightunits: res.Weightunits, // Use total weight if needed
            DimensionUnits: res.DimensionUnits, // Use original DimensionUnits
            Sno: 1, // Example Sno, update as needed
            HU: res.HU, // Use original HU value
            Weight: aggregatedItems
              .reduce((total, item) => total + item.UnitWeight, 0)
              .toString(), // Calculate total weight
            Dimension: aggregatedItems
              .map((item) => item.Dimension)
              .join(' | '), // Combine dimensions if needed
            PackageSpecialServiceTypes: [], // Use original or customize
          };
          // Append the new packages to the existing Packages
          // shipmentData.Packages = [...shipmentData.Packages, ...newPackages];
          shipmentData.Packages.push(newPackages);
          // Ensure Items (products) stay the same unless specifically updated
          delete shipmentData.Items;
          this.shipmentData = shipmentData;
          
          if (!this.shipmentData?.Notes){
            this.shipmentData.Notes = [this.updateShipmentNotes("Items are packed successfully")]
          }
          else{
            this.shipmentData.Notes.unshift(this.updateShipmentNotes("Items are packed successfully"))
          }
          this.sharedService.setShipmentData(shipmentData);
          console.log(this,this.shipment);
          if (this.autoScanEnabled) {
            payload;
            this.autoScanItems(this.shipmentData);
            this.sharedService.setAutoscan(this.autoScanEnabled);
          }
        }
        return;
        // Show success toast
        //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
      },
      (error) => {
        // Show error toast
      }
    );
    }
  }


  updateConsolidationDataShippped(payload)
  {
    payload.HeaderInfo.Status = "Shipped";
    const consolidatedPayload = {
      Consolidated: payload, // Assuming `payload` contains the entire object
      ConsolidationID: payload.HeaderInfo.ConsolidationId, 
      id : payload.HeaderInfo.ConsolidationId,
      Status : "Shipped"// Use a unique identifier for the update
    };
    
    this.shipNowService
    .consolidationUpdate(consolidatedPayload)
    .subscribe((data) => {
    console.log(data);

    });
  }

  autoScanItems(payload) {
    if (this.validateData(payload)) {
      // If autoScan is enabled, call autoScan()
      // Make the first API call based on Carrier
      let carrierName = payload.CarrierDetails?.Carrier?.CarrierName;
      if (payload.CarrierDetails?.Carrier?.CarrierName === 'FedEx Freight') {
        carrierName = 'FedExFreight';
      }
      this.shipNowService.sendCarrierRequest(payload, carrierName).subscribe({
        next: (response) => {
          // Check if the status is 'Error'
          if (response.status === 'Error') {
            const errorMessage = response.Errors
              ? response.Errors.join(', ')
              : 'Unknown error occurred.';
            this.warningPopup.showWarning(errorMessage);
            return; // Exit the function without making the second API call
          }

          // If no error, proceed to update the status and make the second API call
          this.prepareAndSendShipRequest(response);
        },
        error: (err) => {
          console.error('Error in FedEx API call:', err);
          this.warningPopup.showWarning(`Error processing ${carrierName} request. Please try again.`);
        },
      });
    }
  }

  validateData(data: any, checkServiceName = false): boolean {
    const errorMessages: string[] = [];

    // Validate ServiceName
    if (
      (Array.isArray(data?.CarrierDetails) && data?.CarrierDetails?.length == 0) ||
      (!Array.isArray(data?.CarrierDetails) && !(data?.CarrierDetails?.ServiceName || checkServiceName))
    ) {
      errorMessages.push(
        'Please select a service name from routing and billing details.'
      );
      this.displayErrorsSequentially(errorMessages);
      return false;
    }

    // Check if Packages is empty
    if (!data.Packages || data.Packages.length === 0) {
      errorMessages.push('Please create a package in the packs tab.');
      this.displayErrorsSequentially(errorMessages);
      return false;
    }

    // Validate each package
    for (let i = 0; i < data.Packages.length; i++) {
      const pkg = data.Packages[i];

      // Validate Weight
      if (
        !pkg?.Weight ||
        isNaN(Number(pkg.Weight)) ||
        Number(pkg.Weight) <= 0
      ) {
        errorMessages.push(`Please enter a valid weight for package ${i + 1}.`);
        this.displayErrorsSequentially(errorMessages);
        return false;
      }
    }

    // If all validations pass
    return true;
  }

  triggerRefresh() {
    this.refreshFlag = !this.refreshFlag; // Toggle to trigger change detection
    this.isFooterEnabled = true;
    this.isShippedRecord = false;
    this.checkStatus='';
    this.migrateTab(this.defaultTabName);
    this.saveShipmentBtnName = 'Save';
  }
  displayErrorsSequentially(messages: string[]): void {
    if (messages.length === 0) return;

    let index = 0;

    const showNextMessage = () => {
      if (index >= messages.length) return;

      this.warningPopup.showWarning(messages[index]);
      index++;
      setTimeout(showNextMessage, 3000); // Adjust timeout as needed
    };

    showNextMessage();
  }

  applyFilterGlobal_FreightShop($event: any, stringVal: any): void {
    this.freightdt.filterGlobal(
      ($event.target as HTMLInputElement).value,
      stringVal
    );
  }

  assigneServiceFromFreightshop(data: any) {
    console.log(data);
    this.selectedFreightProduct = data;
    if (this.shipment.HeaderInfo.ShipmentType === "Business") {
      if (this.minPublishedFreight != data.publishedFreight) {
        // this.shipLabelConfirmPopUpVisible = true;
        // this.shipLabelInvalidEmail = false;
        console.log(this.shipment);
      
       
      }
    }
    else {
      this.selectedFreightDataShop = data;
    }
  }
  showSettingsMenu = false;
  openSummaryPopup()
  {
    this.FreightShop_dialog = false;
    this.showSidebarOverlay = false;
  }

  bindCarrierfromFreightShop() {
    this.loaderService.updateLoaderText('Please wait....');

    // Update carrier and service details
    this.selectedShippingRate = this.selectedFreightProduct;
 
    // Close the dialog and reset the FreightShopResult
    this.FreightShop_dialog = false;
    this.showSidebarOverlay = false;
    this.FreightShopResult = [];
    this.isFreightShopResultLoaded = false;
}



  toggleSettingsMenu() {
    this.showSettingsMenu = !this.showSettingsMenu;
  }
  showSettingsDialog = false;

  // Close the settings dialog
  closeSettingsDialog() {
    this.showSettingsDialog = false;
  }

  

  // Toggle all tabs' visibility based on "Select All" checkbox
  toggleSelectAllTabs() {
    this.tabs.forEach((tab) => {
      if (!tab.default) {
        tab.visible = this.selectAllTabs;
      }
    });

    this.checkSelectAllState(); // Re-check "Select All" checkbox state if needed
  }
  // Temporary state for tab visibility
  tempTabs: any[] = [];

  // Update the checkbox state without modifying the actual tabs
  onTabVisibilityChange(checked: boolean, index: number): void {
    const tab = this.tempTabs[index]; // Work with tempTabs instead of tabs
    tab.visible = checked; // Set visibility based on the checkbox state
    this.checkSelectAllState(); // Update the "Select All" checkbox state if needed
  }

  // Apply filter to update the actual tabs array
  applyFilter() {
    const allUnchecked = this.tempTabs.every((tab) => !tab.visible);

    if (allUnchecked) {
      this.resetToDefaultFilters(); // If all are unchecked, reset to defaults
    } else {
      this.tabs = JSON.parse(JSON.stringify(this.tempTabs)); // Apply changes to the actual tabs
      console.log(this.tabs);
      this.postDefaultColumnConfiguration(); // Any further logic you want to implement
    }

    this.showSettingsDialog = false; // Close the settings dialog
  }

  // Method to reset all checkboxes to their default state
  resetToDefaultFilters() {
    this.tempTabs.forEach((tab) => {
      tab.visible = tab.default; // Reset visibility to default state
    });
    this.tabs = this.tempTabs;
  }

  // Handle "Cancel" button click
  removeFilter() {
    this.tempTabs = JSON.parse(JSON.stringify(this.tabs)); // Reset tempTabs to the current tabs state
    this.showSettingsDialog = false; // Close the settings dialog
  }

  // Re-check the "Select All" checkbox state based on individual checkboxes
  checkSelectAllState() {
    this.selectAllTabs = this.tempTabs.every((tab) => tab.visible);
  }
  saveProfile() {
    const payload = this.userContext.body.user_id;

    this.shipNowService.saveProfile(payload).subscribe(
      (response) => {
        let data = response?.[0]?.details;
        this.checkForShipNowConfiguration(data.columnconfig);
      },
      (error) => {
        this.warningPopup.showWarning('Failed to pack items. Please try again.');
      }
    );
  }

  autoPackEnabled: boolean = false;
  autoScanEnabled: boolean = false;
  checkForShipNowConfiguration(data) {
    // Check if 'shipnow' key exists in the data
    // const shipNowExists = data.some((item) => item.hasOwnProperty('shipnow'));

    // if (!shipNowExists) {
    //   // If 'shipnow' does not exist, call the API to post default column configuration
    //   this.postDefaultColumnConfiguration();
    // } else {
    //   // Find the object containing 'shipnow' and map it directly to 'this.tabs'
    //   const shipNowConfig = data.find((item) => item.hasOwnProperty('shipnow'));
    if (data) {
      this.tabs.forEach(item=>{
        const check =data.find(dt=>dt?.header==item?.header)
        if (check?.visible!=item?.visible){
          item.visible=check.visible
        }
      })
      this.tempTabs = JSON.parse(JSON.stringify(this.tabs)); // Temporary array for managing settings dialog changes
      this.autoPackEnabled = this.isAutoPackEnabled(this.tabs);
      this.autoScanEnabled = this.isAutoScanEnabled(this.tabs);
      let dataFromShipRequest = this.rowDataFromShipRequest.getShipFromData();

      let returnLabel = (Array.isArray(data) && data.length) && data.find(rec => rec.label == "ReturnLabel");
      this.returnLabel = returnLabel ? {
        name: 'returnLabel',
        ...returnLabel
      } : {};
      this.tabs.forEach((tab, index) => {
        if(!tab.visible){
          this.displayOrHideTab(index, false);

          const availableTabIndex = this.tabs.findIndex(item=> item.visible == true && item.header == this.defaultTabName);
          this.onTabChange(availableTabIndex);
        }
        else{
          this.displayOrHideTab(index, true);
        }
      });
      this.cdr.detectChanges();
      if (this.autoPackEnabled) {
        this.sharedService.setAutopack(this.autoPackEnabled);

        if ((dataFromShipRequest?.Packages || []).length === 0) {
          this.packAllItems(dataFromShipRequest);

          return;
        } else {
          dataFromShipRequest.Packages.length && this.warningPopup.showWarning('Auto Pack cannot be done as Handling Units are already created');
          return;
        }
      }
     
    }
  }

  isAutoPackEnabled(tabs: any[]): boolean {
    const autoPackTab = tabs.find((tab) => tab.label === 'AutoPack');
    return autoPackTab ? autoPackTab.visible : false;
  }

  isAutoScanEnabled(tabs: any[]): boolean {
    const autoPackTab = tabs.find((tab) => tab.label === 'AutoScan');
    return autoPackTab ? autoPackTab.visible : false;
  }

  async onFreightShopClick() {
    this.loaderService.updateLoaderText(
      'Getting Shipping rates.\nWe’re finding the best rates based on your requirements'
    );
    const dashboardData = this.dashboardHeaderComponent.getFormValues();
    const shipToFromData = this.shipToFromComponent.getFormValues();
    const routingAndBillingData = this.RoutingBillingComponent.getFormValues();
    const packNowData = this.shipNowPackComponent.getFormValues();
    const internationalData = this.internationalDetailsComponent.getFormValues();

    const internationalAddInfoData = this.internationalDetailsComponent.InternationalAddInfo;
    const additionalInfoData = this.AdditionalInfoComponent.getFormValues();
    const IsDutiable = this.internationalDetailsComponent.isInternationalFlag;
    var res = {
      HeaderInfo: dashboardData,
      ShipTo: shipToFromData?.ShipTo,
      ShipFrom: shipToFromData?.ShipFrom,
      CarrierDetails: routingAndBillingData?.CarrierDetails,
      Items: packNowData?.Items,
      Packages: packNowData,
      InternationalDetails:internationalData
    };
    if (res) {
      this.showWarning = true;

      // Validate form values
      const isValid = this.validateForm(res,'GetShippingRate');

      if (isValid) {
        this.frieghtShopParams = {
          locationId:this.locationId,
          carrierAccounts: this.Original_LocationMasterData?.carrierconfiguration,
          shipment:{
            ...shipToFromData,
            HeaderInfo:{
              ...dashboardData,
              ...additionalInfoData,
              IsDutiable
            },
            Packages:[...packNowData],
            InternationalDetails: IsDutiable ? this.mapInternationDetails({internationalData,additionalInfoData,internationalAddInfoData,dashboardData}):{},
          },
      };
      if(this.frieghtShopParams.shipment.Packages.length === 0) {
          this.warningPopup.showWarning('Please create package');
          return;
        }
        if (routingAndBillingData?.CarrierDetails?.CarrierType?.toLowerCase() == 'other') {
          this.frieghtShopParams.shippingCharges =[
            {
                "description": "Discount Freight",
                "amount":  routingAndBillingData?.CarrierDetails?.Freight,
                "currency": "USD"
            },
            {
                "description": "Published Freight",
                "amount": routingAndBillingData?.CarrierDetails?.Freight,
                "currency": "USD"
            },
        ]
        }
        this.isFreightShopLastCarrierCall = false;
        await this.UtilityServices.makeFreightShopAPICall(this.frieghtShopParams).then(rateAllrResponse => {
          this.FreightShopResult = rateAllrResponse?.FreightShopResult || [];
          this.isFreightShopLastCarrierCall = rateAllrResponse.isFreightShopLastCarrierCall;
          this.updateMinFreight();
          if(this.FreightShopResult.length == 0){
            this.warningPopup.showWarning('No shipping rates available for the provided details.');
          }
        });        
      } else {
        // If form values are not valid, set showWarning to false
        this.showWarning = false;
      }
    }
  }

  // collect ALl Data from Tabs
  addDays(date: Date, days: number): Date {
    // Ensure the input is a Date object
    if (!(date instanceof Date) || isNaN(date.getTime())) {
        throw new TypeError('The provided date is not a valid Date object.');
    }

    const newDate = new Date(date); // Create a new Date object
    newDate.setDate(newDate.getDate() + days); // Add the specified number of days
    return newDate; // Return the new Date object
}

private updateMinFreight() {
    if (this.FreightShopResult.length > 0) {
      this.minPublishedFreight = Math.min(...this.FreightShopResult.map(item => item.publishedFreight)).toString();
      console.log(this.minPublishedFreight);
      const minFreightRowIndex = this.FreightShopResult.findIndex(item => item.publishedFreight === this.minPublishedFreight);

      // Check if a valid row is found
      if (minFreightRowIndex) {
        // Force Angular to check for changes after setting the default
        this.selectedFreightDataShop = this.selectedFreightProduct;

        // Sort the FreightShopResult array by publishedFreight
        this.FreightShopResult.sort((a, b) => a.publishedFreight - b.publishedFreight);
        this.selectedFreightProduct = this.FreightShopResult[0];
        this.selectedFreightDataShop = this.selectedFreightProduct;
        console.log('Default selected freight product:', this.selectedFreightDataShop);
      }
      if (this.isFreightShopLastCarrierCall){
      this.isFreightShopResultLoaded = true;
      this.showSidebarOverlay = true;
      this.FreightShop_dialog = true;
      this.cdr.detectChanges();
      }
    }
  }

  getTransitDays(expectedDeliveryDate: Date): number {
    const today = new Date();
    const expectedDate = new Date(expectedDeliveryDate);
    const timeDiff = expectedDate.getTime() - today.getTime(); // difference in milliseconds
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); // convert to days
    return dayDiff > 0 ? dayDiff : 5; // return 0 if negative (past date)
  }
  ngAfterContentInit(): void {
    this.selectMinFreightRow()
    this.migrateTab(this.defaultTabName);  
  }


  selectMinFreightRow() {
    // Find the row with the minimum publishedFreight
    const minFreightRowIndex = this.FreightShopResult.findIndex(item => item.publishedFreight === this.minPublishedFreight);

    // Check if a valid row is found
    if (minFreightRowIndex !== -1) {
      // Select the row with the minimum publishedFreight
      this.selectedFreightProduct = this.FreightShopResult[minFreightRowIndex];

      // Force Angular to check for changes after setting the default
      console.log('Default selected freight product:', this.selectedFreightProduct);
      this.cdr.detectChanges();
    }
  }

  postDefaultColumnConfiguration() {
    const userId = this.userContext.body.user_id; // Replace with actual user ID
    this.columnConfigService
      .postColumnConfig(userId, 'shipnow', this.tabs)
      .subscribe(
        (response) => {
          console.log(
            'Default column configuration posted successfully:',
            response
          );
          // this.columnConfig = this.columns; // Set the posted data as the current config
        },
        (error) => {
          console.error('Error posting default column configuration:', error);
        }
      );
  }

  openSettingsDialog(event: Event) {
    this.showSettingsDialog = true;

    // Wait for Angular to render the overlay before toggling it
    setTimeout(() => {
      this.showOverlay(event);
    }, 0);
  }

  showOverlay(event: Event) {
    if (this.overlayPanel) {
      this.overlayPanel.toggle(event); // Pass the event to correctly position it
    } else {
      console.error('Overlay panel is not available yet');
    }
  }

  createCarrierDetailsObject(xitem, data) {
    return {
      Carrier: xitem.CarrierName,
      ServiceName: '',
      PaymentType: 'Sender',
      ShippingAccount: xitem.Account,
      BillingAccount: xitem.BillingAccount || data?.Account || '',
      BillingCountry: xitem.BillingCountry,
      BillingZipCode: '',
      Reference1: '',
      Reference2: '',
      Reference3: '',
      Reference4: '',
      Note: '',
      UserId: xitem.UserId || data.UserId,
      Password: xitem.Password || data.Password,
      AccessKey: xitem.AccessKey || data.AccessKey,
      LocationId: xitem.LocationId,
      Account: xitem.Account
    };
  }

  ConfirmPopup = () => {
    this.confirmPopup.showConfirm(
      'Are you sure. You want to cancel the Order ?',
      () => {
        this.onVoidConfirm();
      },
      () => {

      }
    )
  }
  onVoidConfirm() {
    // this.shipNowService
    //   .sendVoidRequest(
    //     this.voidPayload,
    //     this.voidPayload?.CarrierDetails?.Carrier
    //   )
    //   .subscribe({
    //     next: (response) => {
    //       // Check if the status is 'Error'
    //                 if (response.status === 'Error') {
    //                   const errorMessage = response.Errors
    //                     ? response.Errors.join(', ')
    //                     : 'Unknown error occurred.';
    //       this.warningPopup.showWarning(errorMessage);
    //                   return; // Exit the function without making the second API call
    //                 } else {
    //                   this.prepareAndSendShipRequest(
    //                     this.dataFromShipRequest,
    //                     'Cancelled'
    //                   );
    //                 }
          
          // If no error, proceed to update the status and make the second API call
          
        // },

        this.shipNowService.sendVoidShipment(this.VoidShipmentPayload).subscribe({
          next: (data) => {
            this.triggerRefresh()
            if (data?.HeaderInfo?.ERP.startsWith('SAP')) {
              this.orderService.updateAcumaticaData(data.HeaderInfo.DocumentNumber, '').subscribe(
                (data) => { });
            }
          }
        })
        this.voidPopUpVisible = false;

        
        // error: (err) => {
        //   console.error('Error in API call:', err);
        //   this.warningPopup.showWarning('Error processing request. Please try again.');
        //   this.voidPopUpVisible = false;
        // },
      // });
  }
  constructVoidPayload(dataFromShipRequestCarrierDetails, trackNumber?) {
    let carrier = dataFromShipRequestCarrierDetails?.Carrier;
    carrier = typeof carrier == 'string' ? carrier : typeof carrier == 'object' ? (carrier?.CarrierName || "") : carrier;
    return {
      CarrierDetails: {
        Carrier: carrier,
        UserId: dataFromShipRequestCarrierDetails?.UserId,
        Password: dataFromShipRequestCarrierDetails?.Password,
        Reference1: dataFromShipRequestCarrierDetails?.Reference1,
        ShippingAccount: dataFromShipRequestCarrierDetails?.ShippingAccount,
      },
      Packages: [
        {
          TrackingNumber: trackNumber?.TrackingNumber || '',
        },
      ],
    };
  }
  colConfigReceiveData(data) {
    const response = JSON.parse(JSON.stringify(data));
    const cartonizationItem = response.find(item => item.header === "Cartonization");
    if (cartonizationItem) {
      this.cartonizationValue = cartonizationItem.visible;
    }
    this.checkForShipNowConfiguration(response);
  }

  migrateTab(tabName) {
    const index = this.tabs.findIndex(item => item.header === tabName);
    this.onTabChange(index);
  }

  closeFreightModal() {
    this.FreightShop_dialog = false;
    this.showSidebarOverlay = false;
    this.FreightShopResult = [];
    this.isFreightShopResultLoaded = false;
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
  }

  selectFreightshop(data: any) {
    this.selectedFreightProduct = data
    this.selectedFreightDataShop = data;

  }
  routeBillAddOptPopData(data) {
    this.additionalOptPopupData = data;
    console.log(this.dataService.getAllData(), data);
  }
  additionalOptionsFormDataEvt(data) {
    this.additionalOptionsFormData = data;

  }
  showRouteBillWarning(warn = ""){
    this.warningPopup.showWarning(warn);
  }

  async loadLocationMaster(){
    const payload = {
      "locationid": this.locationId,
      "formname":"shipments",
      "type":"modules",
      "defaultmodules": [
        "erp",
        "location",
        "ordertypes",
        "dimensions",
        "countrylist",
        "shipmentstatuses",
        "costcenter",
        "products",
        "addressbook",
        "packagetypes",
        'carrierconfiguration',
        'defaultconfiguration',
        'eucountrylist',
        'ltlclass'
      ]
    }
    const data= await lastValueFrom(this.xfservice.getLocationMasterDefaultData(payload));
    this.defaultLocationDeatils=data.location.find(item=> item?.LocationId == this.locationId);
    this.sharedService.setPlantedLocationDetail(this.defaultLocationDeatils); 
      this.defaultLocationService.setDefaultLocation(data);
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      this.Original_LocationMasterData.carrierconfiguration.forEach(item=>
        {
          this.carrierAccounts.push({
                "LocationId": item?.LocationId,
                "CarrierName": item?.CarrierName,
                "RateShop": item?.RateShop,
                "Account": item?.Account || '',
                "UserId": item?.UserId || '',
                "Password": item?.Password || '',
                "AccessKey": item?.AccessKey || '',
                "IsActive": true,
                "id":''
            })
            item.carrierServices.forEach(service=>{
              service.CarrierName=item?.CarrierName
            });
          this.carrierServices=[...this.carrierServices,...item.carrierServices.filter(service=>service.IsActive)]
        }
        )

      if (this.shipToFromComponent && this.shipToFromComponent?.getFormValues()) {
        let { ShipFrom } = this.shipToFromComponent.getFormValues();
        if (ShipFrom) {
          this.shipFromToForRouteAndBill = ShipFrom;
        }
      }
      this.cdr.detectChanges();
  }
  updateShipDate(payload){
    let shipDate = new Date();
    if (payload?.HeaderInfo?.ShipDate){
      shipDate = new Date(payload.HeaderInfo.ShipDate);
    }
    let currentTime = new Date();
    // Set the time of the specific date to the current time
    shipDate.setHours(currentTime.getHours());
    shipDate.setMinutes(currentTime.getMinutes());
    shipDate.setSeconds(currentTime.getSeconds());
    shipDate.setMilliseconds(currentTime.getMilliseconds());
    return shipDate;
  }

  validateInternationalForm(formData: any): boolean {
    if (!formData.AdditionalInfoData?.IncoTerm) {
      this.warningPopup.showWarning('Please Enter IncoTerm');
      return false;
    }
    for (let i = 0; i < formData.InternationalDetails.length; i++) {
      if (!formData.InternationalDetails?.[i]?.description) {
        this.warningPopup.showWarning(`Please Enter International Item Description  at row ${i+1}`);
        return false;
      }
      if (!formData.InternationalDetails?.[i]?.uom) {
        this.warningPopup.showWarning(`Please Enter International Item UOM at row ${i+1}`);
        return false;
      }
      if (!formData.InternationalDetails?.[i]?.currency) {
        this.warningPopup.showWarning(`Please Enter International Item Currency at row ${i+1}`);
        return false;
      }
      if (!formData.InternationalDetails?.[i]?.CountryofMFR) {
        this.warningPopup.showWarning(`Please Enter International Item Country of MFR  at row ${i+1}`);
        return false;
      }
      if (!formData.InternationalDetails?.[i]?.harmonized) {
        this.warningPopup.showWarning(`Please Enter International Item Harmonized Code  at row ${i+1}`);
        return false;
      }
      if (!formData.InternationalDetails?.[i]?.weight) {
        this.warningPopup.showWarning(`Please Enter International Item Weight at row ${i+1}`);
        return false;
      }
      if (!formData.InternationalDetails?.[i]?.totalQuantity) {
        this.warningPopup.showWarning(`Please Enter International Item Quantity  at row ${i+1}`);
        return false;
      }
      if (!formData.InternationalDetails?.[i]?.unitValue) {
        this.warningPopup.showWarning(`Please Enter International Item Unit Value  at row ${i+1}`);
        return false;
      }
    }
    
    return true
  }
  mapInternationDetails(intData:any={}){
    let {internationalData,additionalInfoData,internationalAddInfoData,dashboardData} = intData;

    let internationalDetails:any =  {
      ItemInfo: internationalData?.map((item) => ({
        HU: item.HU,
        ItemNo: item.product,
        ProductNo: item.product,
        Description: item.description,
        IsDG: item.isDG,
        UnitCost: item.unitValue,
        UnitWeight: item.weight,
        Dimension: item.dimension,
        HTSCode: item.harmonized,
        ECCN: item.ecc,
        UN: '',
        Class: '',
        NMFC: '',
        Category: '',
        IsSerial: null,
        IsBatch: null,
        IsStackable: null,
        IsActive: true,
        LocationId: this.locationId,
        id: item.id,
        Sno: 1,
        Quantity: item.totalQuantity,
        Partial: item.partialQuantity,
        Balance: item.balanceQuantity,
        UOM: item?.uom ?? 'LB',
        Harmonized: item.harmonized,
        LicenseNo: item.licenseNo,
        CountryofMFR: item.CountryofMFR,
        Currency: item?.currency ?? this.defaultLocationDeatils?.Currency,
      })) || [{
        HU: '',
        ItemNo: '',
        ProductNo: '',
        Description: '',
        IsDG: '',
        UnitCost: '',
        UnitWeight: '',
        Dimension: '',
        HTSCode: '',
        ECCN: '',
        UN: '',
        Class: '',
        NMFC: '',
        Category: '',
        IsSerial: null,
        IsBatch: null,
        IsStackable: null,
        IsActive: true,
        LocationId: this.locationId,
        id: 1,
        Sno: 1,
        Quantity: '',
        Partial: '',
        Balance: '',
        UOM: '',
        Harmonized: '',
        LicenseNo: '',
        CountryofMFR: '',
        Currency: '',
      }],
      TermsofShipment: additionalInfoData?.IncoTerm ?? '',
      dutiesAccountnumber: '',
      B13AFilingOption: '',
      Permitnumber: '',
      ITN: '',
      iNTDutiesTaxes: internationalAddInfoData?.INTDutiesTaxes ?? '',
      PayorZipCode: internationalAddInfoData?.PayorZipCode ?? '',
      ITNXTNSEDEEI: internationalAddInfoData?.ITNXTNSEDEEI ?? '',
      ATLASMRN: internationalAddInfoData?.ATLASMRN ?? '',
      IncoTermLocation: internationalAddInfoData?.IncoTermLocation ?? '',
      CustomDecValCurrency: internationalAddInfoData?.CustomDecValCurrency ?? '',
      DutiesAccount: internationalAddInfoData?.DutiesAccount ?? '',
      payorCountryCode: internationalAddInfoData?.PayorCountryCode ?? '',
      ShipFromTax: internationalAddInfoData?.ShipFromTax ?? '',
      bookingConfirmnumber: internationalAddInfoData?.BookingConfirm ?? '',
      ShipToTax: internationalAddInfoData?.ShipToTax ?? '',
      ReasonforExport: internationalAddInfoData?.ReasonForExport ?? '',
      FreightForwarderTax: internationalAddInfoData?.FreightForwarderTax ?? '',
      Permit: internationalAddInfoData?.Permit ?? '',
      CustomDecVal: internationalAddInfoData?.CustomDecVal ?? '',
      compliStatement: internationalAddInfoData?.CompliStatement ?? '',
      documentsContentType: internationalAddInfoData?.DocumentsContentType ?? '',
      InvoiceNumber: dashboardData?.DocumentNumber ?? '',

    };
    return internationalDetails;
  }

  makePayload(saveShipmentFlag:boolean = false){
    let dataFromShipRequest = this.rowDataFromShipRequest.getShipFromData();
    let packageClass = '', accessKey = '';
    const dashboardData : any = this.dashboardHeaderComponent.getFormValues();
    console.log("dashboardData",dashboardData);
    const shipToFromData = this.shipToFromComponent.getFormValues();
    const routingAndBillingData = this.RoutingBillingComponent.getFormValues();
    const packNowData = this.shipNowPackComponent.getFormValues();
    console.log("packNowData",packNowData);

    const internationalData = this.internationalDetailsComponent.getFormValues();
    const internationalAddInfoData = this.internationalDetailsComponent.InternationalAddInfo;
    const additionalOptionsFormData = this.RoutingBillingComponent.additionalOptionsFormData;
    const ItemsData = this.shipNowPackComponent.getItemsValues();
    console.log("ItemsData",ItemsData);

    const additionalInfoData = this.AdditionalInfoComponent.getFormValues();
    const IsDutiable = this.internationalDetailsComponent.isInternationalFlag;
    const DashboardTableData = this.sharedService.getDashboardTableDetail();
    const todayDate = new Date().toISOString();
    const shipmentNotes =  this.shipNowPackComponent.ShipmentNotes;
    let billingAcc = '',
      shipAcc = '',
      routingBillCarrierName = routingAndBillingData?.CarrierDetails?.Carrier?.CarrierName;
    let ShipmentSpecialServiceTypes = [],
      ShipmentLevelSpecialServices:any = {},
      payload: any = {},
      returnLabelPopupData = this.additionalOptPopupData?.returnLabel || {},
      returnLableFlag = (this.additionalOptionsFormData?.returnLabel && Object.keys(returnLabelPopupData).length) ? true : false;
      ShipmentLevelSpecialServices = {...additionalOptionsFormData};
      delete ShipmentLevelSpecialServices.returnLabel;
      // let popupsData = this.additionalOptPopupData;
      let requiredSpecServices = {},
      reqAdditionalOptFormData = {...this.additionalOptionsFormData};
      // Object.keys(popupsData).length && Object.keys(popupsData).forEach(rec=>{
      //   if(this.additionalOptionsFormData.hasOwnProperty(rec)){
      //     if(this.additionalOptionsFormData?.[rec]){
      //       requiredSpecServices[rec] = popupsData[rec];
      //     }
      //     delete reqAdditionalOptFormData[rec];
      //   }
      // });
    if ((routingBillCarrierName == "FedEx" || routingBillCarrierName == 'UPS') && Object.keys(this.returnLabel).length) {

      if (this.additionalOptionsFormData?.returnLabel) {
        ShipmentSpecialServiceTypes = ['RETURN'];
        ShipmentLevelSpecialServices = {
          "RETURN_SHIPMENT_merchantPhoneNumber": "9999999999",
          "RETURN_SHIPMENT_allowedSpecialService": "SATURDAY_DELIVERY",
          "RETURN_SHIPMENT_reason": "111",
          "RETURN_SHIPMENT_shipDatestamp": "111",
          "RETURN_SHIPMENT_trackingNumber": "",
          "RETURN_SHIPMENT_returnType": "PRINT_RETURN_LABEL"
        }
      } else {
        ShipmentSpecialServiceTypes = [];
        ShipmentLevelSpecialServices = {}
      }
    }
    if(routingBillCarrierName == 'DHL'){
      ShipmentLevelSpecialServices = {...this.additionalOptionsFormData};
      delete ShipmentLevelSpecialServices.returnLabel;
    }
    ShipmentLevelSpecialServices = {...ShipmentLevelSpecialServices,...reqAdditionalOptFormData,...requiredSpecServices};
    payload = {
      HeaderInfo: {
        FeederSystem: dashboardData?.FeederSystem ?? '',
        DocumentNumber: dashboardData?.DocumentNumber ?? '',
        DocumentType: dashboardData?.DocumentType ?? '',
        ShipDate: dashboardData?.ShipDate ?? '',
        CreatedDate: todayDate,
        ShipmentType: dashboardData?.ShipmentType ?? '',
        Location: dashboardData?.Location ?? '',
        ERP: dashboardData?.ERP ?? '',
        TotalWeight: dashboardData?.TotalWeight ?? '',
        InsuranceAmount: additionalInfoData?.InsuranceAmount ?? '',
        InsuranceCurrency: additionalInfoData?.InsuranceCurrency ?? '',
        Currency: additionalInfoData?.Currency ?? '',
        Incoterm: additionalInfoData?.IncoTerm ?? '',
        Notes: additionalInfoData?.Notes ?? '',
        Description: additionalInfoData?.Description ?? '',
        IsDutiable: IsDutiable ?? false,
        SONumber: additionalInfoData?.SONo ?? '',
        PONumber: additionalInfoData?.PONo ?? '',
        InvoiceNo : additionalInfoData?.InvoiceNo ?? '',
        // Invoices : dashboardData?.Invoices ?? '',
        // IsConsolidation : dashboardData?.IsConsolidation ?? false,
        // ConsolidationId : dashboardData?.ConsolidationId ?? false,
      },
      CompanyId: this.userContext?.CompanyId,
      ShipTo: {
        COMPANY: shipToFromData?.ShipTo?.COMPANY ?? null,
        CONTACT: shipToFromData?.ShipTo?.CONTACT ?? null,
        ADDRESS_LINE1: shipToFromData?.ShipTo?.ADDRESS_LINE1 ?? null,
        ADDRESS_LINE2: shipToFromData?.ShipTo?.ADDRESS_LINE2 ?? 'test',
        ADDRESS_LINE3: shipToFromData?.ShipTo?.ADDRESS_LINE3 ?? null,
        CITY: shipToFromData?.ShipTo?.CITY ?? null,
        STATE: shipToFromData?.ShipTo?.STATE ?? null,
        ZIPCODE: shipToFromData?.ShipTo?.ZIPCODE ?? null,
        COUNTRY: shipToFromData?.ShipTo?.COUNTRY ?? null,
        PHONE: shipToFromData?.ShipTo?.PHONE ?? null,
        EMAIL: shipToFromData?.ShipTo?.EMAIL ?? null,
        AddressType: shipToFromData?.ShipFrom?.AddressType ?? null,
        TAXID: null,
        VAT: null,
        EORI: null,
        LocationType: null,
      },
      SoldTo: {
        COMPANY: shipToFromData?.ShipTo?.COMPANY ?? null,
        CONTACT: shipToFromData?.ShipTo?.CONTACT ?? null,
        ADDRESS_LINE1: shipToFromData?.ShipTo?.ADDRESS_LINE1 ?? null,
        ADDRESS_LINE2: shipToFromData?.ShipTo?.ADDRESS_LINE2 ?? 'test',
        ADDRESS_LINE3: shipToFromData?.ShipTo?.ADDRESS_LINE3 ?? null,
        CITY: shipToFromData?.ShipTo?.CITY ?? null,
        STATE: shipToFromData?.ShipTo?.STATE ?? null,
        ZIPCODE: shipToFromData?.ShipTo?.ZIPCODE ?? null,
        COUNTRY: shipToFromData?.ShipTo?.COUNTRY ?? null,
        PHONE: shipToFromData?.ShipTo?.PHONE ?? null,
        EMAIL: shipToFromData?.ShipTo?.EMAIL ?? null,
        AddressType: shipToFromData?.ShipFrom?.AddressType ?? null,
        TAXID: null,
        VAT: null,
        EORI: null,
        LocationType: null,
      },
      Items: dataFromShipRequest?.Items,        
      ShipmentLevelServices: packNowData?.ShipmentLevelServices ?? {},
      id: packNowData?.id ?? '',
      shiprequest_id: this.selectedOrder?.shiprequest_id ?? '',
      ShipmentSpecialServiceTypes:
        packNowData?.ShipmentSpecialServiceTyeps || ShipmentSpecialServiceTypes,
      ShipmentLevelSpecialServices: packNowData?.ShipmentLevelSpecialServices || ShipmentLevelSpecialServices,
      InternationalDetails:  IsDutiable ? this.mapInternationDetails({internationalData,additionalInfoData,internationalAddInfoData,dashboardData}) : {},
    };
    // Conditionally adding consolidation-related fields if they exist in dashboardData
    if(this.shipNowPackComponent.PalletGridFlag){
      payload.Packages = packNowData?.map((pkg) => ({
        ItemsInfo:
          pkg?.ItemsInfo?.map((box) => ({
            Weightunits: box?.WeightUnits || 'LBS',
            DimensionUnits: box?.dimensionUnits || 'IN',
            Sno: box?.Sno ?? 1,
            HU: box?.HU ?? null,
            Weight: box?.Weight ?? '',
            Dimension: box?.dimension ?? box?.Dimension ?? '',
            Image: box?.Image ?? '',
            ItemsInfo: box?.ItemsInfo?.map((item) => ({
              ItemNo: item?.ItemNo || item?.product || item?.ProductNo || '',
              ProductNo: item?.product || item?.ProductNo || '',
              Description: item?.description || item?.Description || '',
              IsDG: item?.isDG ?? null,
              UnitCost: item?.unitCost || item?.UnitCost || '',
              UnitWeight: item?.UnitWeight || '',
              Dimension: pkg?.dimension ?? pkg?.Dimension ?? '',
              HTSCode: item?.HTSCode ?? '',
              ECCN: item?.ECCN ?? '',
              UN: item?.UN ?? '',
              Class: item?.Class || this.staticLTLClass,
              NMFC: item?.NMFC ?? '',
              CountryofMFR: item?.CountryofMFR ?? '',
              Currency: item?.Currency ?? '',
              Category: item?.Category ?? '',
              LicenseNo: item?.LicenseNo ?? '',
              IsSerial: item?.IsSerial ?? null,
              IsBatch: item?.IsBatch ?? null,
              IsStackable: item?.IsStackable ?? null,
              IsActive: item?.IsActive ?? true,
              LocationId: item?.LocationId ?? '',
              UOM: item?.UOM ?? 'LB',
              id: item?.id ?? 1,
              Sno: item?.Sno ?? 1,
              Quantity: item?.Quantity || item?.totalQuantity ||  '',
              Partial: item?.Partial || item?.partialQuantity || '',
              Balance: item?.Balance || item?.balanceQuantity || '',
              epc: item?.epc || '',
            })),
          })) ?? [],
        SpecialServices: pkg?.SpecialServices ?? {},
        Weightunits: pkg?.WeightUnits || 'LBS',
        DimensionUnits: pkg?.dimensionUnits || 'IN',
        Sno: pkg?.Sno ?? 1,
        HU: pkg?.HU ?? null,
        Weight: pkg?.Weight ?? '',
        Dimension: pkg?.dimension ?? pkg?.Dimension ?? '',
        PackageSpecialServiceTyeps: pkg?.PackageSpecialServiceTyeps ?? [],
        NumberofBoxes: pkg?.NumberofBoxes,
      })) ?? []
    }else{
      payload.Packages = packNowData?.map((pkg) => ({
        ItemsInfo:
          pkg?.ItemsInfo?.map((item) => ({
            ItemNo: item?.ItemNo || item?.product || item?.ProductNo || '',
            ProductNo: item?.product || item?.ProductNo || '',
            Description: item?.description || item?.Description || '',
            IsDG: item?.isDG ?? null,
            UnitCost: item?.unitCost || item?.UnitCost || '',
            UnitWeight: item?.UnitWeight || '',
            Dimension: pkg?.dimension ?? pkg?.Dimension ?? '',
            HTSCode: item?.HTSCode ?? '',
            ECCN: item?.ECCN ?? '',
            UN: item?.UN ?? '',
            Class: item?.Class || this.staticLTLClass,
            NMFC: item?.NMFC ?? '',
            CountryofMFR: item?.CountryofMFR ?? '',
            Currency: item?.Currency ?? '',
            Category: item?.Category ?? '',
            LicenseNo: item?.LicenseNo ?? '',
            IsSerial: item?.IsSerial ?? null,
            IsBatch: item?.IsBatch ?? null,
            IsStackable: item?.IsStackable ?? null,
            IsActive: item?.IsActive ?? true,
            LocationId: item?.LocationId ?? '',
            UOM: item?.UOM ?? 'LB',
            id: item?.id ?? 1,
            Sno: item?.Sno ?? 1,
            Quantity: item?.Quantity || item?.totalQuantity ||  '',
            Partial: item?.Partial || item?.partialQuantity || '',
            Balance: item?.Balance || item?.balanceQuantity || '',
            epc: item?.epc || '',
          })) ?? [],
        SpecialServices: pkg?.SpecialServices ?? {},
        Weightunits: pkg?.WeightUnits || 'LBS',
        DimensionUnits: pkg?.dimensionUnits || 'IN',
        Image: pkg?.Image ?? '',
        Sno: pkg?.Sno ?? 1,
        HU: pkg?.HU ?? null,
        Weight: pkg?.Weight ?? '',
        Dimension: pkg?.dimension ?? pkg?.Dimension ?? '',
        PackageSpecialServiceTyeps: pkg?.PackageSpecialServiceTyeps ?? [],
      })) ?? []
    }
  if (shipmentNotes){
    payload.Notes = shipmentNotes;
  }
  if (dashboardData?.Invoices) {
    payload.HeaderInfo.InvoiceNumber = dashboardData.Invoices;
  }

  if (dashboardData?.IsConsolidation !== undefined) {
    this.checkisConsolidation = dashboardData.IsConsolidation;
    payload.HeaderInfo.IsConsolidation = dashboardData.IsConsolidation;
  }

  if (dashboardData?.ConsolidationId) {
    payload.HeaderInfo.ConsolidationId = dashboardData.ConsolidationId;
    payload.HeaderInfo.DocumentNumber = dashboardData.ConsolidationId;

  }
    const CarrierDetails = {
      Carrier: routingAndBillingData?.CarrierDetails?.Carrier?.CarrierName ?? '',
      CarrierType: routingAndBillingData?.CarrierDetails?.Carrier?.CarrierType ?? '',
      ServiceName: routingAndBillingData?.CarrierDetails?.ServiceName ?? '',
      PaymentType: routingAndBillingData?.CarrierDetails?.PaymentType?.value ?? '',
      ShippingAccount: shipAcc || routingAndBillingData?.CarrierDetails?.ShippingAccount || '',
      BillingAccount: routingAndBillingData?.CarrierDetails?.BillingAccount || billingAcc,
      BillingCountry: routingAndBillingData?.CarrierDetails?.BillingCountry ?? '',
      BillingZipCode: routingAndBillingData?.CarrierDetails?.BillingZipCode ?? '',
      Reference1: additionalInfoData?.InvoiceNo ?? '',
      Reference2: additionalInfoData?.PONo ?? '',
      Reference3: routingAndBillingData?.CarrierDetails?.Reference3 ?? '',
      Reference4: routingAndBillingData?.CarrierDetails?.Reference4 ?? '',
      Note: routingAndBillingData?.CarrierDetails?.Note ?? '',
      UserId: routingAndBillingData?.CarrierDetails?.UserId ?? '',
      Password: routingAndBillingData?.CarrierDetails?.Password ?? '',
      AccessKey: routingAndBillingData?.CarrierDetails?.AccessKey || accessKey,
      ConnectionType: routingAndBillingData?.CarrierDetails?.ConnectionType ?? '',
      CostCenterName: routingAndBillingData?.CarrierDetails?.CostCenterName ?? '',
      ShipURL: routingAndBillingData?.CarrierDetails?.ShipURL ?? '',
      TrackURL: routingAndBillingData?.CarrierDetails?.TrackURL ?? '',
      RateURL: routingAndBillingData?.CarrierDetails?.RateURL ?? '',
      VoidURL: routingAndBillingData?.CarrierDetails?.VoidURL ?? '',
      ShipfromCountry: routingAndBillingData?.CarrierDetails?.ShipfromCountry ?? '',
      ShipToCountry: routingAndBillingData?.CarrierDetails?.ShipToCountry ?? '',
      ERPCarrierID: routingAndBillingData?.CarrierDetails?.ERPCarrierID ?? '',
      MeterId: routingAndBillingData?.CarrierDetails?.MeterId ?? '',
      Freight: routingAndBillingData?.CarrierDetails?.Freight ?? '',
    };
    let ShipFrom = returnLableFlag ? returnLabelPopupData : {
      COMPANY: shipToFromData?.ShipFrom?.COMPANY ?? null,
      CONTACT: shipToFromData?.ShipFrom?.CONTACT ?? null,
      ADDRESS_LINE1: shipToFromData?.ShipFrom?.ADDRESS_LINE1 ?? null,
      ADDRESS_LINE2: shipToFromData?.ShipFrom?.ADDRESS_LINE2 ?? 'test',
      ADDRESS_LINE3: shipToFromData?.ShipFrom?.ADDRESS_LINE3 ?? null,
      CITY: shipToFromData?.ShipFrom?.CITY ?? null,
      STATE: shipToFromData?.ShipFrom?.STATE ?? null,
      ZIPCODE: shipToFromData?.ShipFrom?.ZIPCODE ?? null,
      COUNTRY: shipToFromData?.ShipFrom?.COUNTRY ?? null,
      PHONE: shipToFromData?.ShipFrom?.PHONE ?? null,
      EMAIL: shipToFromData?.ShipFrom?.EMAIL ?? null,
      AddressType: shipToFromData?.ShipFrom?.AddressType ?? null,
      TAXID: null,
      VAT: null,
      EORI: null,
      LocationType: null,
      
    }

    const shipperData = DashboardTableData.find(item=> item.partnerType == 'Shipper');
    let Shipper = {
      COMPANY: shipperData?.company ?? null,
      CONTACT: shipperData?.contact ?? null,
      ADDRESS_LINE1: shipperData?.addressLine1 ?? null,
      ADDRESS_LINE2: shipperData?.addressLine2 ?? null,
      ADDRESS_LINE3: shipperData?.addressLine3 ?? null,
      CITY: shipperData?.city ?? null,
      STATE: shipperData?.state ?? null,
      ZIPCODE: shipperData?.zipcode ?? null,
      COUNTRY: shipperData?.country ?? null,
      PHONE: shipperData?.phone ?? null,
      EMAIL: shipperData?.email ?? null,
      TAXID: null,
      VAT: null,
      EORI: null,
      LocationType: null,
      AddressType: shipToFromData?.ShipFrom?.AddressType ?? null,
    }
    payload = { ...payload, CarrierDetails, ShipFrom,Shipper };
    if (this.autoPackEnabled && !saveShipmentFlag) {
      if (dataFromShipRequest?.Packages.length === 0) {
        this.packAllItems(dataFromShipRequest);
      }
    }
    if(saveShipmentFlag && ItemsData.length>0){
      payload.Items = ItemsData
    }
    if(this.selectedOrder?.shipment_id){
      payload.shipment_id = this.selectedOrder.shipment_id
    }
   return payload
  }

  saveShipment(){
   let  payload = this.makePayload(true);
   if (this.validateForm(payload, 'saveShipment')){
    if(!this.shipNowBtnFlag){
      this.ApproveFreightPopUpVisible = true;
      this.shipmentPayload = payload;
    }
    else{
      this.prepareAndSendShipRequest(payload, 'Open');
    }
   }

  }

  carrierOnChange(){
    this.sharedService.carrierAdditionalOptionsFormData$.subscribe(details => {
      if(details){
        if(details?.carrierData?.Carrier?.CarrierType=="Other"){
          if(details?.additionalFormData?.ApproveFreight == 'Yes'){
            const matchedCarrier = this.Original_LocationMasterData?.carrierconfiguration.find(item=>item.CarrierName == details?.carrierData?.Carrier.CarrierName);
            if(details?.carrierData?.Freight  > matchedCarrier?.FreightThresoldValue){
              if(details?.additionalFormData?.FreightApprovalStatus != 'Approved' ){
                this.shipNowBtnFlag = false;
              const costCentreDetails = this.Original_LocationMasterData?.costcenter.find(item=> 
                item.description == details?.carrierData?.CostCenter);
              this.ApproveFreightConfirmFieldsData.email = costCentreDetails?.manageremail;
              this.ApproveFreightConfirmFieldsData.name = costCentreDetails?.managername;
              this.ApproveFreightConfirmFieldsData.UpgradeDescription=details?.additionalFormData?.Reason;
              }
              else if(details?.additionalFormData?.FreightApprovalStatus == 'Approved') {
              this.shipNowBtnFlag = true;
              }
            }else{
              this.shipNowBtnFlag = true;
            }
          }
          else if(details?.additionalFormData?.ApproveFreight == 'No'){
            this.shipNowBtnFlag = true;
          }
        }
        else{
          this.shipNowBtnFlag = true;
        }
      }
    }
  )
  }

  ApproveFreightConfirm() {
    let { email } = this.ApproveFreightConfirmFieldsData,
      { xLocationId } = this.Original_LocationMasterData,
      emailValid = email.match(
        /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
    let payload = {
      "email": 'mahe7461@gmail.com',
      "emailType": "spotCode",
      "data": this.shipmentPayload,
      "body":  this.ApproveFreightConfirmFieldsData.UpgradeDescription,
    };
    if (emailValid) {
      this.ApproveFreightConfirmInvalidEmail = false;
      this.ApproveFreightPopUpVisible = false;
      this.shipNowService.freightSendMailNotification(payload).subscribe(
        {

          next: (response) => {
            if (response.status === 'Error') {
              const errorMessage = response.Errors
                ? response.Errors.join(', ')
                : 'Unknown error occurred.';
              this.warningPopup.showWarning(errorMessage);
              return;
            }
          },
          error: (err) => {
            console.error('Error in sendmail API call:', err);
            // this.warningPopup.showWarning(`Error processing sendmail request. Please try again.`);
          },
        });
      this.prepareAndSendShipRequest(this.shipmentPayload, 'Open');
    } else {
      this.ApproveFreightConfirmInvalidEmail = true;
    }
    this.ApproveFreightPopUpVisible = false; 
  }

  updateShipmentNotes(notes){
    const newNote = {
      date: new Date().toISOString(),
      name: this.userContext.body.user_id,
      notes: notes
    };
    return newNote
  }
  
  validateProducts(products): boolean {
    let hasAtLeastOneCompleteRow = false;

    for (const [index, product] of products.entries()) {
      // Check if all fields in the row are filled
      const isRowComplete = (product.ProductNo && product.Quantity && product.Description && product.UnitWeight);

      // If all fields are filled in this row, mark as having at least one complete row
      if (isRowComplete) {
        hasAtLeastOneCompleteRow = true;
      }

      // Check if the row has partial data (some fields are filled, but not all)
      const hasPartialData = (product.ProductNo || product.Quantity || product.Description || product.UnitWeight);

      // If there is partial data but the row isn't fully complete, return an error
      if (hasPartialData && !isRowComplete) {
        if (!product.ProductNo) {
          this.warningPopup.showWarning(`Product Code is required at row ${index + 1}.`);
          return false;
        }
        if (!product.Description) {
          this.warningPopup.showWarning(`Description is required at row ${index + 1}.`);
          return false;
        }
        if (!product.Quantity) {
          this.warningPopup.showWarning(`Quantity is required at row ${index + 1}.`);
          return false;
        }
        if (!product.UnitWeight) {
          this.warningPopup.showWarning(`Unit Weight is required at row ${index + 1}.`);
          return false;
        }
      }
    }

    // If no complete row was found, show an error
    if (!hasAtLeastOneCompleteRow) {
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      this.warningPopup.showWarning(
        'At least one row must have all required fields (Product Code,Product Description, Quantity, Unit Weight).'
      );
      return false;
    }

    // If validation passes, return true
    return true;
  }

  displayOrHideTab(tabIndex: number, displayTab: boolean): void {
    const tabHeaders = document.querySelector(`[id^="mat-tab-label-"][id$="-${tabIndex}"]`);
    if (tabHeaders) {
      (tabHeaders as HTMLElement).style.display = displayTab ? 'inherit' : 'none';
    }
  }

  sendPrintRequest(printData: any) {
    this.printService.printDocument(printData).subscribe(response => {
      console.log('Print job sent successfully:', response);
    }, error => {
      console.error('Error during print operation:', error);
    });
  }

}