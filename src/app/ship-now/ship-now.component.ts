import { animate, style, transition, trigger } from '@angular/animations';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ChangeDetectorRef, Component, ViewEncapsulation, ViewChild, SimpleChanges, NgZone } from '@angular/core';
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
import {UtilityService} from '../utils/Utility'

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
export class ShipNowComponent {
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
  selectedTabIndex = 0;
  ConfigKey = 'shipnow'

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
  showSidebarOverlay: boolean;
  isFreightShopLastCarrierCall: boolean;
  defaultLocationDeatils: any;
  frieghtShopParams:any = {};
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
    private UtilityServices : UtilityService


  ) { }

  ngOnInit() {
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
    this.sharedService.fromUrlSubject$.subscribe((fromUrlSubject) => {
      if (fromUrlSubject) {
        if (fromUrlSubject === 'shiprequest') {
          this.migrateTab('Pack');
        }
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
              id: 1,
              Sno: 1,
              Quantity: '',
              Partial: '',
              Balance: '',
            },
          ],
          SpecialServices: {},
          Weightunits: '',
          DimensionUnits: '',
          Sno: 1,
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
            id: 1,
            Sno: 1,
            Quantity: '',
            Partial: '',
            Balance: '',
          },
        ],
      },
      id: 86,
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
    if (dataFromShipRequest) {
      this.migrateTab("Pack");
    }
    this.ShipmentSpecialServiceType = dataFromShipRequest?.ShipmentSpecialServiceTypes || [];
    this.voidPayload = this.isShippedRecord
      ? this.constructVoidPayload(
        dataFromShipRequestCarrierDetails,
        dataFromShipRequest
      )
      : {};
    if (fromURL === 'shiprequest') {
      this.migrateTab("Pack");
    }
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
      this.warningPopup.showWarning('Please Enter Company Name');
      return false;
    }
    if (!formValues?.CarrierDetails?.Carrier && type!='GetShippingRate') {
      this.warningPopup.showWarning('Please select Ship Method');
      return false;
    }
    if (!formValues?.CarrierDetails?.ServiceName && type!='GetShippingRate') {
      this.warningPopup.showWarning('Please select Service Name');
      return false;
    }
    if (!formValues?.CarrierDetails?.PaymentType && type!='GetShippingRate') {
      this.warningPopup.showWarning('Please select Payment Type');
      return false;
    }
    if (!formValues?.HeaderInfo?.DocumentNumber && type!='GetShippingRate') {
      this.warningPopup.showWarning('Enter Delivery/Shipment #');
      return false;
    }
    if (formValues?.IsDutiable && type!='GetShippingRate') {
      if (!this.validateInternationalForm(formValues)){
        return false;
      };
    }
    return true;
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
      IsDutiable: IsDutiable
    };
    if (res) {
      this.showWarning = true;

      // Validate form values
      const isValid = this.validateForm(res,'');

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
    // const allData = this.dataService.getAllData();
    // console.log(allData);
    let dataFromShipRequest = this.rowDataFromShipRequest.getShipFromData();
    let packageClass = '',
      accessKey = '',
      shipFromAddr = {
        CITY: 'Harrison',
        STATE: 'AR',
        ZIPCODE: '72601',
      };
    // Extract data from the service
    // const {
    //   dashboardData,
    //   shipToFromData,
    //   routingAndBillingData,
    //   packNowData,
    // } = allData;
    const dashboardData : any = this.dashboardHeaderComponent.getFormValues();
    console.log("dashboardData",dashboardData);
    const shipToFromData = this.shipToFromComponent.getFormValues();
    const routingAndBillingData = this.RoutingBillingComponent.getFormValues();
    const packNowData = this.shipNowPackComponent.getFormValues();
    const internationalData = this.internationalDetailsComponent.getFormValues();
    const internationalAddInfoData = this.internationalDetailsComponent.InternationalAddInfo;
    const additionalOptionsFormData = this.RoutingBillingComponent.additionalOptionsFormData;

    const additionalInfoData = this.AdditionalInfoComponent.getFormValues();
    const IsDutiable = this.internationalDetailsComponent.isInternationalFlag;
    const DashboardTableData = this.sharedService.getDashboardTableDetail();
    const todayDate = new Date().toISOString();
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
        InvoiceNo : additionalInfoData?.InvoiceNo ?? '',
        SONumber: additionalInfoData?.SONo ?? '',
        PONumber: additionalInfoData?.PONo ?? '',
        // Invoices : dashboardData?.Invoices ?? '',
        // IsConsolidation : dashboardData?.IsConsolidation ?? false,
        // ConsolidationId : dashboardData?.ConsolidationId ?? false,
      },
      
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
        TAXID: null,
        VAT: null,
        EORI: null,
        LocationType: null,
      },
      Items: dataFromShipRequest?.Items,
      Packages:
        packNowData?.map((pkg) => ({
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
            })) ?? [],
          SpecialServices: pkg?.SpecialServices ?? {},
          Weightunits: pkg?.WeightUnits || 'LBS',
          DimensionUnits: pkg?.dimensionUnits || 'IN',
          Sno: pkg?.Sno ?? 1,
          HU: pkg?.HU ?? null,
          Weight: pkg?.Weight ?? '',
          Dimension: pkg?.dimension ?? pkg?.Dimension ?? '',
          PackageSpecialServiceTyeps: pkg?.PackageSpecialServiceTyeps ?? [],
        })) ?? [],
      ShipmentLevelServices: packNowData?.ShipmentLevelServices ?? {},
      id: packNowData?.id ?? 86,
      ShipmentSpecialServiceTypes:
        packNowData?.ShipmentSpecialServiceTyeps || ShipmentSpecialServiceTypes,
      ShipmentLevelSpecialServices: packNowData?.ShipmentLevelSpecialServices || ShipmentLevelSpecialServices,
      InternationalDetails: this.mapInternationDetails({internationalData,additionalInfoData,internationalAddInfoData,dashboardData}),
    };
    // Conditionally adding consolidation-related fields if they exist in dashboardData
if (dashboardData?.Invoices) {
  payload.HeaderInfo.InvoiceNo = dashboardData.Invoices;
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
    }
    payload = { ...payload, CarrierDetails, ShipFrom,Shipper };
    if (this.autoPackEnabled) {
      if (dataFromShipRequest?.Packages.length === 0) {
        this.packAllItems(dataFromShipRequest);

        return;
      }
    }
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

          // If no error, proceed to update the status and make the second API call
          this.prepareAndSendShipRequest(response);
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
    console.log(response);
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

    this.shipNowService.sendShipRequestCarrier(response).subscribe({
      next: (shipRequestResponse: any) => {
        this.zone.run(() => {
          console.log(shipRequestResponse);
          console.log("Here");
          const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
          alertSound.play().catch(error => {
            console.error("Error playing sound:", error);
          });
          this.loading$.next(false);
          this.loaderService.hide(); // End loading inside NgZone to trigger change detection
          this.loaderService.updateLoaderText('Please wait....');
          // Optionally show a success message or handle the response
          // this.warningPopup.showWarning('Shipment processed successfully!');
        });
        // this.warningPopup.showWarning('Shipment processed successfully!');
        // window.location.reload(); // Refresh the component or reload the page
        if (response?.HeaderInfo?.ERP.startsWith('SAP')) {
          this.orderService.updateAcumaticaData(response.HeaderInfo.DocumentNumber, shipRequestResponse?.[0]?.id).subscribe(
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
    this.migrateTab("Ship From / To");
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
    this.UtilityServices.clearRateAll()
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
    this.UtilityServices.clearRateAll();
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
          carrierAccounts:this.carrierAccounts,
          carrierServices:this.carrierServices,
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
      this.isFreightShopLastCarrierCall = false;
        // If form values are valid, proceed with the API call
        await this.UtilityServices.makeFreightShopAPICall(this.frieghtShopParams);
        let rateAllrResponse= this.UtilityServices.getRateAll();
        this.FreightShopResult = rateAllrResponse?.FreightShopResult || [];
        this.isFreightShopLastCarrierCall = rateAllrResponse.isFreightShopLastCarrierCall;
        this.updateMinFreight();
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

matchedArray :any = [];
unmatchedArray:any = [];

  async makeFreightShopAPICall() {
    const dashboardData = this.dashboardHeaderComponent.getFormValues();
    const shipToFromData = this.shipToFromComponent.getFormValues();
    const packNowData = this.shipNowPackComponent.getFormValues();

    const internationalData = this.internationalDetailsComponent.getFormValues();
    const internationalAddInfoData = this.internationalDetailsComponent.InternationalAddInfo;
    const additionalInfoData = this.AdditionalInfoComponent.getFormValues();
    const IsDutiable = this.internationalDetailsComponent.isInternationalFlag;

    const formvalue = {InternationalDetails:internationalData, AdditionalInfoData: additionalInfoData};
    if (!this.validateInternationalForm(formvalue)){
      return ;
    };
    const todayDate = new Date().toISOString();
    const todayDate2 = new Date(); 
    const newDate = this.addDays(todayDate2, 2);

// Convert the updated date to ISO string format
    const shipDate2: any = new Date(); // Convert to string when needed
    let location = this.Original_LocationMasterData,
      locationId = location?.xLocationId,
      fedExAcc = '',
      CarrierDetails = [],
      fedExCarrierData: any = {},
      shipFromAddr = {
        CITY: 'Harrison',
        STATE: 'AR',
        ZIPCODE: '72601',
      };
      console.log("this.carrierAccounts",this.carrierAccounts);
      const filterRateShopCarrier= this.carrierAccounts.filter(item=> item.RateShop)
      filterRateShopCarrier.forEach((xitem) => {
        if (xitem.CarrierName == 'FedEx Freight') {
          fedExAcc = xitem.Account;
        }
        if (xitem.CarrierName == 'FedEx') {
          fedExCarrierData = { ...xitem };
        }
      });
      filterRateShopCarrier.forEach((xitem) => {
        if (
          xitem.CarrierName == 'FedEx Freight' &&
          fedExCarrierData.CarrierName == 'FedEx'
        ) {
          CarrierDetails.push(
            this.createCarrierDetailsObject(xitem, fedExCarrierData)
          );
        } else {
          if (this.validateRateShopCarrier(xitem, locationId)) {
            CarrierDetails.push(this.createCarrierDetailsObject(xitem, {}));
          }
        }
      });

    let freightShopPayload: any = {};

    freightShopPayload = {
      HeaderInfo: {
        FeederSystem: dashboardData?.FeederSystem ?? '',
        DocumentNumber: dashboardData?.DocumentNumber ?? '',
        DocumentType: dashboardData?.DocumentType ?? '',
        ShipDate: dashboardData?.ShipDate ?? '',
        CreatedDate: todayDate,
        ShipmentType: dashboardData?.ShipmentType ?? '',
        Location: dashboardData?.Location ?? '',
        ERP: dashboardData?.ERP ?? '',
        TotalWeight: packNowData.reduce((sum, pack) => sum + parseFloat(pack.Weight), 0).toFixed(2),
        InsuranceAmount: additionalInfoData?.InsuranceAmount ?? '',
        InsuranceCurrency: additionalInfoData?.InsuranceCurrency ?? '',
        Currency: additionalInfoData?.Currency ?? '',
        Incoterm: additionalInfoData?.IncoTerm ?? '',
        Notes: additionalInfoData?.Notes ?? '',
        Description: additionalInfoData?.Description ?? '',
        IsDutiable: IsDutiable ?? false,
        InvoiceNo: additionalInfoData?.InvoiceNo ?? '',
        SONumber: additionalInfoData?.SONo ?? '',
        PONumber: additionalInfoData?.PONo ?? '',
        // Invoices : dashboardData?.Invoices ?? '',
        // IsConsolidation : dashboardData?.IsConsolidation ?? false,
        // ConsolidationId : dashboardData?.ConsolidationId ?? false,
      },
      Shipper: {
        COMPANY: shipToFromData?.ShipFrom?.COMPANY ?? null,
        CONTACT: shipToFromData?.ShipFrom?.CONTACT ?? null,
        ADDRESS_LINE1: shipToFromData?.ShipFrom?.ADDRESS_LINE1 ?? null,
        ADDRESS_LINE2: shipToFromData?.ShipFrom?.ADDRESS_LINE2 ?? null,
        ADDRESS_LINE3: shipToFromData?.ShipFrom?.ADDRESS_LINE3 ?? null,
        CITY: shipToFromData?.ShipFrom?.CITY ?? null,
        STATE: shipToFromData?.ShipFrom?.STATE ?? null,
        ZIPCODE: shipToFromData?.ShipFrom?.ZIPCODE ?? null,
        COUNTRY: shipToFromData?.ShipFrom?.COUNTRY ?? null,
        PHONE: shipToFromData?.ShipFrom?.PHONE ?? null,
        EMAIL: shipToFromData?.ShipFrom?.EMAIL ?? null,
      },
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
        TAXID: null,
        VAT: null,
        EORI: null,
        LocationType: null,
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
        TAXID: null,
        VAT: null,
        EORI: null,
        LocationType: null,
      },
      ShipmentLevelServices: packNowData?.ShipmentLevelServices ?? {},
      id: packNowData?.id ?? 86,
      items: [],
      ShipmentSpecialServiceTyeps: packNowData?.ShipmentSpecialServiceTyeps ?? [],
      Packages:
        packNowData?.map((pkg) => ({
          ItemsInfo:
            pkg?.ItemsInfo?.map((item) => ({
              ItemNo: item?.ItemNo || item?.product || item?.ProductNo || '',
              ProductNo: item?.product || item?.ProductNo || '',
              Description: item?.description || item?.Description || '',
              IsDG: item?.isDG ?? null,
              UnitCost: item?.unitCost || item?.UnitCost || '',
              UnitWeight: item?.unitWeight || pkg?.Weight || '',
              Dimension: pkg?.dimension ?? pkg?.Dimension ?? '',
              HTSCode: item?.HTSCode ?? '',
              ECCN: item?.ECCN ?? '',
              UN: item?.UN ?? '',
              Class: item?.class || this.staticLTLClass,
              NMFC: item?.NMFC ?? '',
              Category: item?.Category ?? '',
              IsSerial: item?.IsSerial ?? null,
              IsBatch: item?.IsBatch ?? null,
              IsStackable: item?.IsStackable ?? null,
              IsActive: item?.IsActive ?? true,
              LocationId: item?.LocationId ?? '',
              id: item?.id ?? 1,
              Sno: item?.Sno ?? 1,
              Quantity: item?.Quantity || item?.totalQuantity ||  '',
              Partial: item?.Partial || item?.partialQuantity || '',
              Balance: item?.Balance || item?.balanceQuantity || '',
            })) ?? [],
          SpecialServices: pkg?.SpecialServices ?? {},
          Weightunits: pkg?.Weightunits || 'LBS',
          DimensionUnits: pkg?.DimensionUnits || 'IN' || '',
          Sno: pkg?.Sno ?? 1,
          HU: pkg?.HU ?? null,
          Weight: pkg?.Weight ?? '',
          Dimension: pkg?.dimension ?? pkg?.Dimension ?? '',
          PackageSpecialServiceTyeps: pkg?.PackageSpecialServiceTyeps ?? [],
        })) ?? [],
      InternationalDetails: {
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
        InvoiceNo: dashboardData?.DocumentNumber ?? '',
      },
    };
    console.log(freightShopPayload);
    this.isFreightShopLastCarrierCall = false;
    freightShopPayload.HeaderInfo.ShipDate = this.updateShipDate(freightShopPayload); // Assign the formatted date

    for (let i = 0; i < CarrierDetails.length; i++) {
        if (CarrierDetails[i].Carrier == 'FedEx Freight') {
          CarrierDetails[i].BillingAccount = fedExAcc;
        }
    }
    let ShipFrom = {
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
    };
    ShipFrom = { ...ShipFrom, ...shipFromAddr };
      freightShopPayload = {
        ...freightShopPayload,
        CarrierDetails: CarrierDetails,
        ShipFrom,
      };

      const sendRateRequestPromise = (payload: any) => {
        return new Promise((resolve, reject) => {
          this.shipNowService.sendFreightShopRequest(payload).subscribe({
            next: (response) => {
              if (response.status === 'Error') {
                reject('Error occurred in response.');
              } else {
                resolve(response);
              }
            },
            error: (err) => {
              reject(`Error in API call: ${err}`);
            }
          });
        });
      };

      if (this.shipment) {
       await sendRateRequestPromise(freightShopPayload)
          .then((response: any) => {
            const FreightShopResult=response?.RateServices || [];
            if (FreightShopResult?.length) {
              FreightShopResult?.forEach(item=>{
                const filteredService=this.carrierServices.find(service=> service?.CarrierName === item?.Carrier 
                  && service?.ServiceCode === item?.serviceCode);
                if(filteredService){
                  item.serviceName= filteredService?.ServiceName;
                  this.FreightShopResult.push(item)
                }
                item.transitDay=this.getTransitDays(item?.expectedDeliveryDate);
              });
            }
            if(this.FreightShopResult){
              this.isFreightShopLastCarrierCall = true;
            }

            this.updateMinFreight(); // Update minimum freight after successful response
          })
          .catch((err) => {
            setTimeout(() => {
              console.log("inside settime", this.FreightShopResult);
              this.updateMinFreight();; // Reset to 999 and fixed position
            }, 2500);
            // Handle error and still attempt to update minimum freight
            if (this.FreightShopResult.length > 0) {
                this.isFreightShopLastCarrierCall = true;

              setTimeout(() => {
                this.updateMinFreight();; // Reset to 999 and fixed position
              }, 2500);
            } else {
              // this.selectedFreightProduct = null;
              console.log('No valid freight data available to select.');
            }
          }); 
    }
  }
  minPublishedFreight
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
  validateRateShopCarrier(xitem: any, locationId?) {
    if (
      ((xitem.CarrierName == 'FedEx' || xitem.CarrierName == 'UPS' || xitem.CarrierName == 'DHL' || xitem.CarrierName == 'USPS') || (xitem.Carrier == 'FedEx' || xitem.Carrier == 'UPS' || xitem.Carrier == 'DHL' || xitem.Carrier == 'USPS')) &&
      xitem.Password &&
      xitem.UserId &&
      xitem.Account &&
      xitem.LocationId == locationId
    ) {
      return true;
    }
    if (
      (xitem.CarrierName == 'ABF' || xitem.Carrier == 'ABF') &&
      xitem.Password &&
      xitem.UserId &&
      xitem.LocationId == locationId
    ) {
      return true;
    }
    if (
      (xitem.CarrierName == 'RL' || xitem.Carrier == 'RL') &&
      xitem.AccessKey &&
      xitem.LocationId == locationId
    ) {
      return true;
    }
    if (xitem.CarrierName == 'FedEx Freight' || xitem.Carrier == 'FedEx Freight') {
      return true;
    }
    return false;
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
    this.UtilityServices.clearRateAll()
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
        'eucountrylist'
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
      InvoiceNo: dashboardData?.DocumentNumber ?? '',
      InvoiceNumber: dashboardData?.DocumentNumber ?? '',

    };
    return internationalDetails;
  }

}