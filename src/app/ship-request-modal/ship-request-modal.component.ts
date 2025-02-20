import { AfterContentInit, Component, ElementRef, Input, NgZone, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { HttpClient } from '@angular/common/http';
import { ERPSHIPService } from '../erpship.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ActivatedRoute, NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { Location, DatePipe } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { GalleriaThumbnails } from 'primeng/galleria';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { UserDataService } from '../services/user-data.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { AddressBookPopupComponent } from '../popup/address-book-popup/address-book-popup.component';
import { CookieService } from 'ngx-cookie-service';
import { v4 as uuidv4 } from 'uuid'; // If you want to use UUID
import { LoadingService } from '../services/loading-service.service';
import { BehaviorSubject, retry } from 'rxjs';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import { ShipToComponent } from '../popup/ship-to/ship-to.component';
import { LoqateService } from '../loqate.service';
import { DefaultLocationService } from '../services/defaultLocation.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ShipRequestToShipRequestModalService } from '../services/ship-now/shipRequestToShipRequestModal.service';
import { ShipmentGeneratePDFService } from '../services/shipment_generate_PDF.service';
import { ZIndexService } from '../services/zindex.service';
import { UtilityService } from '../utils/Utility';
import { SharedService } from '../services/ship-now/shared.service';
import moment from 'moment';
import Swal from 'sweetalert2';
import { TranslatePipe } from '../common/pipes/translate.pipe';
import { environment } from 'src/environments/environment';
import { PrintserviceService } from '../shared/printservice.service';
import { ConfigService } from '../services/config.service';
import { AddressService } from '../shared/address.service';

declare var Razorpay: any; // Declare Razorpay globally

export interface DropdownOption {
  label: string;
  value: any;
}

@Component({
  selector: 'ship-request-modal',
  templateUrl: './ship-request-modal.component.html',
  styleUrls: ['./ship-request-modal.component.scss'],
  providers: [MessageService, ConfirmationService, DatePipe, TranslatePipe],
})
export class ShipRequestModalComponent implements AfterContentInit {
  @ViewChild('dt1') dt: any;
  @ViewChild('dt2') addrdt: any;
  @ViewChild('fsdt') freightdt: any;
  @ViewChild('loc') loc: any;
  @ViewChild('requiredData') requiredData: any;
  @ViewChild('manifestdt') manifestdata: any;
  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(ConfirmPopupComponent) alertPopup: ConfirmPopupComponent;
  @ViewChild(AddressBookPopupComponent) addressBookpopup: AddressBookPopupComponent;
  @ViewChild('adddimension') dimensionOver: OverlayPanel;
  @ViewChild(ShipToComponent) shipToPopup: ShipToComponent;
  @ViewChild('sidebarContent', { static: false }) sidebarContent!: ElementRef;
  @Input() shipments: any[] = []; userDetails: any;
  enableDGTab: boolean = environment.enableDangerousGoods;
  // @ViewChild(AppModalComponent) appModalComponent: AppModalComponent;
  i=0;
  specialServicescheckboxes = [
    { id: 1, label: 'Signature Required', selected: false },
    { id: 2, label: 'Fragile', selected: false },
    { id: 3, label: 'Inside Pickup', selected: false },
    { id: 4, label: 'Inside Delivery', selected: false },
    { id: 5, label: 'Luxury Packing/Unboxing', selected: false },
    { id: 6, label: 'White Glove', selected: false },
    { id: 7, label: 'Customer Approval', selected: false },
    { id: 8, label: 'Non-Stackable', selected: false },
    { id: 9, label: 'Guaranteed Service', selected: false },
    { id: 10, label: 'Appointment Delivery', selected: false },
    { id: 11, label: 'Expedited Shipping', selected: false }
  ];
  
  defaultClassValue = '50';
  showOverlayPopup: boolean = false;
  formType: any;
  FreightShop_dialog: boolean = false;
  selectedFreightProduct: any = {};

  shipDate: Date;
  expDate: Date;
  expTime: Date;
  selectedConnection: any;
  searchText: string = '';
  connections: Array<any> = [
    { id: 1, name: 'd365' },
    { id: 2, name: 'Salesforce' },
    { id: 3, name: 'snowflake' },
  ];
  selectedFilter: any;
  filters: Array<any> = [
    { id: 1, name: 'Delivery Number' },
    { id: 2, name: 'Ship Request' },
    { id: 3, name: 'Sales Order' },
  ];
  inputSearch: string = '';
  states: Array<any> = [
    { label: 'Select', value: null },
    { label: 'State 1', value: 'state1' },
    { label: 'State 2', value: 'state2' },
  ];
  addressTypes: Array<any> = [
    { label: 'Residential', value: 'Residential' },
    { label: 'Commercial', value: 'Commercial' },
  ];

  requesterValues: Array<any> = [
    { label: 'Myself', value: 'Myself' },
    { label: 'On Behalf', value: 'On Behalf' },
  ];

  shipMethods = [
    { label: 'Ship Method 1', value: 'Ship Method 1' },
    { label: 'Ship Method 2', value: 'Ship Method 2' },
  ];

  serviceTypes = [
    { label: 'Service 1', value: 'Service 1' },
    { label: 'Service 2', value: 'Service 2' },
  ];

  paymentTypes = [
    { label: 'Payment 1', value: 'Payment 1' },
    { label: 'Payment 2', value: 'Payment 2' },
  ];

  costCenters = [
    { label: 'Cost Centre 1', value: 'Cost Centre 1' },
    { label: 'Cost Centre 2', value: 'Cost Centre 2' },
  ];
  isFooterButtonEnable: boolean = true;
  loadAddressbook: boolean = false;
  ItemsList = [{}];
  countries: any[] = [{}];
  selectedShipMethod: string = '';
  selectedServiceType: string = '';
  carrierId: string = '';
  accountNumber: string = '';
  selectedPaymentType: string = '';
  selectedCostCenter: string = '';
  poNo: string = '';
  invoiceNo: string = '';
  notes: string = '';

  selectedValues: string[] = [];
  AddressBook_dialog: boolean = false;

  currentAddressBlock: any;
  addressbookfilters: any[] = [];
  addressbookcols: any[] = [];
  addressbookgrid: any[] = [];

  ShipScreen: any;
  //empty model

  clearShip: any = {};
  SpecialServices: any = {
    SignatureRequired: false,
    Fragile: false,
    InsidePickup: false,
    InsideDelivery: false,
    LuxuryPackingUnboxing: false,
    WhiteGlove: false,
    WhiteGloveType: null
  };
  feedback = {
    totalFreightCost: '',
    totalPublishedFreight: '',
    totalDiscountPercentage: '',
    totalFreight: '',
    customerApprovalStatus: '',
    shipperApprovalStatus: '',
    transistDays : "",
    carrierQuoteID : ""
  };
  activeTabIndex2: any;
  shipment: any = []; //super master data
  Original_LocationMasterData: any;
  LocationMasterData: any;
  currentSelectedLocationid: any = {};
  dataSourceList: any[] = [];
  currentSelectedTableData = [];
  currentSelectedTable: any = '';
  whiteGloveOptions = [
    { label: 'Standard', value: 'Standard' },
    { label: 'Premium', value: 'Premium' }
  ];
  currentSelectedBlock: any = [];
  currentSelected_Block_Field_Name: any;
  currentSelected_Block_Name: any;
  propertyFieldSelected: boolean = false;
  currentSelctedField: any = {};
  //filters
  history_filters: any = {};

  //loading flags
  shiploading: boolean = false;
  rateloading: boolean = false;
  addressvalidationload: boolean = false;

  addressResult: any = {
    Address: {},
    CarrierDetails: {},
    VerifiedAddress: {},
  };

  //history orders
  historyOrders: any[] = [];
  Org_historyOrders: any[] = [];
  selectedHistoryOrder: any;

  //for History
  history_xfields: any[] = [];
  history_xcolumns: any[] = [];
  global_history_xcolumns: any[] = [];

  //  for Location
  xformMetaData: any;
  xfields: any[] = [];
  xcolumns: any[] = [];

  allForms: any[] = [];
  FreightShopResult: any[] = [];
  selectedHu: any;
  selectedHUItems: any[] = [];
  isDataLoaded: boolean = false;
  package: any = {};

  parameterId: any = -1;
  saveBtnFlag = true;
  //MasterData
  Master_products: any[] = [];
  Master_feederSystem: any[] = [];
  Master_orderTypes: any[] = [];
  Master_countries: any[] = [];
  Master_states: any[] = [];
  Master_cities: any[] = [];
  Master_dimensions: any[] = [];
  Master_addressBook: any[] = [];
  OrderTypes: any[] = [];
  ErpList: any[] = [];
  ShipmentTypes: any[] = [];
  isdis: boolean = false;
  rfIdShipTO: boolean = false;
  rfIdShipFrom: boolean = true;

  masterData: any;

  billingFieldsDisable: boolean = true;
  carriers: any[] = [];
  ServiceList: any[] = [];
  AccountList: any[] = [];
  carrierservices: any[] = [];
  orderTypeFilters: any;
  carrierServices: any = [];
  userContext: any;
  locationId: any;
  dimensionForm = { "LocationId": "", "Name": "", "Length": null, "Width": null, "Height": null, "Volume": null, "dimensionvalue": "", "IsActive": true, "id": null }
  dimensionNameFlag: boolean;
  selectedProductRow: any;
  docNoDisplayFlag: boolean;
  shipLabelInvalidEmail: boolean
  finalColumns: any;
  ConfigKey = 'shiprequest-items';
  addressSuggestions: any = [];
  columns = [
    // { header: "S.no", fieldName: "Sno", fieldType: "Textbox", editable: false, visible: false },
    { header: "Item No", fieldName: "ItemNo", fieldType: "Textbox", editable: true, visible: false },
    { header: "Product Code", fieldName: "ProductNo", fieldType: "Textbox", editable: true, visible: true },
    { header: "Description", fieldName: "Description", fieldType: "Textbox", editable: true, visible: true },
    { header: "Qty", fieldName: "Quantity", fieldType: "Textbox", editable: true, visible: true },
    { header: "DG", fieldName: "isDG", fieldType: "Checkbox", editable: true, visible: false, datatype: 'string' },
    { header: 'EPC-RFID No', fieldName: 'epc', fieldType: 'Textbox', editable: true, visible: true, datatype: 'text' },
    { header: "Unit Cost", fieldName: "UnitCost", fieldType: "Textbox", editable: true, visible: false },
    { header: "Unit Weight", fieldName: "UnitWeight", fieldType: "Textbox", editable: true, visible: true },
    { header: "Dimensions", fieldName: "Dimension", fieldType: "Textbox", editable: true, visible: true },
    { header: "Harmonized Code", fieldName: "HTSCode", fieldType: "Textbox", editable: true, visible: false },
    { header: "ECCN", fieldName: "ECCN", fieldType: "Textbox", editable: true, visible: false },
    // { header: "UN No", fieldName: "UN", fieldType: "Textbox", editable: true, visible: false },
    { header: "Class", fieldName: "Class", fieldType: "Textbox", editable: true, visible: false },
    { header: "NMFC", fieldName: "NMFC", fieldType: "Textbox", editable: true, visible: false },
    { header: "Category", fieldName: "Category", fieldType: "Textbox", editable: true, visible: false },
    { header: "Serial", fieldName: "IsSerial", fieldType: "Checkbox", editable: true, visible: false },
    { header: "Batch", fieldName: "IsBatch", fieldType: "Checkbox", editable: true, visible: false },
    { header: "Stackable", fieldName: "IsStackable", fieldType: "Checkbox", editable: true, visible: false },
    { header: "Country of MFR", fieldName: "CountryofMFR", fieldType: "Textbox", editable: true, visible: false },
    { header: "Currency", fieldName: "Currency", fieldType: "Textbox", editable: true, visible: false },
    { header: "License No", fieldName: "LicenseNo", fieldType: "Textbox", editable: true, visible: false },
    { header: "UOM", fieldName: "UOM", fieldType: "Textbox", editable: true, visible: false },
    { header: 'UN No', fieldName: 'UN', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Proper Shipping Name', fieldName: 'Description', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Max Quantity Per Inner Receptacle', fieldName: 'Max Quantity Per Inner Receptacle', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Hazard ID', fieldName: 'HazardId', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Unit of Measure', fieldName: 'UOM', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'ERG Guide Number', fieldName: 'ErgGuideNumber', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Hazard Class', fieldName: 'HazardClass', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Labels Required', fieldName: 'LabelsRequired', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Additional Info', fieldName: 'AdditionalInfo', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Packing Group', fieldName: 'PackingGroup', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Passenger & Cargo Max Net Qty', fieldName: 'PassengerCargoMaxNetQty', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
  ];

  productInformationcolumns = [
    // { header: "S.no", fieldName: "Sno", fieldType: "Textbox", editable: false, visible: false },
    { header: "Item No", fieldName: "ItemNo", fieldType: "Textbox", editable: true, visible: true },
    { header: "Product Code", fieldName: "ProductNo", fieldType: "Textbox", editable: true, visible: true },
    { header: "Description", fieldName: "Description", fieldType: "Textbox", editable: true, visible: true },
    { header: "Qty", fieldName: "Quantity", fieldType: "Textbox", editable: true, visible: true },
    { header: "DG", fieldName: "isDG", fieldType: "Checkbox", editable: true, visible: false, datatype: 'string' },
    { header: 'EPC-RFID No', fieldName: 'epc', fieldType: 'Textbox', editable: true, visible: true, datatype: 'text' },
    { header: "Unit Cost", fieldName: "UnitCost", fieldType: "Textbox", editable: true, visible: true },
    { header: "Unit Weight", fieldName: "UnitWeight", fieldType: "Textbox", editable: true, visible: true },
    { header: "Dimensions", fieldName: "Dimension", fieldType: "Textbox", editable: true, visible: true },
    { header: "Harmonized Code", fieldName: "HTSCode", fieldType: "Textbox", editable: true, visible: true },
    { header: "ECCN", fieldName: "ECCN", fieldType: "Textbox", editable: true, visible: true },
    { header: "UN No", fieldName: "UN", fieldType: "Textbox", editable: true, visible: true },
    { header: "Class", fieldName: "Class", fieldType: "Textbox", editable: true, visible: true },
    { header: "NMFC", fieldName: "NMFC", fieldType: "Textbox", editable: true, visible: true },
    { header: "Category", fieldName: "Category", fieldType: "Textbox", editable: true, visible: true },
    { header: "Serial", fieldName: "IsSerial", fieldType: "Checkbox", editable: true, visible: true },
    { header: "Batch", fieldName: "IsBatch", fieldType: "Checkbox", editable: true, visible: true },
    { header: "Stackable", fieldName: "IsStackable", fieldType: "Checkbox", editable: true, visible: true },
    { header: "Country of MFR", fieldName: "CountryofOrigin", fieldType: "Textbox", editable: true, visible: true },
    { header: "Currency", fieldName: "Currency", fieldType: "Textbox", editable: true, visible: true },
    { header: "License No", fieldName: "LicenseNo", fieldType: "Textbox", editable: true, visible: true },
    { header: "UOM", fieldName: "UOM", fieldType: "Textbox", editable: true, visible: true },
    { header: "View Image", fieldName: "viewimage", fieldType: "ImageUpload", editable: true, visible: true },

  ];

  dgDialogColumns = [
    {
      header: 'UN No',
      fieldName: 'UN',
    },
    {
      header: 'Proper Shipping Name',
      fieldName: 'Description',
    },
    {
      header: 'Hazard ID',
      fieldName: 'HazardId',
    },
    {
      header: 'Unit of Measure',
      fieldName: 'UOM',
    },
    {
      header: 'ERG Guide Number',
      fieldName: 'ErgGuideNumber',
    },
    {
      header: 'Hazard Class',
      fieldName: 'HazardClass',
    },
    {
      header: 'Labels Required',
      fieldName: 'LabelsRequired',
    },
    {
      header: 'Additional Info',
      fieldName: 'AdditionalInfo',
    },
    {
      header: 'Packing Group',
      fieldName: 'PackingGroup',
    },
    {
      header: 'Passenger & Cargo Max Net Qty',
      fieldName: 'PassengerCargoMaxNetQty',
    },
    {
      header: "DG",
      fieldName: 'isDG'
    }
  ];

  UON_Options = [{ label: 'Select', value: '', }, { label: 'LBS', value: 'LB' }, { label: 'KGS', value: 'KG' }];
  shipLabelConfirmPopUpVisible: boolean = false;
  shipLabelConfirmFieldsData: any = {};
  addressBook: any;
  isDisabled: boolean;
  refreshDataFlag: boolean;
  addressBookCountries: any;
  thirdPartyFlag: boolean;
  addAddressBookTitle: string;
  shipRequests: any;
  returnLabelActionCls: string = "returnLable_icon_disable";
  returnLabelChecked: boolean;
  returnLabelPopup: boolean;
  returnLabelpopUpData: any = {}
  dgGoodsDetails: any = null;
  dgGoodsDetailsBackup: any = null;
  returnLabelContactFields = [[
    {
      label: "Contact Name",
      type: "text",
      value: "",
      name: "CONTACT",
      cls: "pr-2",
      parentName: "returnLabel",
      maxlength: 35,

    },
    {
      label: "Company Name",
      name: "COMPANY",
      type: "text",
      value: "",
      parentName: "returnLabel",
      maxlength: 35,
    },

    {
      label: "Phone No",
      type: "text",
      value: "",
      name: "PHONE",
      parentName: "returnLabel",
      maxlength: 20,
    },

    {
      label: "Email",
      type: "text",
      value: "",
      name: "EMAIL",
      cls: "pr-2",
      parentName: "returnLabel",
      maxlength: 50,
    }
  ]];
  returnlableAddressFields = [[
    {
      label: "Address Line 1",
      type: "text",
      value: "",
      name: "ADDRESS_LINE1",
      cls: "AdressLine mr-2",
      parentName: "returnLabel",
      maxlength: 35,
    },
    {
      label: "Address Line 2",
      type: "text",
      value: "",
      cls: "AdressLine mr-2",
      name: "ADDRESS_LINE2",
      parentName: "returnLabel",
      maxlength: 35,
    },
    {
      label: "City",
      type: "text",
      value: "",
      name: "CITY",
      parentName: "returnLabel",
      maxlength: 15,
    },
    {
      label: "State / Province",
      type: "text",
      value: "",
      name: "STATE",
      cls: "pr-2",
      parentName: "returnLabel",
      maxlength: 3,

    },
    {
      label: "Zip / Postal Code",
      type: "text",
      value: "",
      name: "ZIPCODE",
      cls: "pr-2",
      parentName: "returnLabel",
      maxlength: 15,
    },
    {
      label: "Country",
      type: "text",
      value: "",
      name: "COUNTRY",
      parentName: "returnLabel",
      maxlength: 20,
    }
  ]]
  returnLabelReqFields: any = {
    CONTACT: 'Contact',
    PHONE: 'Phone No',
    ZIPCODE: 'Zip code',
    CITY: 'City',
    STATE: 'State / Province',
    COUNTRY: 'Country',
    ADDRESS_LINE1: 'Address Line 1',
    COMPANY: 'Company'
  };
  returnLabelpopUpSavedData: any = {};
  showSidebarOverlay: boolean;
  businessCls: boolean = false;

  activeTabIndex: number;

  shipmentTypes: any[] = [
    { label: 'Open', value: 'Open' },
    { label: 'Planning', value: 'Planning' },
    { label: 'Planned', value: 'Planned' },
    { label: 'Shipped', value: 'Shipped' },
    { label: 'Cancelled', value: 'Cancelled' },
    { label: 'Ship Request Profiles', value: 'Ship Request Profiles' },
  ];
  categoryOptions = [
    { label: 'P1 - Urgent (Same/Next Day)', value: 'P1' },
    { label: 'P2 - 2 Day Service', value: 'P2' },
    { label: 'P3 - 3 Day Service', value: 'P3' },
    { label: 'P4 - Ground (4-5 Days)', value: 'P4' }
  ];
  selectedShipmentType: string = "Open";
  serviceNames: any;
  dimensionOptionsTable: any = [];
  specialServiceData = [
    { id: 1, label: 'Signature Required', selected: false },
    { id: 2, label: 'Fragile', selected: false },
    { id: 3, label: 'Inside Pickup', selected: false },
    { id: 4, label: 'Inside Delivery', selected: false },
    { id: 5, label: 'Luxury Packing/Unboxing', selected: false },
    { id: 6, label: 'White Glove', selected: false }
  ];
  displaybuyPopup: boolean = false;
  mailService = "USPS Media Mail";
  estimatedArrival = new Date();
  shippingRate: any = "$4.63";
  loading: boolean = false;
  isFreightShippingCharges: boolean = false;
  idforHU: any;

  displayColumnConfig: boolean = false;
  displayProductDialog: boolean = false;
  selectedProduct: any = null;
  selectedRowIndex: number = -1;
  // Data for the table
  products: any[] = [{}];
  allProducts: any[] = [];
  // All available columns
  allColumns: any[] = [];
  dimensionOptions: any[] = [];
  mandatoryColumns = [
    'Product Code',
    'EPC-RFID No',
    'Description',
    'Qty',
    'Unit Weight',
    'Dimensions'
  ];
  // Columns selected by the user
  selectedColumns: string[] = [];
  selectAll: boolean = false;

  saveOptions = [
    {
      label: this.translatePipe.transform('Save and New'),
      command: () => {
        this.saveNew();
      },
    },
    {
      label: this.translatePipe.transform('Save and Close'),
      command: () => {
        this.saveClose();
      },
    },
  ];
  scrollHeight = '180px';
  carrierAccounts: any[] = [];
  loading$ = new BehaviorSubject<boolean>(false);
  shippingDocuments: any;
  displayLabel: boolean = false;
  serviceNameSummary: any;
  minPublishedFreight
  selectedFreightDataShop: any;
  Userid: any;
  Password: any;
  shipFromAddr: any;
  shipAcc = '';

  searchResults: any[] = [];
  isShippedRecord: boolean = false;
  defaultLocationId: any;
  private carrierFailed: boolean = false;
  safePdfUrl: SafeResourceUrl | null = null;
  isFreightShopLastCarrierCall: boolean;
  isFreightShopResultLoaded: boolean;
  frieghtShopParams: any = {};
  carrierServiceInputFieldFlag: boolean = false;
  matchedArray: any = [];
  unmatchedArray: any = [];
  // modalContentHtml: string;
  // showModal: boolean;

  // contentHtml: string;

  disableAllFieldsFlag: boolean = false;
  disableOrderTypeFlag: boolean = false;
  isClearButtonEnable: boolean = false;
  productSearchFilter: any;
  EuCountryList = [];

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
  freightQuoteCarrierData: any = [];
  allProductBackup: any[];
  specialServiceFlag: boolean = false;
  selectedTableType: 'product' | 'dg' | null = null; // Track selected table
  recieveRateAllColumns(rateAllData) {
    this.rateAllfinalColumns = structuredClone(rateAllData);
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
    private ngZone: NgZone,
    private loaderService: LoadingService,
    private zone: NgZone,
    private loqateService: LoqateService,
    private defaultLocationService: DefaultLocationService,
    private sanitizer: DomSanitizer,
    private ShipRequestDataConfigService: ShipRequestToShipRequestModalService,
    private shipmentGeneratePDFService: ShipmentGeneratePDFService,
    private zIndexService: ZIndexService,
    private UtilityServices: UtilityService,
    private sharedService : SharedService,
    private translatePipe : TranslatePipe,
    private printService: PrintserviceService,
    private configService : ConfigService,
    private userContexts : UserDataService,
    private http : HttpClient,
    private addressService: AddressService

  ) {
   
    // Initialize with current date
  }
  printers : any; // Array to hold the list of printers
  selectedPrinter: any = null; // To bind the selected printer
  displayDialogPrinter: boolean = false; // To control the visibility of the dialog
  freightQuoteApprover : any;
  fetchPrinters() {
    this.printService.getPrinters().subscribe(response => {
      this.printers = response.printers;
      this.displayDialogPrinter = true; // Show the dialog once the data is loaded
      console.log('Available Printers:', response.printers);
    }, error => {
      console.error('Error fetching printers:', error);
    });
  }
  selectAddress(suggestion: any) {
    if (!suggestion) {
      console.log("No address selected.");
      return;
    }
  
    console.log("Selected Suggestion:", suggestion);
  
    // Extract structured address parts
    const addressParts = suggestion.display_name.split(',').map(part => part.trim());
  
    // Determine important address elements
    const totalParts = addressParts.length;
    const extractedCountry = addressParts[totalParts - 1]; // Last part is usually the country
    const zipCode = totalParts >= 2 ? addressParts[totalParts - 2] : '';
    const state = totalParts >= 3 ? addressParts[totalParts - 3] : '';
    const city = totalParts >= 4 ? addressParts[totalParts - 4] : '';
    const addressLine2 = totalParts >= 5 ? addressParts[totalParts - 5] : '';
    
    // Address Line 1 (Excluding City, State, ZIP, and Country)
    const filteredAddressParts = addressParts.slice(0, totalParts - 5);
    const addressLine1 = filteredAddressParts.join(', '); // Join remaining parts for Address Line 1
  
    // Assign values to shipment object
    this.shipment.ShipFrom.ADDRESS_LINE1 = addressLine1 || ''; 
    this.shipment.ShipFrom.ADDRESS_LINE2 = addressLine2 || '';
    this.shipment.ShipFrom.CITY = city || '';
    this.shipment.ShipFrom.STATE = state || '';
    this.shipment.ShipFrom.ZIPCODE = zipCode || '';
  
    // Country Mapping
    const countryObject = this.countries.find(c => c.label === extractedCountry);
    this.shipment.ShipFrom.COUNTRY =countryObject?.value;
  
    console.log("Mapped Full Address:", this.shipment.ShipFrom.ADDRESS_LINE1);
    console.log("Extracted Address Line 2:", this.shipment.ShipFrom.ADDRESS_LINE2);
    console.log("Extracted City:", this.shipment.ShipFrom.CITY);
    console.log("Extracted State:", this.shipment.ShipFrom.STATE);
    console.log("Extracted ZIP:", this.shipment.ShipFrom.ZIPCODE);
    console.log("Extracted Country:", this.shipment.ShipFrom.COUNTRY);
    this.shipment.ShipTo.AddressType = "commercial"

    // Clear suggestions list
    this.addressSuggestions = [];
  }
  
  selectAddressShipTo(suggestion: any) {
    if (!suggestion) {
      console.log("No address selected.");
      return;
    }
  
    console.log("Selected Suggestion:", suggestion);
  
    // Extract structured address parts
    const addressParts = suggestion.display_name.split(',').map(part => part.trim());
  
    // Determine important address elements
    const totalParts = addressParts.length;
    const extractedCountry = addressParts[totalParts - 1]; // Last part is usually the country
    const zipCode = totalParts >= 2 ? addressParts[totalParts - 2] : '';
    const state = totalParts >= 3 ? addressParts[totalParts - 3] : '';
    const city = totalParts >= 4 ? addressParts[totalParts - 4] : '';
    const addressLine2 = totalParts >= 5 ? addressParts[totalParts - 5] : '';
    
    // Address Line 1 (Excluding City, State, ZIP, and Country)
    const filteredAddressParts = addressParts.slice(0, totalParts - 5);
    const addressLine1 = filteredAddressParts.join(', '); // Join remaining parts for Address Line 1
    const typeMapping = {
      'Residential': 'residential',
      'Commercial': 'commercial',
    };

    // Assign values to shipment object
    this.shipment.ShipTo.ADDRESS_LINE1 = addressLine1 || ''; 
    this.shipment.ShipTo.ADDRESS_LINE2 = addressLine2 || '';
    this.shipment.ShipTo.CITY = city || '';
    this.shipment.ShipTo.STATE = state || '';
    this.shipment.ShipTo.ZIPCODE = zipCode || '';
    this.shipment.ShipTo.AddressType =  typeMapping[0] || ''; 
    this.shipment.ShipTo.ADDRESS_TYPE =  "commercial"; 

    
  

    const countryObject = this.countries.find(c => c.label === extractedCountry);
    this.shipment.ShipTo.COUNTRY = countryObject?.value;
  
    console.log("Mapped Full Address:", this.shipment.ShipFrom.ADDRESS_LINE1);
    console.log("Extracted Address Line 2:", this.shipment.ShipFrom.ADDRESS_LINE2);
    console.log("Extracted City:", this.shipment.ShipFrom.CITY);
    console.log("Extracted State:", this.shipment.ShipFrom.STATE);
    console.log("Extracted ZIP:", this.shipment.ShipFrom.ZIPCODE);
    console.log("Extracted Country:", this.shipment.ShipFrom.COUNTRY);
  
    // Clear suggestions list
    this.addressSuggestions = [];
  }
  
  
  
  onAddressInput() {
    if (this.shipment.ShipFrom.ADDRESS_LINE1.length  > 3) {
      this.addressService.getAddressPredictions(this.shipment.ShipFrom.ADDRESS_LINE1).subscribe((data) => {
        this.addressSuggestions = data;
      });
    } else {
      this.addressSuggestions = [];
    }
  }

  onAddressInputShipTo() {
    if (this.shipment.ShipFrom.ADDRESS_LINE1.length  > 3) {
      this.addressService.getAddressPredictions(this.shipment.ShipFrom.ADDRESS_LINE1).subscribe((data) => {
        this.addressSuggestions = data;
      });
    } else {
      this.addressSuggestions = [];
    }
  }

  setDefaultPrinter() {
    console.log('Selected Printer:', this.selectedPrinter);
    // Store or use the selectedPrinter as the default printer
    // For example, you could save it to local storage or a global state
    this.displayDialogPrinter = false; // Close the dialog
  }
  userId : any;
  sendPrintRequest(printData: any) {
    this.printService.printDocument(printData).subscribe(response => {
      console.log('Print job sent successfully:', response);
    }, error => {
      console.error('Error during print operation:', error);
    });
  }
  PrinterSelected : any;
  ngOnInit() {
    const data = this.userContexts.getDecryptedCookie('usercontext');

    // if (!data || !data.body) {
    //   this.handleInvalidUserContext();
    //   return;
    // }

    this.userId = data.body.user_id;
    this.getColumnConfiguration();
    this.configService.getConfig().subscribe((config) => {
      // this.PrinterSelected = config.printerName;
      // console.log("outageMessage", this.PrinterSelected);
    });
    //this.fetchPrinters();
    this.freightSubmission = this.sharedService.getFreightSubmission();
    console.log('freightSubmission from service:', this.freightSubmission);
    this.sharedService.setFreightSubmission(false);
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        // Update the loader text on route change start
        this.loaderService.updateLoaderText('Please wait...');
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Optionally hide or reset loader text after navigation is complete
        this.loaderService.updateLoaderText('Please wait...');
        // You can also stop the loader here if needed
      }
    });
    this.sharedService.freightQuoteApprover.subscribe(costCenter => {
      this.freightQuoteApprover = costCenter; // Get the current value from the service
    });
    this.setScrollHeight();
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.rfIdShipFrom = true;
    this.rfIdShipTO = false;
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.userDetails = this.userdata.getDecryptedCookie('userdetails');
    // console.log("userdetails", this.userDetails);
    // console.log(this.userDetails);
    this.activeTabIndex = 1;
    this.selectedFilter = this.filters[0];
    this.resetShipment();

    this.paymentTypes = [
      { label: 'Sender', value: 'Sender' },
      { label: 'Receipient', value: 'Receipient' },
      { label: 'Third Party', value: 'THIRDPARTY' },
      { label: 'Collect', value: 'Collect' },
    ];
    this.paymentTypes.sort((a, b) => a.label.localeCompare(b.label));
    this.ShipmentTypes = [
      { label: 'Business', value: 'Business' },
      { label: 'Personal', value: 'Personal' },
      { label: 'Inter Branch', value: 'Inter Branch' },
    ];


    const payload = {
      "locationid": this.locationId,
      "formname": "shiprequest",
      "type": "modules",
      "defaultmodules": [
        "costcenter",
        "dimensions",
        "countrylist",
        "ordertypes",
        "erp",
        "location",
        'addressbook',
        "products",
        'carrierconfiguration',
        'eucountrylist',
        "defaultconfiguration"
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.defaultLocationService.setDefaultLocation(data);
      this.selectedColumns = [...this.mandatoryColumns];
      this.allProducts = data.products;
      var i = 1;
      this.allProducts.forEach((p: any) => {
        p['Sno'] = i++;
      });
      this.allProductBackup = this.allProducts;
      data['paymentTypes'] = this.paymentTypes;
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      this.LocationMasterData = data;
      // console.log("default Data", this.LocationMasterData);
      this.freightQuoteCarrierData = this.LocationMasterData.carrierconfiguration;
      // console.log("default DfreightQuoteCarrierDataata", this.freightQuoteCarrierData);

      this.costCenters = data.costcenter;
      this.dimensionOptionsTable = data.dimensions;
      this.dimensionOptionsTable.forEach(item => {
        if (item.Name && item.dimensionvalue) {
          item.diaplayValue = `${item.Name} (${item.dimensionvalue})`;
        }
      });
      const defaultDimension = {
        diaplayValue: 'Select'
      }
      const exists = this.dimensionOptionsTable.some(dimension => dimension.diaplayValue === 'Select');
      if (!exists) {
        this.dimensionOptionsTable.unshift(defaultDimension);
      }
      this.initializeLocationMasterData(data);
      this.cdr.detectChanges();
      const dtoken: any = JSON.stringify(
        JSON.parse(
          window.atob(window.sessionStorage.getItem('X-Token')!.split('.')[1])
        )
      );
      this.defaultLocationId = JSON.parse(dtoken).LocationId;
      this.shipment.HeaderInfo['Location'] = this.defaultLocationId;
      const currentDate = new Date();
      this.shipment.HeaderInfo.ShipDate = this.datePipe.transform(currentDate, 'MM/dd/yyyy') || '';
      this.shipment.CarrierDetails.CostCenter = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.CostCenter || '';
      this.shipment.HeaderInfo.FeederSystem = 'SAP ECC 6.0';
      this.shipment.HeaderInfo.DocumentType =  'Delivery Number';

      this.shipment.CarrierDetails.Carrier = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.ShipMethod || '';
      if (this.shipment?.CarrierDetails?.Carrier != '') {
        this.processChange(this.shipment.CarrierDetails.Carrier)
      }
      this.updateShipFrom();
      var cchip = JSON.stringify(this.shipment);
      this.global_history_xcolumns = this.getKeys(this.shipment);
      // console.log(this.global_history_xcolumns);

      this.clearShip = JSON.parse(cchip);
      this.parameterId = this.ShipRequestDataConfigService.getData();
      this.ShipRequestDataConfigService.clearData();
      if (this.parameterId == -2 || this.parameterId == undefined) {
        this.isDataLoaded = true;
      } else {
        this.loadShipRequest();
      }
      this.onOrderTypeChange(this.shipment?.HeaderInfo?.DocumentType);

    });
    this.loadAddressbook = true
  }
  safeAttachmentUrl: SafeResourceUrl | null = null;

  getColumnConfiguration() {
    this.xfservice.getUserProfile(this.userId).subscribe((item) => {
    console.log("item",item);
    this.PrinterSelected = item?.[0]?.details?.DefaultPrinter;
    console.log( this.PrinterSelected);
    });
  }

  isImage(url: string): boolean {
    return /\.(jpeg|jpg|gif|png|bmp|webp)$/i.test(url);
  }
  

  freightSubmission: boolean = false;
  onOrderTypeChange(event: any): void {
    const value = event?.value ?? event;
    if (value === "Freight Quote Order") {
      // Ensure the value matches an entry in costCenters
      this.shipment.CarrierDetails.CostCenter = "Warehouse Cost Center";
      this.specialServiceFlag = this.shipment?.HeaderInfo?.QuoteStatus != "Approved";
    } else {
      this.shipment.CarrierDetails.CostCenter = null; // Reset or default value
      this.specialServiceFlag = false;
    }
  
    // Debug: Verify the updated value
    console.log("Selected Cost Center:", this.shipment.CarrierDetails.CostCenter);
  }
  logChanges(index: number, selected: boolean): void {
    console.log(`Checkbox at index ${index} updated: selected = ${selected}`);
    console.log('Updated checkbox data:', this.specialServicescheckboxes[index]);
  }
  ngAfterContentInit(): void {
    this.selectMinFreightRow()
  }
  freightQuoteDataBind : any;
  openFreightSubmissionPopUp() {
    if (this.validateFormshippingLabel()) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      // console.log(this.shipment);
      if (this.freightQuoteDataBind === undefined || this.freightQuoteDataBind === null) {
        // const defaultData = {
        //   ABF: { emails: ['support@abf.com', 'sales@abf.com'], phone: '111-111-1111' },
        //   DHL: { emails: ['support@dhl.com', 'info@dhl.com'], phone: '222-222-2222' },
        //   DTDC: { emails: ['help@dtdc.com', 'contact@dtdc.com'], phone: '333-333-3333' },
        //   FedEx: { emails: ['support@fedex.com', 'info@fedex.com'], phone: '444-444-4444' },
        //   'FedEx Freight': { emails: ['freight@fedex.com', 'logistics@fedexfreight.com'], phone: '555-555-5555' },
        //   'JPMorgan Chase Internal': { emails: ['internal@jpmorgan.com'], phone: '666-666-6666' },
        //   Other: { emails: ['other@domain.com'], phone: '777-777-7777' },
        //   RL: { emails: ['contact@rl.com'], phone: '888-888-8888' },
        //   UPS: { emails: ['support@ups.com', 'info@ups.com'], phone: '999-999-9999' },
        //   USPS: { emails: ['support@usps.com', 'help@usps.com'], phone: '000-000-0000' },
        // };
        // this.freightQuoteDataBind = this.freightQuoteDataBind.map((item) => ({
        //   ...item,
        //   carrierEmail: item?.Address?.Email || '',
        //   carrierPhone: item?.Address?.Phone || '',
        // }));
        this.loadFreightQuoteCarrierData();
        // console.log('Filtered data:', this.freightQuoteDataBind);

        // console.log('Received data:', this.freightQuoteDataBind);
        // console.log("freightQuoteCarrierData", this.freightQuoteCarrierData);
      }
      // console.log('Filtered data:', this.freightQuoteDataBind);
      this.freightSubmission = true;
      console.log(this.specialServicescheckboxes)
    }

  }

  loadFreightQuoteCarrierData(){
    this.freightQuoteDataBind = this.freightQuoteCarrierData
    .filter((item: any) => item.IsFreightApproval) // Filter out items with IsFreightApproval as false
    .map((item: any) => ({
      CarrierName: item.CarrierName,
      IsFreightApproval: item.IsFreightApproval,
      carrierEmail: item?.Address?.Email || [''],
      carrierPhone: item?.Address?.Phone || '',
      totalfreightcost: item.totalfreightcost || '', // Ensure totalfreightcost exists in the item
      quoteStatus: item.quotestatus || 'Open', 
      emailStatus: "Pending", 
      customerApprovedPdfUrl : "",
      shipperApprovedPdfUrl : "",      // Default quoteStatus if not present
      feedback: this.feedback                       // Add feedback
    }));
  }

  receiveData(data: any) {
    const res = structuredClone(data)
    this.finalColumns = res.map(col => ({ ...col }));
    this.allColumns = res.map(col => ({ ...col }));

  }

  closeShipScreen(): void {
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    // this.location.back();
    this.router.navigate(['home/shiprequest']);
  }

  clearShipScreen(): void {
    this.loaderService.updateLoaderText('Please wait....');

    // Clear data
    this.returnLabelpopUpSavedData = {};
    this.returnLabelpopUpData = {};
    this.returnLabelChecked = false;
    this.returnLabelPopup = false;
    this.returnLabelActionCls = "returnLable_icon_disable";
    this.products = [{}];
    this.resetShipment();
    this.thirdPartyFlag = false;
    this.businessCls = false;
    this.showSidebarOverlay = false;
    this.isFreightShopResultLoaded = false;
    this.docNoDisplayFlag = false;
    this.saveBtnFlag = true;
    this.shipment.HeaderInfo.ShipmentType = 'Business';
    this.shipment.CarrierDetails.PaymentType = 'Sender';
    this.shipment.ShipFrom.COUNTRY = 'US';
    this.shipment.ShipTo.COUNTRY = 'US';
    this.shipment.HeaderInfo.CreatedDate = new Date();
    this.shipment.HeaderInfo.category = 'P1';
    this.shipment.HeaderInfo.Requester = 'Myself';

    this.shipment.HeaderInfo['Location'] = this.defaultLocationId;
    const currentDate = new Date();
    this.shipment.HeaderInfo.ShipDate = this.datePipe.transform(currentDate, 'MM/dd/yyyy') || '';
    this.updateShipFrom();

    // Remove "COPY-638" from the URL without reloading
    const currentUrl = window.location.href;
    const updatedUrl = currentUrl.replace(/\/COPY-\d+/, ''); // Adjust regex if the pattern changes
    window.history.replaceState({}, '', updatedUrl);
    this.ServiceList = [];
    this.shipment.CarrierDetails.CostCenter = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.CostCenter || '';
    this.shipment.HeaderInfo.FeederSystem = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.ConnectTo || 'Ship Request / Label';
    this.shipment.HeaderInfo.DocumentType =  'Delivery Number';
    this.shipment.CarrierDetails.Carrier = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.ShipMethod || '';
    if (this.shipment?.CarrierDetails?.Carrier != '') {
      this.processChange(this.shipment.CarrierDetails.Carrier)
    }
    this.disableAllFieldsFlag = false;
    this.disableOrderTypeFlag = false;
    this.shipment.CarrierDetails.CostCenter = null; // Reset or default value
    this.specialServiceFlag = false;
    this.specialServicescheckboxes.forEach(item=>{
      item.selected = false;
    });
  }

  // Filtered shipments based on selectedShipmentType, sorted by ShipDate, and limited to the top 20 recent
  get filteredShipments() {
    return this.shipments
      .filter(
        (shipment) =>
          shipment &&
          shipment.details &&
          shipment.details.HeaderInfo.Status == this.selectedShipmentType
      )
      .sort(
        (a, b) =>
          new Date(b.details.HeaderInfo.ShipDate).getTime() -
          new Date(a.details.HeaderInfo.ShipDate).getTime()
      )
      .slice(0, 20); // Get only the top 20 recent shipments
  }

  getTimelineData(): void {
    try {
      const payload = {
        "user_id": this.userContext.body.user_id,
        "filters":
        {
          "status": 'Open',
          "locationid": this.locationId
        }
      }
      this.shipNowService.getHistoryData(payload).toPromise()
        .then(data => {
          this.shipments = data;

          // this.connections = data.erp;
          // this.filters = data.ordertypes;
        })
        .catch((error) => {
        });
    } catch (error) {
    }
  }

  initializeLocationMasterData(data) {
    this.addressBookCountries = this.LocationMasterData.countrylist
    this.countries = this.LocationMasterData.countrylist.map((item: any) => ({
      label: item.name,
      value: item.code,
      currency: item.currency,
    }));
    const defaultCountry = {
      label: 'Select',
      value: '',
      currency: '',
    };
    this.countries.sort((a, b) => a.label.localeCompare(b.label));
    this.countries.unshift(defaultCountry);
    this.carriers = this.LocationMasterData.carrierconfiguration
      .filter(
        (item: any) => this.LocationMasterData.xLocationId === item.LocationId
      )
      .map((item: any) => ({
        label: item.CarrierName,
        value: item.CarrierName,
        LocationId: item.LocationId,
      }));
    const defaultCarrier = {
      label: 'Select',
      value: '',
      LocationId: '',
    };

    this.LocationMasterData.carrierconfiguration.forEach(item => {
      this.carrierAccounts.push({
        "LocationId": item?.LocationId,
        "CarrierName": item?.CarrierName,
        "RateShop": item?.RateShop,
        "Account": item?.Account || '',
        "UserId": item?.UserId || '',
        "Password": item?.Password || '',
        "AccessKey": item?.AccessKey || '',
        "IsActive": true,
        "id": ''
      })
      item.carrierServices.forEach(service => {
        service.CarrierName = item?.CarrierName
      });
      this.carrierServices = [...this.carrierServices, ...item.carrierServices.filter(service => service.IsActive)]
    }
    )
    // Add the default carrier to the beginning of the list
    this.carriers.sort((a, b) => a.label.localeCompare(b.label));
    this.carriers.unshift(defaultCarrier);

    this.OrderTypes = this.LocationMasterData.ordertypes
      .filter(
        (item: any) => this.LocationMasterData.xLocationId === item.LocationId
      )
      .map((item: any) => ({
        label: item.Name,
        value: item.Name,
      }));
    this.OrderTypes.sort((a, b) => a.label.localeCompare(b.label));
    this.ErpList = this.LocationMasterData.erp
      .filter(
        (item: any) => this.LocationMasterData.xLocationId === item.LocationId
      )
      .map((item: any) => ({
        label: item.Name,
        value: item.Name,
      }));
    // const defaultErp = {
    //   label: 'Manual',
    //   value: 'Manual',
    // };
    // Add the default defaultErp to the beginning of the list
    // this.ErpList.unshift(defaultErp);
    this.ErpList.sort((a, b) => a.label.localeCompare(b.label));
    this.dimensionOptions = this.LocationMasterData.dimensions
      .filter(
        (item: any) => this.LocationMasterData.xLocationId === item.LocationId
      )
    // .map((item: any) => ({
    //   label: item.Name,
    //   value: item.Name,
    // }));
    this.dimensionOptions.forEach(item => {
      item.diaplayValue = `${item.Name} (${item.dimensionvalue})`;
    });
    // // console.log("Received Local Master Data & Location id is : " + this.currentSelectedLocationid)
    this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
    this.EuCountryList = this.Original_LocationMasterData.eucountrylist.map(item => item.code)

    let rowdata = this.Original_LocationMasterData.location.filter(
      (item: any) => item.LocationId == data['xLocationId']
    );
    this.currentSelectedLocationid = rowdata[0];
    Object.keys(this.Original_LocationMasterData).forEach((keyName) => {
      let keydata: any = {};
      keydata['name'] = keyName;
      this.dataSourceList.push(keydata);
    });

    this.xfields =
      this.Original_LocationMasterData.LocationTemplate?.[0].details.fields;
    this.xcolumns = [];
    this.xfields?.forEach((item) => {
      this.xcolumns.push(item.fieldName);
    });

    //for historytemplates
    this.history_xfields = this.LocationMasterData['HistoryTable']?.[0].details;
    this.history_xfields?.forEach((xitem) => {
      xitem.fields.forEach((field: any) => {
        this.history_xcolumns.push(xitem.fieldHeader + '.' + field.fieldName);
      });
    });
    //screen templates
    this.ShipScreen = this.LocationMasterData['ShipScreenTemplate']?.[0].details;
    this.package['ItemsInfo'] = [];
    this.package['SpecialServices'] = {};

    this.package['Weightunits'] = this.currentSelectedLocationid['weightunit'];
    this.package['DimensionUnits'] =
      this.currentSelectedLocationid['dimensionunit'];
    // this.shipment.HeaderInfo.ShipDate = new Date();
    this.shipment.HeaderInfo.ShipmentType = 'Business';
    this.shipment.HeaderInfo.FeederSystem = 'Ship Request / Label';
    this.shipment.HeaderInfo.DocumentType = "Delivery Number";
    this.shipment.CarrierDetails.PaymentType = 'Sender';
    this.shipment.ShipFrom.COUNTRY = 'US';
    this.shipment.ShipTo.COUNTRY = 'US';
    this.shipment.HeaderInfo.CreatedDate = new Date();
    this.shipment.HeaderInfo.category = 'P1';
    this.shipment.HeaderInfo.Requester = 'Myself';
    this.cdr.detectChanges();
  }

  clear() {
    this.shipment = this.clearShip;
    const currentDate = new Date();
    this.shipment.HeaderInfo.ShipDate = this.datePipe.transform(currentDate, 'MM/dd/yyyy') || '';
    this.shipment.HeaderInfo.CreatedDate = new Date();

    this.isdis = false;
  }

  updateShipFrom() {
    let rowdata = this.Original_LocationMasterData.location.filter(
      (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
    );
    //// console.log('ROW DATA IS: ' + JSON.stringify(rowdata));
    this.currentSelectedLocationid = rowdata[0];
    //// console.log('Selected Location Is : ' + JSON.stringify(this.currentSelectedLocationid) + ' ---------> ' + this.currentSelectedLocationid.weightunit)
    this.package['Weightunits'] = this.currentSelectedLocationid['weightunit'];
    this.package['DimensionUnits'] =
      this.currentSelectedLocationid['dimensionunit'];
    this.shipment.ShipFrom.COMPANY = rowdata[0].LocationName;
    this.shipment.ShipFrom.CONTACT = rowdata[0].Contact;
    this.shipment.ShipFrom.ADDRESS_LINE1 = rowdata[0].AddressLine1;
    // console.log(" this.shipment.ShipFrom.ADDRESS_LINE1", this.shipment.ShipFrom.ADDRESS_LINE1);
    this.shipment.ShipFrom.ADDRESS_LINE2 = rowdata[0].AddressLine2;
    this.shipment.ShipFrom.CITY = rowdata[0].City;
    this.shipment.ShipFrom.STATE = rowdata[0].State;
    this.shipment.ShipFrom.ZIPCODE = rowdata[0].ZipCode;
    this.shipment.ShipFrom.COUNTRY = rowdata[0].Country;
    this.shipment.ShipFrom.PHONE = rowdata[0].Phone;
    this.shipment.ShipFrom.EMAIL = rowdata[0].Email;

    this.shipment.Shipper.COMPANY = rowdata[0].LocationName;
    this.shipment.Shipper.CONTACT = rowdata[0].Contact;
    this.shipment.Shipper.ADDRESS_LINE1 = rowdata[0].AddressLine1;
    this.shipment.Shipper.ADDRESS_LINE2 = rowdata[0].AddressLine2;
    this.shipment.Shipper.CITY = rowdata[0].City;
    this.shipment.Shipper.STATE = rowdata[0].State;
    this.shipment.Shipper.ZIPCODE = rowdata[0].ZipCode;
    this.shipment.Shipper.COUNTRY = rowdata[0].Country;
    this.shipment.Shipper.PHONE = rowdata[0].Phone;
    this.shipment.Shipper.EMAIL = rowdata[0].Email;
    this.LocationMasterData.dimensions =
      this.Original_LocationMasterData.dimensions.filter(
        (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
      );
    this.LocationMasterData.erp = this.Original_LocationMasterData.erp.filter(
      (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
    );
    this.LocationMasterData.ordertypes =
      this.Original_LocationMasterData.ordertypes.filter(
        (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
      );
  }

  //COUNTRY CHNAGE START
  changeCountry(event: any): void {
    // console.log(event.value);
    //to get all countries
    this.xfservice
      .getMasterCountries("country_code='" + event.value + "'")
      .subscribe((data) => {
        this.Master_states = data;
        // console.log(this.Master_countries);
      });
  }

  //COUNTRY CHANGE END
  processChange(value: any) {
    this.shipment.CarrierDetails.ServiceName = null;
    if (value) {
      if (!this.shipment.CarrierDetails.PaymentType) {
        this.shipment.CarrierDetails.PaymentType = 'Sender';
      }
      // console.log(this.LocationMasterData.carrierconfiguration)
      const filterCarrier = this.LocationMasterData.carrierconfiguration.find(item => item.CarrierName == value
        && item.LocationId == this.currentSelectedLocationid['LocationId']
      )
      this.shipment.CarrierDetails.CarrierType = filterCarrier?.CarrierType || '';
      this.shipment.CarrierDetails.ShippingAccount = filterCarrier?.Account || '';
      this.shipment.CarrierDetails.UserId = filterCarrier?.UserId || '';
      this.shipment.CarrierDetails.Password = filterCarrier?.Password || '';
      this.shipment.CarrierDetails.AccessKey = filterCarrier?.AccessKey || '';
      this.shipment.CarrierDetails.ConnectionType = filterCarrier?.ConnectionType || '';
      this.shipment.CarrierDetails.CostCenterName = filterCarrier?.CostCenterName || '';
      this.shipment.CarrierDetails.ShipURL = filterCarrier?.ShipURL || '';
      this.shipment.CarrierDetails.TrackURL = filterCarrier?.TrackURL || '';
      this.shipment.CarrierDetails.RateURL = filterCarrier?.RateURL || '';
      this.shipment.CarrierDetails.ShipToCountry = filterCarrier?.ShipToCountry || '';
      this.shipment.CarrierDetails.VoidURL = filterCarrier?.VoidURL || '';
      this.shipment.CarrierDetails.ShipfromCountry = filterCarrier?.ShipfromCountry || '';
      this.shipment.CarrierDetails.ERPCarrierID = filterCarrier?.ERPCarrierID || '';
      this.shipment.CarrierDetails.LocationId = filterCarrier?.LocationId || '';
      this.shipment.CarrierDetails.MeterId = filterCarrier?.MeterId || '';

      if (filterCarrier?.carrierServices) {
        this.ServiceList = filterCarrier?.carrierServices.filter(service => service.IsActive);

        const defaultcarrierservices = {
          ServiceName: 'Select',
          ServiceCode: '',
          ServiceCoverage: '',
        };
        // Add the default defaultCountry to the beginning of the list
        this.ServiceList.sort((a, b) => a.ServiceName.localeCompare(b.ServiceName));
        this.ServiceList.unshift(defaultcarrierservices);
        // // console.log(this.ServiceList)
      }

      if (this.shipment.CarrierDetails.PaymentType === "THIRDPARTY" || this.shipment.CarrierDetails.PaymentType === "Receipient") {
        this.thirdPartyFlag = true;
      }
      else {
        this.thirdPartyFlag = false;
      }
      if (this.thirdPartyFlag && this.shipment.CarrierDetails?.Carrier === 'UPS') {
        if (!this.shipment.CarrierDetails.BillingZipCode) {
          this.shipment.CarrierDetails.BillingZipCode = '55441';
        }
        if (!this.shipment.CarrierDetails.BillingCountry) {
          this.shipment.CarrierDetails.BillingCountry = 'US';
        }
        if (!this.shipment.CarrierDetails.BillingAccount) {
          this.shipment.CarrierDetails.BillingAccount = '563260';
        }
      } else {
        this.shipment.CarrierDetails.BillingAccount = '';
        this.shipment.CarrierDetails.BillingZipCode = '';
        this.shipment.CarrierDetails.BillingCountry = '';

      }
      if (this.shipment.CarrierDetails?.CarrierType.toLowerCase() == 'other') {
        this.carrierServiceInputFieldFlag = true;
      } else {
        this.carrierServiceInputFieldFlag = false;
      }
      
    }
  }

  //Save Ship Request Start
  validateFormshippingLabel() {
    if (!this.shipment.HeaderInfo.DocumentType) {
      this.showError('Order Type is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.CONTACT) {
      this.showError('Ship From Contact Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.COMPANY) {
      this.showError('Ship From Company Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }

    if (!this.shipment.ShipFrom.ADDRESS_LINE1) {
      this.showError('Ship From Address Line 1 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.ADDRESS_LINE2) {
      this.showError('Ship From Address Line 2 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.CITY) {
      this.showError('Ship From City is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.STATE) {
      this.showError('Ship From State / Province is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.ZIPCODE) {
      this.showError('Ship From Zip / Postal Code is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.COUNTRY) {
      this.showError('Ship From Country is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.PHONE) {
      this.showError('Ship From Phone No is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.EMAIL) {
      this.showError('Ship From Email is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.CONTACT) {
      this.showError('Contact Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.COMPANY) {
      this.showError('Company Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }

    if (!this.shipment.ShipTo.ADDRESS_LINE1) {
      this.showError('Address Line 1 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.ADDRESS_LINE2) {
      this.showError('Address Line 2 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.CITY) {
      this.showError('City is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.STATE) {
      this.showError('State / Province is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.ZIPCODE) {
      this.showError('State / Province is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.COUNTRY) {
      this.showError('Country is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.PHONE) {
      this.showError('Phone No is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.EMAIL) {
      this.showError('Email is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    // if (!this.shipment.CarrierDetails.Carrier) {
    //   this.showError('Ship Method is required.');
    //   return false;
    // }
    // if (!this.shipment.CarrierDetails.ServiceName) {
    //   this.showError('Service Type is required.');
    //   return false;
    // }
    // If all fields are valid
    let isValid = this.validateProducts();
    if (!isValid) {

      return false;

    }
    // this.showSuccess('All fields are valid.');

    return true;
  }

  validateForm(type) {
    if (!this.shipment.HeaderInfo.DocumentType) {
      this.showError('Order Type is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.CONTACT) {
      this.showError('Ship From Contact Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.COMPANY) {
      this.showError('Ship From Company Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }

    if (!this.shipment.ShipFrom.ADDRESS_LINE1) {
      this.showError('Ship From Address Line 1 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.ADDRESS_LINE2) {
      this.showError('Ship From Address Line 2 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.CITY) {
      this.showError('Ship From City is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.STATE) {
      this.showError('Ship From State / Province is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.ZIPCODE) {
      this.showError('Ship From Zip / Postal Code is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.COUNTRY) {
      this.showError('Ship From Country is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.PHONE) {
      this.showError('Ship From Phone No is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipFrom.EMAIL) {
      this.showError('Ship From Email is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.CONTACT) {
      this.showError('Contact Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.COMPANY) {
      this.showError('Company Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }

    if (!this.shipment.ShipTo.ADDRESS_LINE1) {
      this.showError('Address Line 1 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.ADDRESS_LINE2) {
      this.showError('Address Line 2 is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.CITY) {
      this.showError('City is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.STATE) {
      this.showError('State / Province is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.ZIPCODE) {
      this.showError('Zip / Postal Code is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.COUNTRY) {
      this.showError('Country is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.PHONE) {
      this.showError('Phone No is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.ShipTo.EMAIL) {
      this.showError('Email is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment?.CarrierDetails?.Carrier && type == 'shipNow') {
      this.showError('Ship Method is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    if (!this.shipment.CarrierDetails.ServiceName?.trim() && type == 'shipNow') {
      this.showError('Service Name is required.');
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      return false;
    }
    // If all fields are valid
    let isValid = this.validateProducts();
    if (!isValid) {
      return false;
    }
    // this.showSuccess('All fields are valid.');
    return true;
  }

  validateProducts(): boolean {
    let hasAtLeastOneCompleteRow = false;

    for (const [index, product] of this.products.entries()) {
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
          this.showError(`Product Code is required at row ${index + 1}.`);
          return false;
        }
        if (!product.Description) {
          this.showError(`Description is required at row ${index + 1}.`);
          return false;
        }
        if (!product.Quantity) {
          this.showError(`Quantity is required at row ${index + 1}.`);
          return false;
        }
        if (!product.UnitWeight) {
          this.showError(`Unit Weight is required at row ${index + 1}.`);
          return false;
        }
      }
    }

    // If no complete row was found, show an error
    if (!hasAtLeastOneCompleteRow) {
      this.loaderService.updateLoaderText(
        'Please wait....'
      );
      this.showError(
        'At least one row must have all required fields (Product Code,Product Description, Quantity, Unit Weight).'
      );
      return false;
    }

    // If validation passes, return true
    return true;
  }

  showError(detail: string) {
    // this.messageService.add({
    //   key: 'tc',
    //   severity: 'error',
    //   summary: 'Validation Error',
    //   detail,
    // });
    this.warningPopup.showWarning(detail);
  }

  showSuccess(detail: string) {
    // this.messageService.add({
    //   key: 'tc',
    //   severity: 'success',
    //   summary: 'Success',
    //   detail,
    // });
    // this.warningPopup.showWarning(detail);
  }

  showDialog() {
    this.displaybuyPopup = true;
    this.showSidebarOverlay = true;
  }

  print() {
    if (this.sidebarContent) {
      const printContents = this.sidebarContent.nativeElement.innerHTML;
      const printWindow = window.open('', '_blank', 'width=800,height=600');

      if (printWindow) {
        printWindow.document.write(`
              <html>
                <head>
                  <title>Print Sidebar</title>
                  <style>
                    body { font-family: 'Arial', sans-serif; }
                    @media print {
                      body * {
                        visibility: hidden;
                      }
                      #printArea, #printArea * {
                        visibility: visible;
                      }
                      #printArea {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                      }
                    }
                  </style>
                </head>
                <body>
                  <div id="printArea">${printContents}</div>
                </body>
              </html>
            `);

        printWindow.document.close(); // Necessary for IE >= 10
        printWindow.focus(); // Necessary for IE >= 10

        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500); // Adjust delay as necessary to ensure rendering
      } else {
        // console.error('Failed to open print window');
      }
    } else {
      // console.error('Sidebar content is not available');
    }
  }

  clicktype: number;
  shippingRates() {
    this.clicktype = 1;
    this.isFreightShippingCharges = true;
    // console.log(this.shipment.HeaderInfo.ShipmentType);
    this.loaderService.updateLoaderText(
      'Getting Shipping rates.\nWe’re finding the best rates based on your requirements'
    );

    if (this.validateFormshippingLabel()) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      const shipFromCountry = this.shipment.ShipFrom.COUNTRY;
      const shipToCountry = this.shipment.ShipTo.COUNTRY;
      this.shipment.HeaderInfo.IsDutiable = !(this.EuCountryList.includes(shipFromCountry) && this.EuCountryList.includes(shipToCountry)) && shipFromCountry != shipToCountry;
      if (this.shipment.HeaderInfo.IsDutiable) {
        if (!this.validateInternationalForm(this.shipment.Items)) {
          return
        };
      }
      // console.log(this.shipment);
      this.packAllItems(this.shipment, "shippingRates");
    }
  }

  shippingRatesFreight() {
    this.clicktype = 0;
    this.loaderService.updateLoaderText(
      'Getting Shipping rates.\nWe’re finding the best rates based on your requirements'
    );

    if (this.validateFormshippingLabel()) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      // console.log(this.shipment);
      this.packAllItems(this.shipment, "shippingRates");
    }
  }

  packAllItems(shipmentData, type: any): boolean {
    // console.log(type);
    this.shipment.Packages = []

    if (!this.validateProducts()) {
      return false;
    }
    // Prepare the payload
    const filterProducts = this.products
      .filter(product =>
        (product?.ProductNo || product?.ItemNo) &&
        product?.Description
      )
    let totalWeight = 0;
    filterProducts.forEach(product => {
      const quantity = parseInt(product.Quantity);
      const unitWeight = parseFloat(product.UnitWeight);
      if (quantity > 0 && unitWeight > 0) {
        totalWeight += quantity * unitWeight;
      }
    })
    const payload = {
      ItemsInfo: filterProducts.map(product => ({
        ...product,
        partialQuantity: 0,
        balanceQuantity: 0
      })),
      SpecialServices: {},
      Weight: totalWeight.toFixed(2),
      Weightunits: "LB", // Set the total weight, rounded to 2 decimal places // Use dimension units from the first product
      id: this.idforHU,
      IsInternal: true,
    };
    // console.log(payload);
    this.shipNowService.packAllItems(payload).subscribe(async (response) => {
      // console.log(response);
      let res = response;
      if (res && res.ItemsInfo) {
        // Mapping ItemsInfo from response to package structure
        const newPackages = [{
          ItemsInfo: res.ItemsInfo.map(item => ({
            ItemNo: item?.ItemNo || '',
            ProductNo: item?.ProductNo || '',
            Description: item?.Description || '',
            IsDG: false,
            UnitCost: item?.UnitCost || '',  // Map UnitCost if needed
            UnitWeight: item?.UnitWeight || '',
            Dimension: item?.Dimension === 'Select' ? '' : (item.Dimension?.match(/\(([^)]+)\)/)?.[1] || item.Dimension),
            HTSCode: item?.HTSCode || '',
            ECCN: item?.ECCN || '',
            UN: '',
            Class: this.defaultClassValue || '',
            NMFC: '',
            Category: '',
            IsSerial: null,
            IsBatch: null,
            IsStackable: null,
            IsActive: true,
            LocationId: '',
            id: item?.id || 1,
            Sno: 1,
            Quantity: item?.Quantity || '',
            Partial: item?.Quantity || '',
            Balance: 0,
            CountryofMFR: item?.CountryofMFR || '',
            Currency: item?.Currency || '',
            LicenseNo: item?.LicenseNo || '',
            UOM: item?.UOM || '',
          })),
          SpecialServices: {},  // Retain special services if needed
          Weightunits: res.Weightunits || '',
          DimensionUnits: res.DimensionUnits || '',
          Sno: 1,  // Adjust as needed
          HU: res.HU,
          Weight: res.Weight ? res.Weight.toString() : '0',
          Dimension: res.ItemsInfo?.[0]?.Dimension === 'Select' ? '' : res.ItemsInfo?.[0]?.Dimension?.match(/\(([^)]+)\)/)?.[1] || res.ItemsInfo?.[0]?.Dimension,
          PackageSpecialServiceTyeps: []
        }];

        // Copying current shipment data
        // console.log(shipmentData);
        // console.log("newPackages", newPackages);

        // Append the new packages to the existing Packages
        shipmentData.Packages = newPackages; // Keep only the first package

        // Ensure Items (products) stay the same unless specifically updated
        delete shipmentData.Items;
        // console.log('Updated Shipment Data:', this.shipment);
        // Call BookShipment as before
        //  this.makeAPIcallFeight(this.shipment)
        this.mapInternationDetails();

        // console.log(this.shipment);
        if (type === "SaveAndShip") {
          this.updateShipmentNotes("Items are packed sucessfully");
          this.makeDirectAPICall(this.shipment, this.shipment.HeaderInfo.DocumentNumber);
        }
        else if (type === "shippingRates") {
          this.frieghtShopParams = {
            locationId: this.locationId,
            carrierAccounts: this.LocationMasterData?.carrierconfiguration,
            shipment: this.shipment,
          };
          this.isFreightShopLastCarrierCall = false;
          await this.UtilityServices.makeFreightShopAPICall(this.frieghtShopParams).then(rateAllrResponse => {
            this.FreightShopResult = rateAllrResponse?.FreightShopResult || [];
            this.isFreightShopLastCarrierCall = rateAllrResponse.isFreightShopLastCarrierCall;
            this.updateMinFreight();
            if (this.FreightShopResult.length == 0) {
              this.warningPopup.showWarning('No shipping rates available for the provided details.');
            }
          });
        }
        else if (type === 'packall') {
          this.updateShipmentNotes("Items are packed sucessfully");
          this.makeShipRequestUpdateCall();
        }
        else {
          this.makeAPICall(this.shipment, this.shipment.HeaderInfo.DocumentNumber);
        }
      }
      // Show success toast
      //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
    }, (error) => {
      // Show error toast
    });
    return true;

  }
  isFreightShopLastCarrierCal(decision) {
    this.isFreightShopLastCarrierCall = decision;
  }

  Save(type: any): void {
    // const isValid = this.validateProducts();
    if (Object.keys(this.returnLabelpopUpSavedData).length && this.returnLabelChecked) {
      this.shipment.ShipFrom = { ...this.returnLabelpopUpSavedData };
      this.shipment.ShipmentSpecialServiceTypes = ["RETURN"];
      this.shipment.ShipmentLevelSpecialServices = {
        "RETURN_SHIPMENT_merchantPhoneNumber": "9999999999",
        "RETURN_SHIPMENT_allowedSpecialService": "SATURDAY_DELIVERY",
        "RETURN_SHIPMENT_reason": "111",
        "RETURN_SHIPMENT_shipDatestamp": "111",
        "RETURN_SHIPMENT_trackingNumber": "",
        "RETURN_SHIPMENT_returnType": "PRINT_RETURN_LABEL"
      };
    }
    if (this.validateForm('save')) {
      this.shipment.Items = [];
      this.products.forEach(product => {
        if (product.ProductNo) {
          const mapped_product = {
            ItemNo: product?.ItemNo || '',
            ProductNo: product?.ProductNo || '',
            Description: product?.Description || '',
            IsDG: product?.IsDG || '',
            UnitCost: product?.UnitCost || "",
            UnitWeight: product?.UnitWeight,
            HTSCode: product?.HTSCode || "",
            ECCN: product?.ECCN || '',
            UN: product?.UN || '',
            Class: product?.Class || this.defaultClassValue,
            NMFC: product?.NMFC || '',
            Category: product?.Category || '',
            IsSerial: product?.IsSerial || '',
            IsBatch: product?.IsBatch || '',
            IsStackable: product?.IsStackable || '',
            IsActive: product?.IsActive || '',
            LocationId: product?.LocationId || '',
            Sno: product?.Sno || '',
            Quantity: product?.Quantity || '',
            Partial: Number(product?.Quantity) || '',
            Balance: product?.Balance || '',
            UOM: product?.UOM || '',
            Harmonized: product.HTSCode || "",
            LicenseNo: product?.LicenseNo || "",
            CountryofMFR: product?.CountryofMFR || "",
            Currency: product?.Currency || "",
            epc: product?.epc || "",
            Dimension: product?.Dimension === 'Select' ? '' : (product.Dimension?.match(/\(([^)]+)\)/)?.[1] || product.Dimension) || ''
          }
          this.shipment.Items.push(mapped_product)
        }
      })
      this.shipment.HeaderInfo.Status = 'Open';
      this.shipment.HeaderInfo.CreatedUser = this.userContext.body.user_id;
      this.shipment.HeaderInfo.ShipDate = this.updateShipDate(this.shipment); // Assign the formatted date
      if (type === 'save' || type === 'save&close') {
        if (this.shipment.Packages && this.shipment.Packages.length > 0) {
          this.shipment.Packages = [];
          this.packAllItems(this.shipment, 'packall');
          this.shipment.Items = [];
        } else {
          this.makeShipRequestUpdateCall();
        }
        if(type == 'save&close'){
          this.closeShipScreen();
        }
      }
      else {
        // console.log(this.shipment);
        this.displaybuyPopup = true;
        this.showSidebarOverlay = true;
      }
    }
    
  }

  confirmDelete(rowIndex: number) {
    this.alertPopup.showConfirm('Are you sure you want to delete this record?',
      () => {
        this.deleteProduct(rowIndex);
      },
      () => {

      }
    );
  }

  deleteProduct(rowIndex: number) {
    this.products.splice(rowIndex, 1);

    if (this.products.length === 0) {
      this.selectedTableType = null;
    }
    // this.messageService.add({
    //   severity: 'info',
    //   summary: 'Confirmed',
    //   detail: 'Product deleted',
    // });
  }

  // Save Ship Request end
  getKeys(obj: any): string[] {
    const keys: string[] = [];
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        keys.push(key);
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          const nestedKeys = this.getKeys(obj[key]);
          keys.push(...nestedKeys.map((nestedKey) => `${key}.${nestedKey}`));
        }
      }
    }
    return keys;
  }

  applyFilterGlobal_Address($event: any, stringVal: any): void {
    this.addrdt.filterGlobal(
      ($event.target as HTMLInputElement).value,
      stringVal
    );
  }

  assignAddress(data: any): void {
    this.shipment[this.currentAddressBlock].COMPANY = data.COMPANY;
    this.shipment[this.currentAddressBlock].CONTACT = data.CONTACT;
    this.shipment[this.currentAddressBlock].ADDRESS_LINE1 = data.ADDRESS_LINE1;
    this.shipment[this.currentAddressBlock].ADDRESS_LINE2 = data.ADDRESS_LINE2;
    this.shipment[this.currentAddressBlock].CITY = data.CITY;
    this.shipment[this.currentAddressBlock].STATE = data.STATE;
    this.shipment[this.currentAddressBlock].ZIPCODE = data.ZIPCODE;
    this.shipment[this.currentAddressBlock].COUNTRY = data.COUNTRY;
    this.shipment[this.currentAddressBlock].PHONE = data.PHONE;
    this.shipment[this.currentAddressBlock].EMAIL = data.EMAIL;
    this.AddressBook_dialog = false;
  }

  handleLocationChange(event: any) {
    // console.log('handleLocationChange', event);
  }

  handleDeliveryChange(event: any) {
    // console.log('handleDeliveryChange', event);
  }

  isColumnVisible(fieldName: string): boolean {
    const column = this.finalColumns.find(col => col.fieldName === fieldName);
    return column ? column.visible : false;
  }

  isColAvailable(val: any): boolean {
    const isAvailable = !this.finalColumns.includes(
      val.fieldName.toLowerCase()
    );
    return isAvailable;
  }

  // Toggle column visibility when a checkbox is clicked
  toggleColumnVisibility(columnName: string, isVisible: boolean): void {
    if (this.mandatoryColumns.includes(columnName.toLowerCase())) {
      return; // Prevent toggling mandatory columns
    }

    if (isVisible) {
      this.selectedColumns.push(columnName.toLowerCase());
    } else {
      this.selectedColumns = this.selectedColumns.filter(
        (col) => col !== columnName.toLowerCase()
      );
    }
  }

  applyColumnConfiguration(): void {
    this.selectedColumns = [
      ...new Set([...this.mandatoryColumns, ...this.selectedColumns]),
    ];
    this.displayColumnConfig = false;
  }

  openProductDialog(): void {
    // this.selectedRowIndex = rowIndex;
    this.displayProductDialog = true;

    const dgPayload = {
      filters: {
        locationid: JSON.parse(this.cookieService.get('role'))?.LocationId,
        rowstart: 0,
        rowend: 50,
      },
    };

    this.xfservice.getMasters('dangerousgoods', dgPayload).subscribe((response) => {
      if (response?.data?.length > 0) {
        this.dgGoodsDetails = response.data.map((item: any) => item.details);
        this.dgGoodsDetailsBackup = [...this.dgGoodsDetails];  // Backup DG data
        this.cdr.detectChanges()
        // this.updateDisplayedData('dg'); 
        // this.receiveData(this.dgGoodsDetails)
      }
    })
  }

  

  selectProduct(product: any): void {

    if (this.selectedTableType === 'dg') {
      this.warningPopup.showWarning('You can not combine DG package with non DG package.');
      return;
    }
  
    this.selectedTableType = 'product'; // Lock selection to product table


    const emptyRowIndex = this.products.findIndex(
      (row) =>
        !row.ProductNo &&
        !row.Description &&
        !row.Quantity &&
        !row.UnitWeight &&
        !row.Dimension // Adjust these fields based on your definition of an "empty" row
    );

    // Update the corresponding row in the main table with the selected product's details
    if (emptyRowIndex !== -1) {
      this.selectedRowIndex = emptyRowIndex;
      this.products[this.selectedRowIndex] = {
        ...this.products[this.selectedRowIndex], // Keep existing fields if necessary
        LocationId: product.LocationId || this.products[this.selectedRowIndex].LocationId,
        ItemNo: product.ItemNo || this.products[this.selectedRowIndex].ItemNo,
        ProductNo: product.ProductNo || this.products[this.selectedRowIndex].ProductNo,
        Description: product.Description || this.products[this.selectedRowIndex].Description,
        Quantity: product.Quantity || this.products[this.selectedRowIndex].Quantity,
        UnitCost: product.UnitCost || this.products[this.selectedRowIndex].UnitCost,
        UnitWeight: product.UnitWeight || this.products[this.selectedRowIndex].UnitWeight,
        Dimension: product.Dimension || this.products[this.selectedRowIndex].Dimension,
        HTSCode: product.HTSCode || this.products[this.selectedRowIndex].HTSCode,
        ECCN: product.ECCN || this.products[this.selectedRowIndex].ECCN,
        UN: product.UN || this.products[this.selectedRowIndex].UN,
        Class: product.Class || this.products[this.selectedRowIndex].Class,
        NMFC: product.NMFC || this.products[this.selectedRowIndex].NMFC,
        Category: product.Category || this.products[this.selectedRowIndex].Category,
        IsSerial: product.IsSerial || this.products[this.selectedRowIndex].IsSerial,
        IsDG: product.IsDG || this.products[this.selectedRowIndex].IsDG,
        IsBatch: product.IsBatch || this.products[this.selectedRowIndex].IsBatch,
        IsStackable: product.IsStackable || this.products[this.selectedRowIndex].IsStackable,
        BatchNo: product.BatchNo || this.products[this.selectedRowIndex].BatchNo,
        StockItemUUID: product.StockItemUUID || this.products[this.selectedRowIndex].StockItemUUID,
        Volume: product.Volume || this.products[this.selectedRowIndex].Volume,
        VolumeUoM: product.VolumeUoM || this.products[this.selectedRowIndex].VolumeUoM,
        UOM: product.UOM || this.products[this.selectedRowIndex].UOM,
        epc: product.epc || this.products[this.selectedRowIndex].epc,
        IsActive: product.IsActive !== undefined ? product.IsActive : this.products[this.selectedRowIndex].IsActive,
        id: product.id || this.products[this.selectedRowIndex].id,
        CountryofMFR: product.CountryofOrigin || this.products[this.selectedRowIndex].CountryofOrigin,
        Currency: product.Currency || this.products[this.selectedRowIndex].Currency,
        LicenseNo: product.LicenseNo || this.products[this.selectedRowIndex].LicenseNo,
        ImageUrl : product['Upload Image'] ||this.products[this.selectedRowIndex]['Upload Image'] || "https://eshipjet-products-dev.s3.us-east-1.amazonaws.com/uploads/1737677605474_Screenshot%202025-01-24%20011631.png",
        HazardId: product.HazardId || this.products[this.selectedRowIndex].HazardId,
        ErgGuideNumber: product.ErgGuideNumber || this.products[this.selectedRowIndex].ErgGuideNumber,
        HazardClass: product.HazardClass || this.products[this.selectedRowIndex].HazardClass,
        LabelsRequired: product.LabelsRequired || this.products[this.selectedRowIndex].LabelsRequired,
        AdditionalInfo: product.AdditionalInfo || this.products[this.selectedRowIndex].AdditionalInfo,
        PackingGroup: product.PackingGroup || this.products[this.selectedRowIndex].PackingGroup,

      };
    } else {
      // If no empty row is found, add a new row with all fields from the selected product
      const newRow = {
        LocationId: product.LocationId,
        ItemNo: product.ItemNo,
        ProductNo: product.ProductNo,
        Description: product.Description,
        Quantity: product.Quantity,
        UnitCost: product.UnitCost,
        UnitWeight: product.UnitWeight,
        Dimension: product.Dimension,
        HTSCode: product.HTSCode,
        ECCN: product.ECCN,
        UN: product.UN,
        Class: product.Class,
        NMFC: product.NMFC,
        Category: product.Category,
        IsSerial: product.IsSerial,
        IsDG: product.IsDG,
        IsBatch: product.IsBatch,
        IsStackable: product.IsStackable,
        BatchNo: product.BatchNo,
        StockItemUUID: product.StockItemUUID,
        Volume: product.Volume,
        VolumeUoM: product.VolumeUoM,
        UOM: product.UOM,
        epc: product.epc,
        IsActive: product.IsActive,
        id: product.id,
        CountryofMFR: product.CountryofOrigin,
        Currency: product.Currency,
        LicenseNo: product.LicenseNo,
        ImageUrl : product['Upload Image'] || "",
        HazardId: product.HazardId,
        ErgGuideNumber: product.ErgGuideNumber,
        HazardClass: product.HazardClass,
        LabelsRequired: product.LabelsRequired,
        AdditionalInfo: product.AdditionalInfo,
        PackingGroup: product.PackingGroup,

      };

      // Push the new row to the products array
      this.products.push(newRow);

      // Set the selectedRowIndex to the index of the newly added row
      this.selectedRowIndex = this.products.length - 1;

      // Optionally log the new row for debugging
      // console.log('New row added:', newRow);
    }

    // Close the dialog after selection
    this.displayProductDialog = false;
  }

  mapProduct = (dgProduct: any) => {
    return Object.keys(dgProduct).reduce((acc, key) => {
        acc[key] = dgProduct[key] !== undefined ? dgProduct[key] : dgProduct[key];
        return acc;
    }, {} as any);
  };


  
  selectDGProduct(dgProduct: any, i: number): void {

    if (this.selectedTableType === 'product') {
      this.warningPopup.showWarning('You can not combine DG package with non DG package.');
      return;
    }
  
    this.selectedTableType = 'dg'; // Lock selection to DG table

   const mappedProduct = this.mapProduct(dgProduct);
       console.log(mappedProduct)
      this.products.push(mappedProduct); // Add to dgGoodsDetails
      this.products = this.products.filter(x => x.product !== '');
      this.cdr.detectChanges();
  
    // Close the dialog
    this.displayProductDialog = false;

  }


  // selectProduct(product: any): void {
  //   const emptyRowIndex = this.products.findIndex(
  //     (row) =>
  //       !row.ProductNo &&
  //       !row.Description &&
  //       !row.Quantity &&
  //       !row.UnitWeight &&
  //       !row.Dimension // Adjust these fields based on your definition of an "empty" row
  //   );
  //   // Update the corresponding row in the main table with the selected product's details
  //   if (emptyRowIndex !== -1) {
  //     this.selectedRowIndex = emptyRowIndex;
  //     this.products[this.selectedRowIndex] = {
  //       ...this.products[this.selectedRowIndex], // Keep existing fields if necessary
  //       ProductNo: product.ProductNo,
  //       Description: product.Description,
  //       epc: product.epc,
  //       Quantity:
  //         product.Quantity || this.products[this.selectedRowIndex].Quantity, // Preserve if needed
  //       UnitWeight:
  //         product.UnitWeight || this.products[this.selectedRowIndex].UnitWeight, // Preserve if needed
  //       Dimension:
  //         product.Dimension || this.products[this.selectedRowIndex].Dimension, // Preserve if needed
  //     };
  //   } else {
  //     // If no empty row is found, add a new row
  //     const newRow = {
  //       ProductNo: product.ProductNo,
  //       Description: product.Description,
  //       epc: product.epc,
  //       Quantity: product.Quantity,
  //       UnitWeight: product.UnitWeight,
  //       Dimension: product.Dimension,

  //     };

  //     // Push the new row to the products array
  //     this.products.push(newRow);

  //     // Set the selectedRowIndex to the index of the newly added row
  //     this.selectedRowIndex = this.products.length - 1;

  //     // Optionally log the new row for debugging
  //     // console.log('New row added:', newRow);
  //   }

  //   // Close the dialog after selection
  //   this.displayProductDialog = false;
  // }

  onRowClick(rowIndex: number): void {
    if (
      rowIndex === this.products.length - 1 &&
      this.products[rowIndex].ProductNo
    ) {
      // If it's the last row, add a new row
      this.addNewRow();
    }
  }

  addNewRow(): void {
    const newRow = {
      sno: this.products.length + 1, // Automatically increment S.No
      itemNo: '',
      productNo: '',
      description: '',
    };
    this.products.push(newRow);
  }

  // Method to handle "Select All" change
  onSelectAllChange(isChecked: boolean): void {
    this.allColumns.forEach((col) => {
      this.toggleColumnVisibility(col.fieldName, isChecked);
    });

    // Ensure default columns are always visible even if unchecked
  }

  showOverlay(event: Event) {
    if (this.overlayPanel) {
      this.overlayPanel.show(event);
      // Call your function here when the panel is shown
      this.getTimelineData();
    }
  }

  getHeaderStyle(columnName: string): any {
    if (
      columnName == 'ProductNo' || columnName == 'epc') {
      return { width: '150px' };
    }
    else if (columnName == 'UnitWeight' || columnName == 'Quantity') {
      return { 'width': '150px', 'text-align': 'end' };
    }

    else if (columnName == 'Dimension') {
      return { width: '300px' };
    }
    else if (columnName == 'Balance' || columnName == 'Partial' || columnName == 'UnitCost') {
      return { 'width': 'auto', 'text-align': 'end' };
    }
    else {
      return { width: 'auto' };
    }
  }

  getCellStyle(columnName: string): any {
    switch (columnName) {
      case 'Quantity':
      case 'UnitWeight':
      case 'UnitCost':
      case 'Balance':
      case 'Partial':
        return { textAlign: 'right' }; // Align text to the right
      default:
        return { textAlign: 'left' }; // Default alignment
    }
  }

  // new save
  //Action from Table
  saveNew() {
    if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
      this.shipment.SpecialServices = this.specialServicescheckboxes;
      this.shipment.freightQuoteData = this.freightQuoteDataBind;
      this.shipment.HeaderInfo.QuoteStatus = 'Open';
      this.shipment.CarrierDetails.ServiceName = 'Standard';

    }
    if (this.validateForm('save')) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      this.shipment.HeaderInfo.Status = 'Open';
      this.shipment.HeaderInfo.CreatedUser = this.userContext.body.user_id;
      this.shipment.CompanyId = this.userContext?.companyId;
      this.xfservice.saveShipRequest(this.shipment).subscribe((data) => {
        // this.messageService.add({
        //   key: 'tc',
        //   severity: 'success',
        //   summary: 'Ship Request',
        //   detail: 'ShipRequest Successfully saved',
        // });
        // console.log("Here");
        const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
        alertSound.play().catch(error => {
          // console.error("Error playing sound:", error);
        });
        // this.warningPopup.showWarning(`Saved Successfully ${data[0].id}`);
      });
      this.products = [{}];
      this.ngOnInit();
      this.activeTabIndex = 1;
    }
    // this.router.navigate(['/home/shiprequestmodal', shipRequest.id]);
    // throw new Error('Method not implemented.');
  }

  status() {
    throw new Error('Method not implemented.');
  }

  saveClose() {
    this.Save('save&close');
    // this.router.navigate(['/home/shiprequestmodal', 'COPY-' + shipRequest.id]);
    this.shipment.CompanyId = this.userContext?.companyId;
  }

  showPopup(type) {
    this.showSidebarOverlay = true;
    this.addressBookpopup.display = true;
    this.formType = type;
    this.refreshDataFlag = true
  }

  handlePopupClose() {
    this.showSidebarOverlay = false;
  }

  checkAddressIsValid(address: any) {
    const addressData = [{
      AddressLine1: address.ADDRESS_LINE1,
      AddressLine2: address.ADDRESS_LINE2,
      Locality: address.CITY,
      State: address.STATE,
      PostalCode: address.ZIPCODE,
      Country: address.COUNTRY,
      // You can add more fields if required
    }];

    // Call the Loqate service for address validation/cleansing
    this.loqateService.cleanseAddresses(addressData).subscribe(
      (response: any[]) => {
        // console.log('Cleanse Response:', response);

        // If response is not empty, validate the first match
        if (response && response.length > 0) {
          const cleansedAddress = response[0]; // Use the first result as the cleansed address
          if (this.validateAddress(cleansedAddress)) {
            // console.log('Address is valid.');
            // this.handleAddressSelect(cleansedAddress); // Select the valid address
          } else {
            // console.log('Invalid address received.');
            // You can notify the user or handle invalid address scenario here
            // this.handleInvalidAddress(address); // Optional: handle invalid case
          }
        } else {
          // console.warn('No response from the address validation service.');
          // Optionally, handle no response scenario
          // this.handleNoResponse(); 
        }
      },
      (error) => {
        // console.error('Error validating addresses:', error);
        // Handle error from the service
      }
    );
  }

  handleAddressSelect(address: any) {
    if (this.formType == 'ShipTo') {
      this.shipment = {
        ...this.shipment,
        ShipTo: structuredClone(address),
      };
    } else if (this.formType == 'ShipFrom') {
      this.shipment = {
        ...this.shipment,
        ShipFrom: structuredClone(address),
        Shipper: structuredClone(address),
      };
    }
    // this.checkAddressIsValid(address);
    // this.showOverlay = false;
  }

  setScrollHeight() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (width >= 1200 && height <= 800) {
      this.scrollHeight = '100px';
    } else {
      this.scrollHeight = '180px';
    }

  }

  saveDimension() {
    this.dimensionNameFlag = false
    this.dimensionOptions.forEach((item) => {
      if (item.Name === this.dimensionForm.Name) {
        this.dimensionForm.Name = null
        this.dimensionNameFlag = true
      }
    })
    if (!this.dimensionNameFlag) {
      this.dimensionForm.LocationId = this.locationId
      const dimesionValue = String(this.dimensionForm.Length).trim() + 'X' + String(this.dimensionForm.Width).trim() + 'X' + String(this.dimensionForm.Height).trim()
      this.dimensionForm.dimensionvalue = dimesionValue
      this.xfservice.postMasters('dimensions', this.dimensionForm).subscribe({
        next: (response) => {
          this.refreshDimensionOptions();
          this.dimensionOver.hide();
          this.products[this.selectedProductRow]['Dimension'] = `${this.dimensionForm.Name} (${this.dimensionForm.dimensionvalue})`;

        },
        error: (error) => {
          const errorMessage = error?.error?.message ?? 'Unknown error occurred.';
          this.warningPopup.showWarning(errorMessage);
        },
      }
    )
  }    
  }

  cancelDimension() {
    this.dimensionOver.hide()
  }

  validateInput(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.charCode);
    if (!/^[0-9.]*$/.test(inputChar)) {
      event.preventDefault();
    }
  }


  dimensionValidateInput(event: Event, rowIndex) {
    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value;
    const pattern = /^[0-9Xx]*$/;
    const filteredValue = inputValue.split('').filter(char => pattern.test(char)).join('');
    inputElement.value = filteredValue.toUpperCase();
    this.products[rowIndex]['Dimension'] = filteredValue.toUpperCase();
  }


  onInputChange(field) {
    const value = this.dimensionForm[field];
    if (value < 0 || value > 999) {
      this.dimensionForm[field] = null
    }
  }

  restDimensionForm() {
    this.dimensionForm = { "LocationId": "", "Name": "", "Length": null, "Width": null, "Height": null, "Volume": null, "dimensionvalue": "", "IsActive": true, "id": null };
    this.dimensionNameFlag = false;
  }

  refreshDimensionOptions() {
    const payload = {
      "locationid": this.locationId,
      "formname": "shiprequest",
      "companyId": this.userContext?.CompanyId,
      "type": "modules",
      "defaultmodules": [
        "dimensions"
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      data.dimensions.forEach(item => {
        item.diaplayValue = `${item.Name} (${item.dimensionvalue})`;
      });
      this.dimensionOptions = data.dimensions.filter(
        (item: any) => data.xLocationId === item.LocationId
      )
      // .map((item: any) => ({
      //   label: item.Name,
      //   value: item.Name,
      // }));

    })
  }

  isdimensionFormValid(): boolean {
    return this.dimensionForm.Name &&
      this.dimensionForm.Length !== null &&
      this.dimensionForm.Width !== null &&
      this.dimensionForm.Height !== null;
  }

  addDimensionOpen(event: Event, i) {
    if (this.dimensionOver) {
      this.dimensionOver.show(event);
      this.selectedProductRow = i
    }
  }

  private updateMinFreight() {
    if (this.FreightShopResult.length > 0) {
      this.minPublishedFreight = Math.min(...this.FreightShopResult.map(item => item.publishedFreight)).toString();
      // console.log(this.minPublishedFreight);
      const minFreightRowIndex = this.FreightShopResult.findIndex(item => item.publishedFreight === this.minPublishedFreight);

      // Check if a valid row is found
      if (minFreightRowIndex) {
        // Force Angular to check for changes after setting the default
        this.selectedFreightDataShop = this.selectedFreightProduct;

        // Sort the FreightShopResult array by publishedFreight
        this.FreightShopResult.sort((a, b) => a.publishedFreight - b.publishedFreight);
        this.selectedFreightProduct = this.FreightShopResult[0];
        this.selectedFreightDataShop = this.selectedFreightProduct;
        // console.log('Default selected freight product:', this.selectedFreightDataShop);

      }
      if (this.isFreightShopLastCarrierCall) {
        this.isFreightShopResultLoaded = true;
        this.showSidebarOverlay = true;
        this.FreightShop_dialog = true;
        this.cdr.detectChanges();
        this.loading$.next(false);
      }
    }
  }

  validateInputWeight(event: KeyboardEvent) {
    const input = event.key;
    const current = (event.target as HTMLInputElement).value;

    // Allow numbers, one decimal point, and control keys like backspace
    if (!/^\d*\.?\d*$/.test(current + input) || input === '.') {
      if (input === '.' && current.includes('.')) {
        event.preventDefault();
      } else if (!/[\d.]/.test(input)) {
        event.preventDefault();
      }
    }
  }

  currencyInputUppercase(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    let inputValue = inputElement.value;

    // Convert the input value to uppercase
    inputElement.value = inputValue.toUpperCase();

  }

  selectMinFreightRow() {
    // Find the row with the minimum publishedFreight
    const minFreightRowIndex = this.FreightShopResult.findIndex(item => item.publishedFreight === this.minPublishedFreight);

    // Check if a valid row is found
    if (minFreightRowIndex !== -1) {
      // Select the row with the minimum publishedFreight
      this.selectedFreightProduct = this.FreightShopResult[minFreightRowIndex];

      // Force Angular to check for changes after setting the default
      this.cdr.detectChanges();

      // console.log('Default selected freight product:', this.selectedFreightProduct);
    }
  }

  validateData(data: any, checkServiceName = false): boolean {
    const errorMessages: string[] = [];

    // Validate ServiceName
    if (
      (Array.isArray(data.CarrierDetails) && data.CarrierDetails.length == 0) ||
      (!Array.isArray(data.CarrierDetails) && !(data.CarrierDetails.ServiceName || checkServiceName))
    ) {
      errorMessages.push(
        'Please select a service name from routing and billing details.'
      );
      // this.displayErrorsSequentially(errorMessages);
      return false;
    }

    // Check if Packages is empty
    if (!data.Packages || data.Packages.length === 0) {
      errorMessages.push('Please create a package in the packs tab.');
      // this.displayErrorsSequentially(errorMessages);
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
        // this.displayErrorsSequentially(errorMessages);
        return false;
      }
    }

    // If all validations pass
    return true;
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

  // assigneServiceFromFreightshop(data: any) {
  //   // console.log(data);
  //   this.selectedFreightProduct=data;
  //   if (this.shipment.HeaderInfo.ShipmentType === "Business") {
  //     if (this.minPublishedFreight != data.publishedFreight) {
  //       this.zIndexService.setZIndex(true);
  //       this.shipLabelConfirmPopUpVisible = true;
  //       this.shipLabelInvalidEmail = false;
  //       // console.log(this.shipment);
  //       this.shipment.CarrierDetails.Carrier = data.Carrier;
  //       this.shipment.CarrierDetails.ServiceName = data.serviceCode;
  //       this.shipLabelConfirmFieldsData.email = 'info@eshipjet.ai';
  //       this.shipLabelConfirmFieldsData.message =
  //         'Carrier or service Name changes will be communicated to the cost center manager. Our policy is to adhere to the company-approved default carrier and service name, unless there is an urgent need for an exception.';
  //     }
  //   }
  //   else {
  //     this.selectedFreightDataShop = data;
  //   }
  // }

  assigneServiceFromFreightshop(data: any) {
    // console.log(data);
    this.selectedFreightProduct = data;

    if (this.shipment.HeaderInfo.ShipmentType === 'Business') {
      if (this.minPublishedFreight !== data.publishedFreight) {

        // Using NgZone to force change detection
        this.ngZone.run(() => {
          this.zIndexService.setZIndex(true);
          this.shipLabelConfirmPopUpVisible = false; // Set it false first
          setTimeout(() => {
            this.shipLabelConfirmPopUpVisible = true; // Then set it true
          });
        });

        this.shipLabelInvalidEmail = false;
        // console.log(this.shipment);
        // this.shipment.CarrierDetails.Carrier = data.Carrier;
        // this.shipment.CarrierDetails.ServiceName = data.serviceCode;
        this.shipLabelConfirmFieldsData.email = 'info@eshipjet.ai';
        this.shipLabelConfirmFieldsData.message =
          'Carrier or service Name changes will be communicated to the cost center manager. Our policy is to adhere to the company-approved default carrier and service name, unless there is an urgent need for an exception.';
      }
    } else {
      this.selectedFreightDataShop = data;
    }
  }

  generateDocumentNumber(): string {
    return `DO-${uuidv4().split('-')[0]}`; // Generate a document number like DO-xxxxxxxx
  }

  openSummaryPopup() {
    let data = this.selectedFreightDataShop;
    // console.log(data);
    if (data === undefined) {
      this.ngZone.run(() => {

        this.warningPopup.showWarning("Please select any one carrier shipping");
      });
    }

    this.processChange(data.Carrier);
    // // console.log(Number(data.publishedFreight));
    this.FreightShop_dialog = false;
    this.showSidebarOverlay = false;
    this.shipment.CarrierDetails.Carrier = data.Carrier;
    this.shipment.CarrierDetails.ServiceName = data.serviceName; // Set according to your logic
    this.mailService = data.Carrier;
    this.estimatedArrival = data.expectedDeliveryDate;
    const freightDiscount = (data.publishedFreight * 0.7).toFixed(2);
    this.shippingRate = freightDiscount;
    this.serviceNameSummary = data.serviceName;
    this.displaybuyPopup = true;
    this.showSidebarOverlay = true;
  }

  customerApporvalEmailHTML : any;
  openSummaryPopupFreightCustomerPopup() {
    let getApprove = this.shipment.freightQuoteData.filter(x => x.quoteStatus === "Received");

    // if (getApprove.length > 0) {
    //   // Count the number of items with `selected` set to true
    //   const selectedCount = getApprove.filter(x => x.selected === true).length;
    
    //   if (selectedCount !== 1) {
    //     // Show a warning if none or more than one item is selected
    //     this.warningPopup.showWarning("Quote Unavailable!.");
    //     return;
    //   }
    // }
    this.shipment.freightQuoteData
    let filteredCarrier = this.shipment.freightQuoteData
    .map(item => {
      // Set `selected` to false for all items if not already set
      item.selected = item.selected !== undefined ? item.selected : false;
      return item;
    })
    .filter(item => item.totalfreightcost !== "" && item.totalfreightcost !== undefined);
    console.log("filteredCarrier",filteredCarrier)
    console.log(this.shipment);
    console.log(this.shipment.CarrierDetails.Carrier);
    this.shipment.CarrierDetails.Carrier = this.shipment.CarrierDetails.Carrier?.[0];
    let carrier = this.shipment.CarrierDetails.Carrier

    // Output the value for debugging
    console.log('Carrier:', carrier);
     console.log(carrier);

    let filter = this.carrierServices.filter(x => x.CarrierName === carrier);
    console.log(filter);
    this.shipment.CarrierDetails.ServiceName = filter?.[0]?.ServiceCode 
    console.log(this.freightQuoteDataBind);
    console.log(this.updatedFreightMethodData);
    this.freightMailApprovalEmail = this.shipment.ShipTo.EMAIL;
    const encodedCarrier = encodeURIComponent(filteredCarrier?.[0]?.CarrierName || "");

    this.freightMailApprovalMessage = `Dear ${this.shipment?.ShipTo?.CONTACT},

Here are the Freight Quotes recieved for your shipment from the carriers. We kindly request you to review and give your approval to proceed further.
    
Please click here to review freight quotes
    
If you have any questions or need further clarification, feel free to reach out to us.
    
Thank you for your prompt attention to this matter.
    
Shipping Department
eShipJet.ai, Inc.
Phone: (888) 464-2306
Email: info@eshipjet.ai`;

this.customerApporvalEmailHTML = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <p>Dear ${this.shipment?.ShipTo?.CONTACT},</p>
        
    <p style="margin: 20px 0; font-size: 16px;">
       <a 
        href="${environment?.frontBaseUrl}/freight-feedback-form?id=${this.shipment?.id}&Carrier=${encodedCarrier}&userType=customer" 
        target="_blank" 
        style="color: #007bff; text-decoration: none; font-weight: bold;"
      >
        Please click here to review Freight Quote Approval Form
      </a>
    </p>

    <p>If you have any questions or need further clarification, feel free to reach out to us.</p>
    
    <p>Thank you for your prompt attention to this matter.</p>
    
    <p style="margin-top: 30px; font-size: 14px; color: #555;">
      <strong>Shipping Department</strong><br>
      eShipJet.ai, Inc.<br>
      <strong>Phone:</strong> (888) 464-2306<br>
      <strong>Email:</strong> <a href="mailto:info@eshipjet.ai" style="color: #007bff; text-decoration: none;">info@eshipjet.ai</a>
    </p>
  </div>
`;

    this.notificationDialogFreightMethod = true;

  }
  filteredCarrierFreigtMethod : any;
  openSummaryPopupFreight() {
    let getApprove = this.shipment.freightQuoteData.filter(x => x.quoteStatus === "Sent for Shipper Approval");

    // if (getApprove.length > 0) {
    //   // Count the number of items with `selected` set to true
    //   const selectedCount = getApprove.filter(x => x.selected === true).length;
    
    //   if (selectedCount !== 1) {
    //     // Show a warning if none or more than one item is selected
    //     this.warningPopup.showWarning("Please select exactly one order with 'Sent for Shipper Approval' status.");
    //     return;
    //   }
    // }
    let filterCarrier = this.shipment.freightQuoteData.filter(x => x.selected)
    console.log("this.filterCarrier",filterCarrier);
    if(filterCarrier.length > 1)
      {
        this.warningPopup.showWarning("choose only one carrier for approval");
        return;
      }
      this.shipment.CarrierDetails.Carrier = filterCarrier?.[0]?.CarrierName;
      this.freightMailApprovalEmail = filterCarrier?.[0]?.carrierEmail;


      this.freightMailApprovalMessage = `Dear ${filterCarrier?.[0]?.CarrierName},

We are pleased to inform you that your freight quote has been approved. We will be sending you the pickup request shortly to arrange for the collection and delivery of the shipment.
      
Should you have any questions or require further assistance, please do not hesitate to contact us.
      
Please feel free to reach out if you have any questions in the meantime.
      
Best regards,      
Shipping Department
eShipJet.ai, Inc.
Phone: (888) 464-2306
Email: info@eshipjet.ai`;

    this.notificationDialogFreightMethodShipper = true;

  }

  openSummaryPopupFreightShipperApproval() {
    let getApprove = this.shipment.freightQuoteData.filter(x => x.quoteStatus === "Received");

    if (getApprove.length > 0) {
      // Count the number of items with `selected` set to true
      const selectedCount = getApprove.filter(x => x.selected === true).length;
    
      if (selectedCount !== 1) {
        // Show a warning if none or more than one item is selected
        this.warningPopup.showWarning("choose only one carrier for approval");
        return;
      }
    }
    
    // console.log(this.shipment);
    // console.log(this.shipment.CarrierDetails.Carrier);
   //  this.shipment.CarrierDetails.Carrier = this.shipment.CarrierDetails.Carrier?.[0];
   // let carrier = this.shipment.CarrierDetails.Carrier;
    // this.filteredCarrierFreigtMethod = this.shipment.freightQuoteData
    // .map(item => {
    //   // Set `selected` to false for all items if not already set
    //   item.selected = item.selected !== undefined ? item.selected : false;
    //   return item;
    // })
    // .filter(item => item.totalfreightcost !== "" && item.totalfreightcost !== undefined && item.selected === true);
    // let carrierName = this.filteredCarrierFreigtMethod?.[0]?.CarrierName

    let filterCarrier = this.shipment.freightQuoteData.filter(x => x.selected)
    console.log("this.filterCarrier",filterCarrier);
    if(filterCarrier.length > 1)
      {
        this.warningPopup.showWarning("choose only one carrier for approval");
        return;
      }
      this.shipment.CarrierDetails.Carrier = filterCarrier?.[0]?.CarrierName;

      this.freightMailApprovalMessage = `Dear ${filterCarrier?.[0]?.CarrierName},

We are pleased to inform you that your freight quote has been approved. We will be sending you the pickup request shortly to arrange for the collection and delivery of the shipment.
      
Should you have any questions or require further assistance, please do not hesitate to contact us.
      
Please feel free to reach out if you have any questions in the meantime.
      
Best regards,
Shipping Department
eShipJet.ai, Inc.
Phone: (888) 464-2306
Email: info@eshipjet.ai`;
      
this.freightMailApprovalEmail = filterCarrier?.[0]?.carrierEmail;
   
// Output the value for debugging


    // let filter = this.carrierServices.filter(x => x.CarrierName === carrier);
    // console.log(filter);
    // this.shipment.CarrierDetails.ServiceName = filter?.[0]?.ServiceCode 
    // console.log(this.freightQuoteDataBind);
    // console.log(this.updatedFreightMethodData);

    this.notificationDialogFreightMethodShipper = true;

  }

  freightMailApprovalMessage: any;
  freightMailApprovalEmail: any = "info@fedex.com"
  freightMailApprovalMessageCustomer: string = '';

freightMailApprovalEmailCustomer: any = "customer@example.com";

  notificationDialogFreightMethod: boolean = false;
  showFromDialog() {
    this.displaybuyPopup = false;
    this.showSidebarOverlay = false;
    this.activeTabIndex = 0;
  }

  showToDialog() {
    this.displaybuyPopup = false;
    this.showSidebarOverlay = false;
    this.activeTabIndex = 1;
  }

  pay() {
    let data = this.selectedFreightDataShop;
    const freightDiscount = (data.publishedFreight * 0.7).toFixed(2);

    // Convert the discount to a number and then to cents
    const amountInCents = Math.round(parseFloat(freightDiscount) * 100);

    const options: any = {
      key: 'rzp_test_8GRvPxkND9ILHI', // Enter the Key ID generated from the Dashboard
      amount: amountInCents, // Amount is in paise, so 50000 means ₹500
      currency: 'USD',
      name: 'eshipjet.ai',
      description: data.serviceName,
      image: 'assets/images/copilot.png',
      order_id: '', // You can create an order in your backend and get the order_id
      handler: (response: any) => {
        // console.log(response);
        this.processShipRequest();
        // Handle payment success
        // this.FreightShop_dialog = false;
        // this.shipment.CarrierDetails.Carrier = data.Carrier;
        // this.shipment.CarrierDetails.ServiceName = data.serviceName; // Set according to your logic

        //   this.makeAPICall(data);

        //alert(`Payment successful: ${response.razorpay_payment_id}`);
        // this.mailService = data.Carrier;
        // this.estimatedArrival = data.expectedDeliveryDate;
        // this.shippingRate = data.publishedFreight;

      },
      prefill: {
        name: `${this.userDetails.FirstName} ${this.userDetails.LastName}`,
        email: this.userDetails.user_id,
        contact: this.userDetails.Phone
      },
      notes: {
        address: 'note value'
      },
      theme: {
        color: '#ededed'
      }
    };

    const razorpay = new Razorpay(options);
    razorpay.open();
    razorpay.on('payment.failed', (response: any) => {
      // Handle payment failure
      this.warningPopup.showWarning(`Payment failed: ${response.error.description}`);
    });
  }

  makeAPICall(data: any, DocumentNumber: any) {
    // console.log(data);
    // console.log(DocumentNumber);
    let payload: any = this.shipment;
    let packageClass = '';
    let carrierName = payload?.CarrierDetails?.Carrier?.replace(/\s+/g, '');;
    payload.HeaderInfo.ShipDate = this.updateShipDate(payload);
    // Validate the data
    if (this.validateData(payload)) {
      if (this.shipment?.CarrierDetails?.Carrier === 'FedEx Freight') {
        const filteredCarrier = this.carrierAccounts.find(item => item.CarrierName == 'FedEx');
        this.shipment.CarrierDetails.UserId = filteredCarrier?.UserId;
        this.shipment.CarrierDetails.Password = filteredCarrier?.Password;
        this.shipment.CarrierDetails.BillingAccount = this.shipment?.CarrierDetails?.ShippingAccount;
        this.shipment.CarrierDetails.ShippingAccount = filteredCarrier?.Account;
      }
      this.shipment.HeaderInfo.DocumentNumber = DocumentNumber;
      this.shipment.HeaderInfo.ShipDate = this.shipment.HeaderInfo.CreatedDate;

      // Check for specific carriers
      if (this.shipment?.CarrierDetails?.Carrier === 'ABF' || this.shipment?.CarrierDetails?.Carrier === 'RL') {
        packageClass = this.defaultClassValue;
      }
    }

    // console.log(payload);

    this.shipNowService.sendCarrierRequest(payload, carrierName).subscribe({
      next: (response) => {
        // console.log(response);
        if (response.status === 'Error') {
          const errorMessage = response.Errors
            ? response.Errors.join(', ')
            : 'Unknown error occurred.';

          this.ngZone.run(() => {
            this.warningPopup.showWarning(errorMessage);
          });
          return;
        }

        this.prepareAndSendShipRequest(response);
      },
      error: (err) => {
        // console.error('Error in API call:', err);
        this.ngZone.run(() => {
          this.warningPopup.showWarning(`Error processing ${carrierName} request. Please try again.`);
        });
      },
    });
  }

  makeDirectAPICall(data: any, DocumentNumber: any) {
    // console.log(data);
    // console.log(DocumentNumber);

    let payload: any = this.shipment;
    let packageClass = '';
    let carrierName = typeof payload?.CarrierDetails?.Carrier === 'string' ? payload?.CarrierDetails?.Carrier?.replace(/\s+/g, '') : payload?.CarrierDetails?.Carrier.join(', ')?.replace(/\s+/g, '');
     


    // Validate the data
    if (this.validateData(payload)) {
      payload.SoldTo = {
        COMPANY: payload.ShipTo.COMPANY,
        CONTACT: payload.ShipTo.CONTACT,
        ADDRESS_LINE1: payload.ShipTo.ADDRESS_LINE1,
        ADDRESS_LINE2: payload.ShipTo.ADDRESS_LINE2,
        CITY: payload.ShipTo.CITY,
        STATE: payload.ShipTo.STATE,
        ZIPCODE: payload.ShipTo.ZIPCODE,
        COUNTRY: payload.ShipTo.COUNTRY,
        PHONE: payload.ShipTo.PHONE,
        EMAIL: payload.ShipTo.EMAIL
      };

      // Determine if it's an international shipment
      // const isInternational = payload.ShipTo.COUNTRY !== 'US';

      // Set the SoldTo address (if international or mandatory)
      // if (!payload.SoldTo || !payload.SoldTo.STATE || !payload.SoldTo.COUNTRY) {
      //   if (isInternational) {

      //   }
      // }

      if (this.shipment?.CarrierDetails?.Carrier === 'FedEx Freight') {
        const filteredCarrier = this.carrierAccounts.find(item => item.CarrierName == 'FedEx');
        this.shipment.CarrierDetails.UserId = filteredCarrier?.UserId;
        this.shipment.CarrierDetails.Password = filteredCarrier?.Password;
        this.shipment.CarrierDetails.BillingAccount = this.shipment?.CarrierDetails?.ShippingAccount;
        this.shipment.CarrierDetails.ShippingAccount = filteredCarrier?.Account;
      }

      // Set package class for specific carriers
      if (this.shipment?.CarrierDetails?.Carrier === 'ABF' || this.shipment?.CarrierDetails?.Carrier === 'RL') {
        packageClass = this.defaultClassValue;
      }

      // Check if ShipFrom and ShipTo countries are different for International shipment

      this.shipment.HeaderInfo.InsuranceAmount = "";
      this.shipment.HeaderInfo.InsuranceCurrency = "";
      this.shipment.HeaderInfo.Currency = "";
      this.shipment.HeaderInfo.Description = "";
      this.shipment.HeaderInfo.Incoterm = "DDU";
      this.shipment.HeaderInfo.Notes = "";
      this.shipment.HeaderInfo.InvoiceNumber = "";
      this.shipment.HeaderInfo.SONumber = "";
      this.shipment.HeaderInfo.PONumber = "";

      this.shipment.ShipFrom.TAXID = '';
      this.shipment.ShipFrom.VAT = '';
      this.shipment.ShipFrom.EORI = '';
      this.shipment.ShipFrom.LocationType = '';
      this.shipment.ShipTo.TAXID = '';
      this.shipment.ShipTo.VAT = '';
      this.shipment.ShipTo.EORI = '';
      this.shipment.ShipTo.LocationType = '';
      this.shipment.SoldTo.TAXID = '';
      this.shipment.SoldTo.VAT = '';
      this.shipment.SoldTo.EORI = '';
      this.shipment.SoldTo.LocationType = '';
      this.shipment.Shipper.TAXID = '';
      this.shipment.Shipper.VAT = '';
      this.shipment.Shipper.EORI = '';
      this.shipment.Shipper.LocationType = '';

      // Ensure dimensions are provided in Packages
      // this.shipment.Packages = this.shipment.Packages.map(pkg => {
      //   if (!pkg.Dimension || pkg.Dimension === "") {
      //     // Set default dimensions if missing (replace with actual default values)
      //     pkg.Dimension = "10x10x10";
      //   }
      //   return pkg;
      // });
      // Handle DHL specific cases
      payload.HeaderInfo.ShipDate = this.updateShipDate(payload); // Assign the formatted date

      if (payload.CarrierDetails.Carrier === "DHL") {
        //carrierName = "mydhl";

        // Parse and validate ShipDate

        const currentDate = new Date();


        // Check if ShipDate is in the past
        // if (shipDate < currentDate) {
        //   // console.error("Error: ShipDate is in the past.");
        //   this.ngZone.run(() => {
        //     this.warningPopup.showWarning("Please provide a future ShipDate.");
        //   });
        //   return;
        // }

        // Check if ShipDate is more than 10 days in the future
        const tenDaysFromNow = new Date();
        tenDaysFromNow.setDate(currentDate.getDate() + 10);
        if (payload.HeaderInfo.ShipDate > tenDaysFromNow) {
          // console.error("Error: ShipDate is more than 10 days in the future.");
          this.ngZone.run(() => {
            this.warningPopup.showWarning("ShipDate must not be more than 10 days in the future.");
          });
          return;
        }

        // Format the ShipDate for DHL
        // Use toISOString() for UTC format or toLocaleString() for local time

        // Check for any DHL-specific fields that are required
        if (!payload.Packages[0].Dimension) {
          // console.error("Error: Missing dimensions for DHL shipment.");
          this.ngZone.run(() => {
            this.warningPopup.showWarning("Please provide dimensions for DHL shipment.");
          });
          return;
        }

      }
      else if (payload.CarrierDetails?.CarrierType?.toLowerCase() == "generic") {
        carrierName = 'generic';
      }

      // Make the API call
      this.shipNowService.sendCarrierRequest(payload, carrierName).subscribe({
        next: (response) => {
          // console.log(response);
          if (response.status === 'Error') {
            this.carrierFailed = true;
            const errorMessage = response.Errors
              ? response.Errors.join(', ')
              : 'Unknown error occurred.';

            // Special handling for shipment date errors
            if (errorMessage.includes("The shipment date cannot be in the past or more than 10 days in future")) {
              this.ngZone.run(() => {
                this.warningPopup.showWarning("Invalid shipment date. Ensure the date is within the allowed range (not in the past or more than 10 days in the future).");
              });
            } else {
              this.ngZone.run(() => {
                this.warningPopup.showWarning(errorMessage);
              });
            }
            return;
          }
          else {
            this.carrierFailed = false;
            this.updateShipmentNotes('Shipped successfully');
            response.Notes = this.shipment?.Notes;
            this.prepareAndSendShipRequest(response);
            let baseurl = "https://eshipjetsatge.blob.core.windows.net/shipping-labels/";

// Filter for items with contentType 'Label'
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
          }

        },
        error: (err) => {
          // console.error('Error in API call:', err);
          this.updateShipmentNotes('Shipped was Failed');
          this.ngZone.run(() => {
            this.warningPopup.showWarning(`Error processing ${carrierName} request. Please try again.`);
          });
        },
      });
    } else {
      // console.log("Validation failed for the shipment data.");
    }
  }

  // Helper function to prepare response and send the second API request
  // prepareAndSendShipRequest(response: any, givenStatus = '') {
  //   // console.log(response);
  //   // Update HeaderInfo
  //   if (response.HeaderInfo) {
  //     response.HeaderInfo.Status = givenStatus || 'Shipped';
  //     response.HeaderInfo.CreatedUser = this.userContext.body.user_id;
  //   } else {
  //     response.HeaderInfo = {
  //       Status: givenStatus || 'Shipped',
  //       CreatedUser: this.userContext.body.user_id,
  //     };
  //   }

  //   // Filter shipping documents
  //   this.shippingDocuments = response.shippingDocuments.filter(x => x.contentType === "LABEL" || x.contentType === "Label")[0];
  //   this.shippingDocuments = response.shippingDocuments.find(
  //     doc => doc.contentType.toLowerCase() === 'label'
  //   );

  //   // Create a safe URL if the document is a PDF
  //   if (this.shippingDocuments?.docType === 'PDF' && this.shippingDocuments.encodedLabel) {
  //     this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.shippingDocuments?.docLabel);
  //   }

  //   this.ngZone.run(() => {
  //     this.displaybuyPopup = false;
  //     this.displayLabel = true;
  //     this.showSidebarOverlay = true;
  //   });


  //   // console.log(this.shippingDocuments);

  //   // Use NgZone to ensure change detection is triggered
  //   this.ngZone.run(() => {
  //     this.displaybuyPopup = false;
  //     this.displayLabel = true;
  //     this.showSidebarOverlay = true;
  //   });

  //   // Send the ship request
  //   // this.shipNowService.sendShipRequestCarrier(response).subscribe({
  //   //   next: (shipRequestResponse) => {
  //   //     // console.log(shipRequestResponse);
  //   //     this.loading$.next(false);
  //   //     this.loaderService.updateLoaderText(
  //   //       'Please wait....'
  //   //     );
  //   //     // Optionally show a success message or handle the response
  //   //     // this.warningPopup.showWarning('Shipment processed successfully!');
  //   //   },
  //   //   error: (err) => {
  //   //     // console.error('Error in Ship Request API call:', err);
  //   //     this.loading$.next(false);
  //   //     this.loaderService.updateLoaderText(
  //   //       'Please wait....'
  //   //     );

  //   //     this.warningPopup.showWarning('Error processing ship request. Please try again.');
  //   //   },
  //   // });
  //   this.shipNowService.sendShipRequestCarrier(response).subscribe({
  //     next: (shipRequestResponse) => {
  //       this.zone.run(() => {
  //         // console.log(shipRequestResponse);
  //         this.loading$.next(false);
  //         this.loaderService.hide(); // End loading inside NgZone to trigger change detection
  //         this.loaderService.updateLoaderText('Please wait....');
  //         // Optionally show a success message or handle the response
  //         // this.warningPopup.showWarning('Shipment processed successfully!');
  //       });
  //     },
  //     error: (err) => {
  //       this.zone.run(() => {
  //         // console.error('Error in Ship Request API call:', err);
  //         this.loading$.next(false); // End loading inside NgZone
  //         this.loaderService.updateLoaderText('Please wait....');
  //         this.warningPopup.showWarning('Error processing ship request. Please try again.');
  //       });
  //     },
  //   });
  // }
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
  prepareAndSendShipRequest(response: any, givenStatus = '') {
    // console.log('Ship Request Response:', response);

    // Update HeaderInfo
    if (response.HeaderInfo) {
      response.HeaderInfo.Status = givenStatus || 'Shipped';
      response.HeaderInfo.CreatedUser = this.userContext.body.user_id;
    } else {
      response.HeaderInfo = {
        Status: givenStatus || 'Shipped',
        CreatedUser: this.userContext.body.user_id,
      };
    }
    // Send the ship request
    this.shipNowService.sendShipRequestCarrier(response).subscribe({
      next: (shipRequestResponse) => {
        // Filter shipping documents
        const document = response.shippingDocuments?.find(
          doc => doc.contentType?.toLowerCase() === 'label'
        );
        if (!document) {
          // console.error('No label document found in response');
          return;
        }
        this.shippingDocuments = document;

        // Handle document types
        const { docType, docLabel, docName, contentType, encodedLabel } = this.shippingDocuments;

        if (docType === 'PDF') {
          this.handlePdfDocument(encodedLabel, docLabel, contentType, docName);
        } else if (['PNG', 'GIF', 'JPG'].includes(docType)) {
          this.handleImageDocument(docName, contentType, encodedLabel);
        } else {
          // console.error('Unsupported document type:', docType);
        }

        // Trigger UI updates
        this.ngZone.run(() => {
          this.displaybuyPopup = false;
          this.displayLabel = true;
          this.showSidebarOverlay = true;
        });
        this.ngZone.run(() => {
          // console.log('Ship Request API Response:', shipRequestResponse);
          this.loading$.next(false);
          this.loaderService.hide();
          this.loaderService.updateLoaderText('Please wait....');
          // Optionally, show a success message
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          // console.error('Error in Ship Request API call:', err);
          this.loading$.next(false);
          this.loaderService.updateLoaderText('Please wait....');
          this.warningPopup.showWarning('Error processing ship request. Please try again.');
        });
      },
    });
  }      //this.handlePdfDocument(encodedLabel, docLabel, contentType,docName);

  private handlePdfDocument(encodedLabel: any, docLabel: any, contentType: any, docName) {
    if (docName) {
      this.safePdfUrl = docName;
      // this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(docName);
    } else {
      this.safePdfUrl = `data:${contentType};base64,${encodedLabel}`;
    }
    this.displayLabel = true;
  }
  sanitizeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
  private handleImageDocument(docName: string, contentType: string, encodedLabel) {
    if (docName) {
      this.safePdfUrl = docName;
    } else {
      this.safePdfUrl = `data:${contentType};base64,${encodedLabel}`;
    }
    this.displayLabel = true;
  }
  onShipmentType() {
    if (this.shipment.HeaderInfo.ShipmentType == "Business") {
      this.businessCls = false;
    } else {
      this.businessCls = true;
    }
    if (this.shipment.HeaderInfo.ShipmentType == "Inter Branch") {
      this.shipment.CarrierDetails.Carrier = "JPMorgan Chase Internal";
      this.processChange(this.shipment.CarrierDetails['Carrier']);
      this.shipment.CarrierDetails.ServiceName = "Intra Express Service";
    }
    else {
      this.shipment.CarrierDetails.Carrier = "";
      this.shipment.CarrierDetails.ServiceName = "";
      this.shipment.CarrierDetails.ShippingAccount = "";
    }
  }

  // printDocument(encodedLabel: string): void {

  //   // let modalContentHtml = '';

  //   if (this.shippingDocuments.docType === 'PNG' || this.shippingDocuments.docType === 'GIF') {
  //     this.modalContentHtml = `
  //       <img src="data:image/png;base64,${encodedLabel}" alt="Label" />
  //     `;
  //   } else if (this.shippingDocuments?.docType === 'PDF') {
  //     this.modalContentHtml = `
  //       <iframe width="100%" height="100%" src="data:application/pdf;base64,${encodedLabel}" style="border: none;"></iframe>
  //     `;
  //   }

  //   this.showModal = true;
  //   this.displayLabel = false;
  // }

  // closeModal() {
  //   this.showModal = false;
  //   this.refreshpage();
  // }

  formatCarrierName(carrierName: string): string {
    if (!carrierName) return '';
  
    // Generate abbreviation
    const abbreviation = carrierName
      .split(' ') // Split into words
      .map(word => word.charAt(0)) // Take the first letter of each word
      .join(''); // Join them together
  
    return `${abbreviation}`;
  }
  
  printDocument(docObject: string, docType: string) {

    if (docType === 'PDF') {
      // Open PDF in a new tab
      const pdfWindow = window.open("");

      if (pdfWindow) {
        pdfWindow.document.open();
        pdfWindow.document.write(`
          <html>
            <head>
              <title>Print PDF</title>
            </head>
            <body>
              <iframe id="pdfIframe" width='100%' height='100%' src='data:application/pdf;base64,${docObject}' style="border: none;"></iframe>
              
            </body>
          </html>
        `);
        pdfWindow.document.close();
        pdfWindow.focus();
      }
    } else if (docType === 'PNG' || docType === 'GIF') {
      // Show a message indicating that printing is not supported for images
      const imageWindow = window.open("");

      if (imageWindow) {
        imageWindow.document.open();
        imageWindow.document.write(`
          <html>
            <head>
              <title>Print Image</title>
            </head>
            <body style="text-align: center;">
              <img src="data:image/png;base64,${docObject}" style="width: 100%; height:800px;" />
              <script>
                window.onload = function() {
                  window.print(); // Trigger the print dialog
                };
              </script>
            </body>
          </html>
        `);
        imageWindow.document.close();
        imageWindow.focus();
      }
    } else {
      // console.warn("Unsupported document type for printing");
    }
  }


  showLabel() {
    let data = [
      {
        "contentType": "LABEL",
        "copiesToPrint": 1,
        "encodedLabel": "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",
        "docType": "PNG"
      },
      {
        "contentType": "PackingSlip",
        "copiesToPrint": 1,
        "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODgyCi9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLWX3WokRwyF7/sp9ALxqvRz1AVDXyzZBHKXZO5CLuyebgisA9mF5PWDemaMf8r21LCLYdy029LXmiPVUSEmph8KMUUVmu+HwlSYvDIF05dlKPTf8Pvw4cfl37/m5befP9L8deDtv77Ofw//DOVFhI/7081C4kxhuOEQ2t8PH34SKqD9Ovyxc54ojHZWJnKnnandWbXFQtjVZqv5BP9J+1+GT/vh1wSrRzDlR2TvEBQnjHFjOj4A2AlAMaIGCxtCJioj7bDiIHwCKjDYw188NPQ5UClM94NU364+X4YkToDflDgSadZ7IzKPExNu4WFZCKxAWMSUT+1QQuDCVrFAZXnCc0Fal0Za1zD4lA/sAlOWbLclOWS6ROpNo7WRRl1Di4awzZluSxMT5a8CPd6IOhGcdjK7hqMmmbCKurLMvRyC1usyZhQsWGV281FYI8OraFbcXXvTFG2nGbFigeutjLr9SBVWU2QiFVWFvtB4GetZUmOlz+/LSfldieMAx5KCMkthoaBifiZnqWc9g/mk5/eTF35FzI/ay1COCru8rPZqXGG9FVbWKquKjtvn9uX1xN+4jVtNqJvqBRWezd/J3Ix5ZDbAYebR1U8baXmlwh4SQIVeUd1mzDOpuZm5j75auExkTDtb3W2x7jp7bdXEbSLNjpfsftwhR1oIS1f72avxTzoJrWo6KufoUVdsn9H9Du2BbXDMqM9nZ0jUK97jDb138zZ16AIHki/nQapGSzflGwrvpmzr+iVldx+2I19HaU19WR4gi62AcDqVcjrHcIeCSLvQy9zOc9Jx1/e0Ubensk00ppFYt1NgTiuRsxmHK3jfnM890YqTj+PbJm0iZdr4qyR/j00TPp+peXXBsSZOjuapjomQ9ctpVaI+WDGGYu00Du7NJn2W4mSIlugqaYbXaNkwKFS0CJtsXiDN0CGtZpjMT+/JHNmBqQ9MJGcoR9cZkChirRY6QO04+JezI3xkAB97s1C+ypt5Ke94s6yF2tFhKrSmp3ihn1rO+qnlEv0UJxvRErSlsZjz0Dged5eLWMsZIq8uE7GhWffvvWeYN6v+rfcM0/H77Bndm4ZJc9h+603DSnN/u2bTSB3V8/Kq9Wj2N9N93LHrtmJfIvRScDOyPQhdnk7u4LPU88TMOr+UNkY/rR15lST/A1A0YKEKZW5kc3RyZWFtCmVuZG9iagoxMSAwIG9iagooUERGS2l0KQplbmRvYmoKMTIgMCBvYmoKKFBERktpdCkKZW5kb2JqCjEzIDAgb2JqCihEOjIwMjQwOTI4MDkzODI0WikKZW5kb2JqCjEwIDAgb2JqCjw8Ci9Qcm9kdWNlciAxMSAwIFIKL0NyZWF0b3IgMTIgMCBSCi9DcmVhdGlvbkRhdGUgMTMgMCBSCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9CYXNlRm9udCAvVGltZXMtQm9sZAovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjkgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Sb21hbgovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjQgMCBvYmoKPDwKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDEgMCBSCi9OYW1lcyAyIDAgUgo+PgplbmRvYmoKMSAwIG9iago8PAovVHlwZSAvUGFnZXMKL0NvdW50IDEKL0tpZHMgWzcgMCBSXQo+PgplbmRvYmoKMiAwIG9iago8PAovRGVzdHMgPDwKICAvTmFtZXMgWwpdCj4+Cj4+CmVuZG9iagp4cmVmCjAgMTQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAxNjE0IDAwMDAwIG4gCjAwMDAwMDE2NzEgMDAwMDAgbiAKMDAwMDAwMTU1MiAwMDAwMCBuIAowMDAwMDAxNTMxIDAwMDAwIG4gCjAwMDAwMDAyMTggMDAwMDAgbiAKMDAwMDAwMDExOSAwMDAwMCBuIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDEzMzQgMDAwMDAgbiAKMDAwMDAwMTQzMiAwMDAwMCBuIAowMDAwMDAxMjU4IDAwMDAwIG4gCjAwMDAwMDExNzIgMDAwMDAgbiAKMDAwMDAwMTE5NyAwMDAwMCBuIAowMDAwMDAxMjIyIDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgMTQKL1Jvb3QgMyAwIFIKL0luZm8gMTAgMCBSCi9JRCBbPGFiNjBiZmJjN2JiMGU2MGFmMDk0NzA5ZDgzZDhlMmM1PiA8YWI2MGJmYmM3YmIwZTYwYWYwOTQ3MDlkODNkOGUyYzU+XQo+PgpzdGFydHhyZWYKMTcxOAolJUVPRgo=",
        "docType": "PDF"
      }
    ]
    this.shippingDocuments = data;
    this.shippingDocuments = this.shippingDocuments.filter(x => x.contentType === "LABEL")[0]
    this.FreightShop_dialog = false;
    this.displaybuyPopup = false;
    // console.log(this.shippingDocuments);
    this.displayLabel = true;
    this.showSidebarOverlay = true;
  }

  // processShipRequest(): void {
  //   this.loaderService.updateLoaderText(
  //     'Generating the Label Please wait....'
  //   );
  //     // Ensure loader is shown when process starts
  //   this.loaderService.show();
  //   // const isValid = this.validateProducts();
  //   if (this.validateForm()) {
  //     this.shipment.Items = this.products.filter(
  //       (product) => product.ProductNo
  //     );
  //     this.shipment.HeaderInfo.Status = 'Open';
  //     this.shipment.HeaderInfo.ShipDate = this.shipment.HeaderInfo.ShipDate;
  //     let shipDate = new Date(this.shipment.HeaderInfo.ShipDate);

  //     // Manually set the desired time (23:59:00)
  //     shipDate.setHours(23, 59, 0, 0);

  //     // Convert the date to the desired format "YYYY-MM-DDTHH:MM:SS"
  //     const formattedShipDate = shipDate.toISOString().slice(0, 19);

  //     // Assign the formatted date to ShipDate
  //     this.shipment.HeaderInfo.ShipDate = formattedShipDate;

  //     this.shipment.HeaderInfo.CreatedUser = this.userContext.body.user_id;
  //     {
  //       this.xfservice.saveShipRequest(this.shipment).subscribe((data) => {
  //         // console.log(data);
  //         if (data.DocumentNumber) {
  //           this.makeAPICall(this.selectedFreightDataShop, data.DocumentNumber);
  //         }
  //       });
  //     }
  //   }

  // }

  processShipRequest(): void {
    // console.log(this.selectedFreightDataShop);
    this.zone.run(() => {

      this.loaderService.updateLoaderText('Generating the Label, Please wait...');

      // Ensure loader is shown when process starts
      this.loading$.next(true);

      if (this.validateForm('shipNow')) {
        // this.shipment.Items = this.products.filter(product => product.ProductNo);
        this.shipment.HeaderInfo.Status = 'Open';
        this.shipment.CarrierDetails.ServiceName = this.selectedFreightDataShop.serviceCode;
        this.shipment.HeaderInfo.ShipDate = this.shipment.HeaderInfo.CreatedDate;
        this.shipment.HeaderInfo.CreatedUser = this.userContext.body.user_id;

        // API call with loader handling
        this.xfservice.saveShipRequest(this.shipment).subscribe({
          next: (data) => {
            // console.log(data);
            if (data.DocumentNumber) {
              this.makeAPICall(this.selectedFreightDataShop, data.DocumentNumber);
            }
          },
          error: (err) => {
            // console.error(err);
            // Handle error and hide loader
            this.loading$.next(false);
          },
          complete: () => {
            // Hide loader after API call is completed
            this.loading$.next(false);
          }
        });
      } else {
        // Hide loader if form validation fails
        this.loading$.next(false);
      }
    });
  }

  refreshpage() {
    this.displayLabel = false;
    this.showSidebarOverlay = false;
    // window.location.reload();
    this.clearShipScreen();
  }

  shipLableOrderConfirm() {
    // console.log(this.shipLabelConfirmFieldsData, this.Original_LocationMasterData);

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
            // console.error('Error in sendmail API call:', err);
            this.warningPopup.showWarning(`Error processing sendmail request. Please try again.`);
          },
        });
    } else {
      this.shipLabelInvalidEmail = true;
    }

  }

  shipLabelconfirmCancel() {
    this.shipLabelConfirmFieldsData = {};
    this.shipLabelConfirmPopUpVisible = false;
    this.shipLabelInvalidEmail = false;
    this.shipLabelConfirmPopUpVisible = false;
    this.notificationDialogFreightMethod = false;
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

  closefreightSubmission() {
    this.freightSubmission = false;
    this.showSidebarOverlay = false;
    this.FreightShopResult = [];
    this.isFreightShopResultLoaded = false;
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
  }



  closeReturnLable() {
    this.returnLabelPopup = false;
    this.returnLabelpopUpData = [];
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
  }

  closeDisplayBuyPopup() {
    this.displaybuyPopup = false;
    this.showSidebarOverlay = false;
    this.displaySidebarNotes = false;
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    this.FreightShop_dialog = true;
    this.showSidebarOverlay = true;
  }

  showPopupShipTo(formtype): void {
    this.addAddressBookTitle = formtype === 'ShipTo' ? 'Create Address' : 'On Behalf Information';
    this.shipToPopup.showPopUp = true;
    this.addressBook = this.shipment[formtype]
    this.refreshDataFlag = false
    this.isDisabled = false
  }

  getTransitDays(expectedDeliveryDate: Date): number {
    const today = new Date();
    const expectedDate = new Date(expectedDeliveryDate);
    const timeDiff = expectedDate.getTime() - today.getTime(); // difference in milliseconds
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); // convert to days
    return dayDiff > 0 ? dayDiff : 5; // return 0 if negative (past date)
  }
  suggestions : any;
  bindCarrierfromFreightShop() {
    this.loaderService.updateLoaderText('Please wait....');
  
    // Check if a freight product is selected before proceeding
    if (!this.selectedFreightProduct) {
      Swal.fire({
        title: 'Error',
        text: 'Please select a freight product first.',
        icon: 'error',
        confirmButtonText: 'Okay'
      });
      return;
    }
  
    // Fetch shipping suggestions based on FreightShopResult
    this.suggestions = this.getShippingSuggestions(this.FreightShopResult);
    console.log(this.suggestions); // Check if this logs an array with the expected data
        
    // Prepare the suggestion text
    let suggestionText = `This carrier (${this.selectedFreightProduct.Carrier}) will deliver fast at just $${this.selectedFreightProduct.publishedFreight}.\n\n`;
  
    // Loop through the suggestions and append them to the text
    this.suggestions.forEach(suggestion => {
      suggestionText += `\nSuggested Carrier: ${suggestion.type}\n`;
      suggestion.services.forEach(service => {
        suggestionText += `- ${service.Carrier} (Delivery: ${service.transitDays} days, Cost: $${service.publishedFreight})\n`;
      });
    });
   // this.showSuggestionDialog = true;
    // Display SweetAlert with the carrier suggestion and additional suggestions
    this.shipment.CarrierDetails.Carrier = this.selectedFreightProduct.Carrier;

    // Call processChange to handle updates for the Carrier field
    this.processChange(this.shipment.CarrierDetails.Carrier);
    this.shipment.CarrierDetails.ServiceName = this.selectedFreightProduct.serviceCode;

    // Ensure serviceNames is set if required elsewhere
    this.serviceNames = this.ServiceList;

    // Close the Freight Shop dialog and reset states
    this.FreightShop_dialog = false;
    this.showSidebarOverlay = false;
    this.FreightShopResult = [];
    this.isFreightShopResultLoaded = false;
  }
  
  showSuggestionDialog : boolean = false;
  getShippingSuggestions(shippingServices) {
    let fastShipping = [];
    let economicalShipping = [];
    let others = [];
  
    // Log initial shipping services
    console.log("Received shipping services:", shippingServices);
  
    // Categorize services
    shippingServices.forEach(service => {
      console.log("Processing service:", service);
  
      if (service.transitDay <= 2) {
        fastShipping.push(service);
      } else if (service.transitDay <= 5) {
        economicalShipping.push(service);
      } else {
        others.push(service);
      }
    });
  
    // Log the categorized services
    console.log("Fast Shipping:", fastShipping);
    console.log("Economical Shipping:", economicalShipping);
    console.log("Other Shipping:", others);
  
    // Suggestions
    let suggestions = [];
  
    // Suggest faster services
    if (fastShipping.length > 0) {
      console.log("Suggesting faster shipping:", fastShipping);
      suggestions.push({
        type: "Faster Shipping",
        services: fastShipping
      });
    }
  
    // Suggest economical services
    if (economicalShipping.length > 0) {
      console.log("Suggesting economical shipping:", economicalShipping);
      suggestions.push({
        type: "Economical Shipping",
        services: economicalShipping
      });
    }
  
    // Suggest alternatives if they are cheaper
    others.forEach(service => {
      economicalShipping.forEach(economical => {
        if (service.cost <= economical.cost && service.deliveryTime > economical.deliveryTime) {
          console.log("Suggesting economical but faster alternative:", service);
          suggestions.push({
            type: "Economical but Faster Alternatives",
            services: [service]
          });
        }
      });
    });
  
    // Log the final suggestions
    console.log("Final Suggestions:", suggestions);
  
    return suggestions;
  }

  getIconClass(type: string): string {
    switch (type) {
      case 'Faster Shipping':
        return 'pi-rocket'; // Use a rocket icon for faster shipping
      case 'Economical Shipping':
        return 'pi-dollar'; // Use a dollar icon for economical shipping
      default:
        return 'pi-box'; // Default icon
    }
  }
  
  
  
  AddAddressBookError(mess) {
    this.warningPopup.showWarning(mess);
  }

  async triggerMail(DocumentNumber) {
    // this.parameterId=DocumentNumber;
    // await this.loadShipRequest();
    const locationId = this.Original_LocationMasterData.xLocationId;
    const email = this.Original_LocationMasterData.location.find(
      (item: any) => item.LocationId == locationId
    )?.mailRoomEmail || null;
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    let emailValid = emailPattern.test(email)
    let payload = {
      "locationid": locationId,
      "toemail": [
        {
          "email": email
        }
      ],
      "emailtype": "shiprequest",
      "name": this.shipment.ShipTo.CONTACT,
      "documentNumber": DocumentNumber,
      "fromEmail": this.shipment.ShipFrom.EMAIL,
      "fromName": this.shipment.ShipFrom.CONTACT,
      "fromPhoneNo": this.shipment.ShipFrom.PHONE
    };
    // const binaryData = await this.shipmentGeneratePDFService.generatePDF(this.shipment, 'shipmentform');
    // const payload = new FormData();
    // payload.append('file', binaryData, 'document.pdf');
    // payload.append('locationid', locationId);
    // payload.append('toemail', JSON.stringify([{ email: email }]));
    // payload.append('emailtype', 'shiprequest');
    // payload.append('name', this.shipment.ShipTo.CONTACT);
    // payload.append('documentNumber', this.shipment.HeaderInfo.DocumentNumber);
    // payload.append('fromEmail', this.shipment.ShipFrom.EMAIL);
    // payload.append('fromName', this.shipment.ShipFrom.CONTACT);
    // payload.append('fromPhoneNo', this.shipment.ShipFrom.PHONE);

    if (emailValid) {
      this.shipNowService.sendMail(payload).subscribe(
        {
          next: (response) => {

          },
          error: (err) => {

          },
        });
    }
  }

  // paymentTypeOnChange(value){
  //   if (value==="THIRDPARTY" || value==="Receipient"){
  //     this.thirdPartyFlag=true
  //     if(this.shipment.CarrierDetails?.Carrier==='UPS'){
  //       this.shipment.CarrierDetails.BillingAccount='563260'
  //     }
  //   }else{
  //     this.thirdPartyFlag=false;
  //   }
  // }

  paymentTypeOnChange(value) {
    if (value === "THIRDPARTY" || value === "Receipient") {
      this.thirdPartyFlag = true
      if (this.shipment.CarrierDetails?.Carrier === 'UPS') {
        this.shipment.CarrierDetails.BillingAccount = '563260'
        this.shipment.CarrierDetails.BillingZipCode = '55441';
        this.shipment.CarrierDetails.BillingCountry = 'US';
      }
      else {
        this.clearBillingDetails();
      }
    } else {
      this.thirdPartyFlag = false;
      this.clearBillingDetails();
    }
  }

  clearBillingDetails() {
    this.shipment.CarrierDetails.BillingAccount = '';
    this.shipment.CarrierDetails.BillingZipCode = '';
    this.shipment.CarrierDetails.BillingCountry = '';
  }

  onCompanyNameInput() {
    if (this.shipment.ShipTo.ADDRESS_LINE1.length > 2) {
      this.loqateService.lookupAddress(this.shipment.ShipTo.ADDRESS_LINE1).subscribe((response) => {
        this.searchResults = response.Items; // Adjust based on actual API response structure
      });
    }
  }

  onSelectAddress(id: string) {
    this.loqateService.retrieveAddress(id).subscribe((response) => {
      const addressDetails = response.Items?.[0]; // Adjust based on actual response structure
      // console.log(addressDetails)
      this.shipment.ShipTo.ADDRESS_LINE1 = addressDetails.Line1 || '';
      this.shipment.ShipTo.ADDRESS_LINE2 = addressDetails.Line2 || '';
      this.shipment.ShipTo.CITY = addressDetails.City || '';
      this.shipment.ShipTo.STATE = addressDetails.Province || '';
      this.shipment.ShipTo.ZIPCODE = addressDetails.PostalCode ? addressDetails.PostalCode.split('-')[0] : '';
      this.shipment.ShipTo.COUNTRY = addressDetails.CountryIso2 || '';
      const typeMapping = {
        'Residential': 'residential',
        'Commercial': 'commercial',
      };

      this.shipment.ShipTo.ADDRESS_TYPE = typeMapping[addressDetails.Type] || ''; // Ensure it matches dropdown values
      this.searchResults = [];
    });
  }

  validateAddress(response: any): boolean {
    // Check AQI for validity
    const aqi = response.Matches?.[0].AQI;
    // console.log(aqi);

    if (aqi === 'A' || aqi === 'B') {
      // console.log('Address is valid:', response);
      return true; // Address is valid
    } else if (aqi === 'C') {
      // // console.warn('Address is potentially valid but may need review.');
      this.warningPopup.showWarning('Address is potentially valid but may need review.');

      // You might allow saving but with a warning
      return true; // Optionally allow but warn
    } else {
      this.warningPopup.showWarning('The address provided is invalid. Please enter a correct address.');
      // // console.error('Address is invalid:', response);
      return false; // Address is not valid
    }
  }

  requesterOnChange(value) {
    if (value === 'On Behalf') {
      this.showPopupShipTo('ShipFrom');
    }
  }

  requesterAddress(value) {
    this.shipment.ShipFrom = value
  }

  filterShipment(search) {

    this.xfservice.getShippedShipmentByDocumentNo(search).subscribe({
      next: (response: any) => {
        if (response && response.length > 0) {
          this.shipment = response[0].details;
          this.mapItemFromPackage();
          this.products = this.shipment.Items;
          // this.ShipRequestDataConfigService.setData(search.id);
        }
        const serviceName = this.shipment.CarrierDetails.ServiceName;
        this.processChange(this.shipment.CarrierDetails['Carrier']);
        this.onOrderTypeChange(this.shipment?.HeaderInfo?.DocumentType);
        this.shipment.CarrierDetails.ServiceName = serviceName;
        this.shipment.HeaderInfo.ShipDate = this.datePipe.transform(this.shipment.HeaderInfo.ShipDate, 'MM/dd/yyyy');
        this.isFooterButtonEnable = true;
        this.saveBtnFlag = false;
        this.docNoDisplayFlag = true;
        this.disableAllFieldsFlag = false;
        this.disableOrderTypeFlag = true;
        if (this.shipment.HeaderInfo.ShipmentType == "Business") {
          this.businessCls = false;
        } else {
          this.businessCls = true;
        }
      },
      error: (err) => {

      },
    });
    this.overlayPanel.hide();
  }

  

  SaveAndShip(): void {
    this.shipment.CompanyId = this.userContext?.CompanyId
    const filterProducts = this.products.filter(product =>
      (product?.ProductNo || product?.ItemNo) &&
      product?.Description
    )
    const shipFromCountry = this.shipment.ShipFrom.COUNTRY;
    const shipToCountry = this.shipment.ShipTo.COUNTRY;
    this.shipment.HeaderInfo.IsDutiable = !(this.EuCountryList.includes(shipFromCountry) && this.EuCountryList.includes(shipToCountry)) && shipFromCountry != shipToCountry;
    if (this.shipment.HeaderInfo.IsDutiable) {
      if (!this.validateInternationalForm(filterProducts)) {
        return
      };
    }
    // Check if the carrier shipment failed previously
    if (this.carrierFailed) {
      // console.log('Retrying carrier shipment...');
      // Directly retry carrier shipment (skip packing and new ship request creation)
      this.packAllItems(this.shipment, "SaveAndShip");
      return;  // Exit the function to prevent re-running other logic
    }
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    // this.isFreightShippingCharges = false;

    // Existing logic for creating shipments
    if (Object.keys(this.returnLabelpopUpSavedData).length && this.returnLabelChecked) {
      this.shipment.ShipFrom = { ...this.returnLabelpopUpSavedData };
      this.shipment.ShipmentSpecialServiceTypes = ["RETURN"];
      this.shipment.ShipmentLevelSpecialServices = {
        "RETURN_SHIPMENT_merchantPhoneNumber": "9999999999",
        "RETURN_SHIPMENT_allowedSpecialService": "SATURDAY_DELIVERY",
        "RETURN_SHIPMENT_reason": "111",
        "RETURN_SHIPMENT_shipDatestamp": "111",
        "RETURN_SHIPMENT_trackingNumber": "",
        "RETURN_SHIPMENT_returnType": "PRINT_RETURN_LABEL"
      };
    }
    if (this.validateForm('shipNow')) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      this.shipment.Items.forEach(item => {
        item.Dimension = item.Dimension === 'Select' ? '' : (item.Dimension?.match(/\(([^)]+)\)/)?.[1] || item.Dimension)
      });
      this.shipment.HeaderInfo.Status = 'Open';
      this.shipment.HeaderInfo.CreatedUser = this.userContext.body.user_id;

      if (this.shipment.Packages && this.shipment.Packages.length > 0) {
        this.shipment.Items = [];
      }
      this.xfservice.saveShipRequest(this.shipment).subscribe({
        next: (response) => {
          this.triggerMail(response.DocumentNumber);
          if (response) {
            this.shipment.HeaderInfo.DocumentNumber = response.DocumentNumber;
            this.shipment.id = response.id;
            this.updateShipmentNotes('Ship request created successfully');
            // console.log("Here");
            this.packAllItems(this.shipment, "SaveAndShip");
          } else {
            this.warningPopup.showWarning('Failed to save');
          }
        },
        error: (err) => {
          this.warningPopup.showWarning('Failed to save');
        },
      });
    }
  }

  returnLabelCheckbox(evt) {
    this.returnLabelActionCls = this.returnLabelChecked ? "returnLable_icon" : "returnLable_icon_disable";
    if (Object.keys(this.returnLabelpopUpSavedData).length == 0) {
      this.returnLabelpopUpSavedData = this.shipment?.ShipFrom;
    }
  }

  onReturnLblIconClick(evt) {
    this.returnLabelPopup = this.returnLabelChecked ? true : false;
    this.showSidebarOverlay = this.returnLabelPopup;
    if (this.returnLabelPopup) {
      this.returnLabelpopUpData = { ...this.returnLabelpopUpSavedData };
    }
  }

  onReturnLblPopupHide() {
    this.showSidebarOverlay = false;
    this.returnLabelPopup = false;
    this.returnLabelpopUpData = {};
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
  }

  onReturnLabelPopupInput(evt, fieldData) {
    // returnLabelpopUpData

    // this.additionalOptionPopupData = {
    //   ...this.additionalOptionPopupData,
    //   [this.selectedCarrier]: {
    //     ...this.additionalOptionPopupData[this.selectedCarrier],
    //     [fieldData?.parentName]: {
    //       ...this.additionalOptionPopupData[this.selectedCarrier][fieldData?.parentName],
    //       [fieldData?.name]: evt
    //     }
    //   }
    // }
  }

  onReturnLblPopUpSave() {
    // console.log(this.returnLabelpopUpData);
    if (this.validatePopUpFields()) {
      this.returnLabelpopUpSavedData = this.returnLabelpopUpData;
      this.returnLabelPopup = false;
      this.showSidebarOverlay = false;
    }

    // if (this.validatePopUpFields()) {
    //   this.additionalOptPopupData.emit(this.additionalOptionPopupData);
    //   this.popupVisible = false;
    // }
  }

  validatePopUpFields() {
    let validFlag = true,
      warning = "";
    for (let field in this.returnLabelReqFields) {
      if (!this.returnLabelpopUpData.hasOwnProperty(field)) {
        validFlag = false;
        warning = field + " is Required";
        break;
      }

      if (!this.returnLabelpopUpData[field]) {
        validFlag = false;
        warning = field + " is Required";
        break;
      }
    }
    !validFlag && warning && this.warningPopup?.showWarning(warning);
    return validFlag;
  }

  getNameFromDimension(dimensionValue: string): string {
    // Find the dimension object that matches the given dimensionValue
    const foundDimension = this.dimensionOptions.find((dim: any) => dim.dimensionvalue === dimensionValue);

    // If found, return the 'Name' of the dimension, otherwise return a default value
    return foundDimension ? foundDimension.Name : 'Unknown Dimension';
  }

  getNameFromDimensionValue(dimensionValue: string): string {
    // Find the dimension object that matches the given dimensionValue
    const foundDimension = this.dimensionOptions.find((dim: any) => dim.dimensionvalue === dimensionValue);

    // If found, return the 'Name' of the dimension, otherwise return a default value
    return foundDimension ? foundDimension.Name : 'Unknown Dimension';
  }

  onFieldChange(event: any) {
    // console.log(event);
    if (this.carrierFailed) {
      this.carrierFailed = false;
    }
  }

  resetShipment() {
    this.shipment = {
      HeaderInfo: {
        FeederSystem: '',
        DocumentType: '',
        ShipDate: new Date(),
        CreatedDate: new Date(),
        DocumentNumber: '',
        Location: this.locationId,
        ShipmentType: '',
        Status: 'Open',
        requester: '',
      },
      CarrierDetails: {
        Carrier: '',
        ShippingAccount: '',
        PaymentType: '',
        BillingAccount: '',
        BillingCountry: '',
        BillingZipCode: '',
        Note: '',
        Reference1: '',
        Reference2: '',
        Reference3: '',
        Reference4: '',
        ServiceName: '',
        costCenter: '',
        PoNo: '',
        InvoiceNo: '',
      },
      ShipFrom: {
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
        AddressType: '',
      },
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
        AddressType: '',
      },
      InternationalDetails: {},
      Items: this.products,
      Packages: [],
      Shipper: {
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
      ShipmentLevelServices: {},
      CompanyId: this.userContext?.CompanyId,
    };
  }

  mapItemFromPackage() {
    if (!(this.shipment?.Items)) {
      this.shipment.Items = []
    }
    if ((this.shipment?.Items.length == 0)) {
      const items = this.shipment.Packages.flatMap(pkg => pkg.ItemsInfo || []);
      this.shipment.Items = [...this.shipment?.Items, ...items];
    }
  }

  loadShipRequest() {
    let shipRequestId;
    if (typeof this.parameterId === 'string') {
      const value = this.parameterId.match(/(\d+)/);
      shipRequestId = value ? value[0] : this.parameterId;
    } else {
      shipRequestId = this.parameterId;
    }

    this.xfservice
      .getxFormRecordsByShipRequest(shipRequestId)
      .subscribe((data) => {
        this.shipment = data[0].details;
        // console.log('products', this.products);
        if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
          this.specialServicescheckboxes = this.shipment?.SpecialServices?.sort((a, b) => a.id - b.id);
          if (this.shipment.freightQuoteData){
            this.freightQuoteDataBind = this.shipment.freightQuoteData;
          }
          else{
            this.loadFreightQuoteCarrierData();
          }
          // this.shipment.HeaderInfo.QuoteStatus = 'Open';
        }
        var cchip = JSON.stringify(this.shipment);
        this.clearShip = JSON.parse(cchip);
        let ServiceName = this.shipment.CarrierDetails.ServiceName;
        this.processChange(this.shipment.CarrierDetails['Carrier']);
        this.shipment.CarrierDetails.ServiceName = ServiceName;
        this.mapItemFromPackage();
        this.products = [...this.shipment.Items, ...this.products];
        this.shipment.HeaderInfo.ShipDate = this.datePipe.transform(this.shipment.HeaderInfo.ShipDate, 'MM/dd/yyyy');
        if (this.parameterId.toString().startsWith('View')) {
          this.isFooterButtonEnable = false;
          this.docNoDisplayFlag = true;
          this.disableAllFieldsFlag = true;
          this.isClearButtonEnable = true;
        }
        else if (this.parameterId.toString().startsWith('COPY')) {
          this.saveBtnFlag = true;
          this.shipment.HeaderInfo.CreatedDate = new Date();
          this.shipment.Packages = [];
          this.shipment.InternationalDetails = [];
          this.docNoDisplayFlag = false;
          this.loadFreightQuoteCarrierData();
          delete this.shipment?.id;
          delete this.shipment?.HeaderInfo?.DocumentNumber;
          delete this.shipment?.shippingCharges;
          delete this.shipment?.shippingDocuments;
          delete this.shipment?.Notes;
          delete this.shipment?.emailType;
          delete this.shipment?.freightQuoteData;
          delete this.shipment?.CreatedDate;
          delete this.shipment?.HeaderInfo?.QuoteStatus;
          delete this.shipment?.HeaderInfo?.Status;

        }
        else if (this.parameterId > -1) {
          if(this.shipment?.HeaderInfo?.Status == 'Open'){
            this.saveBtnFlag = false;
            this.docNoDisplayFlag = true;
            this.disableOrderTypeFlag = true;
          }
          else{
            this.isFooterButtonEnable = false;
            this.docNoDisplayFlag = true;
            this.disableAllFieldsFlag = true;
            this.isClearButtonEnable = true;
            this.warningPopup.showWarning('The shipment has already been processed, and editing is not allowed')
          }
         
        }
        this.isDataLoaded = true;
        this.onOrderTypeChange(this.shipment?.HeaderInfo?.DocumentType);
      });
  }

  // Component Method or Getter
  get isApproveButtonDisabled(): boolean {
    // console.log(this.freightQuoteDataBind)
    return !this.freightQuoteDataBind?.some(item => item.quoteStatus === 'Received');
  }
  get isSubmitToCarrierButtonDisabled(): boolean {
    // console.log(this.freightQuoteDataBind)
    return !this.freightQuoteDataBind?.some(item => item.quoteStatus === 'Open' &&  item.selected === true);
  }




  get isManagerApproveButtonDisabled(): boolean {
    // console.log(this.freightQuoteDataBind)
    return !this.freightQuoteDataBind?.some(item => item.quoteStatus === 'Sent for Shipper Approval');
  }


  makeShipRequestUpdateCall() {
    if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
      this.shipment.SpecialServices = this.specialServicescheckboxes;
      if (this.updatedFreightMethodData) {
        this.shipment.freightQuoteData = [...this.updatedFreightMethodData];

      }
      else {
        this.shipment.freightQuoteData = this.freightQuoteDataBind;
      }
      this.shipment.HeaderInfo.QuoteStatus = 'Open';
      this.shipment.CarrierDetails.ServiceName = 'Standard';


    }
    this.updateShipmentNotes( this.saveBtnFlag ? 'Ship request created successfully' : 'Ship request updated successfully');
    
    this.xfservice.saveShipRequest(this.shipment).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
          this.triggerMail(documentNo);
          if (response.id) {
            const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
            alertSound.play().catch(error => {
              // console.error("Error playing sound:", error);
            });
            this.activeTabIndex = 1;
            this.closeShipScreen();

          } else {
            this.warningPopup.showWarning('failed to save');
          }


        },
        error: (err) => {
          this.warningPopup.showWarning('failed to save');

        },
      });
  }

  updateShipDate(payload) {
    let shipDate = new Date(payload.HeaderInfo.ShipDate);
    let currentTime = new Date();

    // Set the time of the specific date to the current time
    shipDate.setHours(currentTime.getHours());
    shipDate.setMinutes(currentTime.getMinutes());
    shipDate.setSeconds(currentTime.getSeconds());
    shipDate.setMilliseconds(currentTime.getMilliseconds());
    return shipDate;
  }

  validateInternationalForm(formData: any): boolean {
    for (let i = 0; i < formData?.length; i++) {
      if (!formData?.[i]?.Description) {
        this.warningPopup.showWarning(`Please Enter Item Description at row ${i + 1}`);
        return false;
      }
      if (!formData?.[i]?.Quantity) {
        this.warningPopup.showWarning(`Please Enter Item Quantity at row ${i + 1}`);
        return false;
      }
      if (!formData?.[i]?.UnitCost) {
        this.warningPopup.showWarning(`Please Enter Item Unit Cost at row ${i + 1}`);
        return false;
      }
      if (!formData?.[i]?.UnitWeight) {
        this.warningPopup.showWarning(`Please Enter Item Weight at row ${i + 1}`);
        return false;
      }
      if (!formData?.[i]?.HTSCode) {
        this.warningPopup.showWarning(`Please Enter Item Harmonized Code at row ${i + 1}`);
        return false;
      }
      if (!formData?.[i]?.CountryofMFR) {
        this.warningPopup.showWarning(`Please Enter Item Country of MFR at row ${i + 1}`);
        return false;
      }
      if (!formData?.[i]?.Currency) {
        this.warningPopup.showWarning(`Please Enter Item Currency at row ${i + 1}`);
        return false;
      }
      if (!formData?.[i]?.UOM) {
        this.warningPopup.showWarning(`Please Enter Item UOM at row ${i + 1}`);
        return false;
      }
    }

    return true
  }

  mapInternationDetails() {
    const shipFromCountry = this.shipment.ShipFrom.COUNTRY;
    const shipToCountry = this.shipment.ShipTo.COUNTRY;
    this.shipment.HeaderInfo.IsDutiable = !(this.EuCountryList.includes(shipFromCountry) && this.EuCountryList.includes(shipToCountry)) && shipFromCountry != shipToCountry;
    if (this.shipment.HeaderInfo.IsDutiable) {
      // International shipment - add InternationalDetails to the payload
      let CustomDecVal = 0;
      this.shipment.Packages[0].ItemsInfo.forEach(item => {
        const quantity = parseFloat(item.Quantity);
        const unitValue = parseFloat(item.UnitCost);
        if (quantity && unitValue) {
          CustomDecVal += quantity * unitValue;
        }
      });
      this.shipment.InternationalDetails = {
        ItemInfo: this.shipment.Packages.map(item => {
          return item.ItemsInfo.map((pkg, pkgIndex) => ({
            HU: item?.HU || '',
            ItemNo: pkg?.ItemNo || '',
            ProductNo: pkg?.ProductNo || '',
            Description: pkg?.Description || '',
            IsDG: pkg?.IsDG || '',
            UnitCost: pkg?.UnitCost || "",
            UnitWeight: pkg?.UnitWeight,
            HTSCode: pkg?.HTSCode || "",
            ECCN: pkg?.ECCN || '',
            UN: pkg?.UN || '',
            Class: pkg?.Class || this.defaultClassValue,
            NMFC: pkg?.NMFC || '',
            Category: pkg?.Category || '',
            IsSerial: pkg?.IsSerial || '',
            IsBatch: pkg?.IsBatch || '',
            IsStackable: pkg?.IsStackable || '',
            IsActive: pkg?.IsActive || '',
            LocationId: pkg?.LocationId || '',
            id: pkgIndex + 1,
            Sno: pkg?.Sno || '',
            Quantity: pkg?.Quantity || '',
            Partial: Number(pkg?.Quantity) || '',
            Balance: pkg?.Balance || '',
            UOM: pkg?.UOM || "",
            Harmonized: pkg?.HTSCode || "",
            LicenseNo: pkg?.LicenseNo || "",
            CountryofMFR: pkg?.CountryofMFR || "",
            Currency: pkg?.Currency || ""
          }));
        }).flat(),

        TermsofShipment: "DDU",
        dutiesAccountnumber: '',
        B13AFilingOption: '',
        Permitnumber: '',
        ITN: '',
        iNTDutiesTaxes: "RECIPIENT",
        PayorZipCode: '',
        ITNXTNSEDEEI: '',
        ATLASMRN: '',
        IncoTermLocation: '',
        CustomDecValCurrency: '',
        DutiesAccount: '',
        payorCountryCode: '',
        ShipFromTax: '',
        bookingConfirmnumber: '',
        ShipToTax: '',
        ReasonforExport: "SOLD",
        FreightForwarderTax: '',
        Permit: '',
        CustomDecVal: CustomDecVal.toFixed(3) ?? 0,
        compliStatement: '',
        documentsContentType: '',
        InvoiceNumber: this.shipment.HeaderInfo.DocumentNumber || '',
      };
    }
  }
  selectedRows: any;
  updatedFreightMethodData: any;
  onDynamicDataUpdate(updatedData: any[]): void {
    // Handle dynamic updates from the child
    // console.log('Dynamic data received:', updatedData);
    this.updatedFreightMethodData = updatedData;
    // this.selectedRows = updatedData;
    // this.freightQuoteDataBind = updatedData;
  }
  handleNoteView(noteData: any): void {
    console.log('Note data received:', noteData);
    this.displaySidebarNotes = true;
    this.selectedRecordDetails = noteData;
    this.shipment.CarrierDetails.Carrier = noteData.CarrierName;
    // Implement logic to update the parent state or display the note
  }
  handleFileDrop(event: DragEvent): void {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      console.log('Files dropped:', files);
      // Handle file upload logic here
    }
  }
  allowFileDrag(event: DragEvent): void {
    event.preventDefault();
  }
    
  async updateFreightQuoteData() {
    if (this.updatedFreightMethodData === undefined) {
      this.updatedFreightMethodData = this.freightQuoteDataBind;
    }
    // console.log(" this.freightQuoteDataBind", this.updatedFreightMethodData);
    this.updatedFreightMethodData.forEach(row => {
      if (row.selected) {
        if(row.emailStatus === "Sent")
        {
          row.quoteStatus = 'Received';  // Update the quoteStatus to 'Submitted'
          row.emailStatus = "Sent"
        }
        else
        {
          row.quoteStatus = 'Submitted';  // Update the quoteStatus to 'Submitted'
          row.emailStatus = "Ready"
        }

      }
    });
    this.shipment.HeaderInfo.QuoteStatus = 'Submitted';
    // console.log("Updated Freight Quote Data:", this.updatedFreightMethodData);
    this.shipment.SpecialServices = this.specialServicescheckboxes;
    this.shipment.freightQuoteData = this.updatedFreightMethodData;

    // Loop through the shipment.SpecialServices array
    this.shipment.SpecialServices.forEach(service => {
      if (service.selected !== false) {
        service.selected = true;  // Update to true if it's not false
      }
    });
    // Check if there are any selected carriers
    const selectedCarriers = this.shipment.freightQuoteData.filter(carrier => carrier.selected === true);
    console.log("selectedCarriers",selectedCarriers);

    if (selectedCarriers.length === 0) {
      // If no carrier is selected, show an alert
      this.warningPopup.showWarning("Please select one carrier.");
    }
     else {
      // If one or more carriers are selected
      // Ensure headerInfo and CarrierDetails are initialized
      const sentForClarificationsCount = selectedCarriers.filter(carrier => carrier.quoteStatus === 'Sent for Clarifications').length;
  const receivedCount = selectedCarriers.filter(carrier => carrier.quoteStatus === 'Received').length;

  if (sentForClarificationsCount > 1) {
    this.warningPopup.showWarning("You can select only one carrier with status 'Sent for Clarifications'.");
  } else if (sentForClarificationsCount === 1 && receivedCount > 0) {
    this.warningPopup.showWarning("You cannot select both 'Sent for Clarifications' and 'Received'.");
  }
      if (!this.shipment.HeaderInfo) {
        this.shipment.HeaderInfo = {};
      }
      if (!this.shipment.HeaderInfo.CarrierDetails) {
        this.shipment.HeaderInfo.CarrierDetails = {};
      }

      // Get an array of CarrierNames from the selected carriers
      const carrierNamesArray = selectedCarriers.map(carrier => carrier.CarrierName);

      // Store the array in CarrierDetails.Carrier
      this.shipment.CarrierDetails.Carrier = carrierNamesArray;
    }
    this.shipment.CreatedDate = moment(this.shipment.CreatedDate).format('MM/DD/YYYY hh:mm:ss A');
    this.updateShipmentNotes('Ship request created successfully.');
    this.updateShipmentNotes('Freight Quote was Submitted successfully.');
    console.log(this.shipment); // Output: "01/13/2025 10:22:07 AM"    console.log(this.shipment.CreatedDate); // Output: "01/13/2025 10:22:07 AM"    console.log("shhipment", this.shipment);
    
    let data = await this.makeShipRequestUpdateCallFreightMethod();

  }
  get buttonText(): string {
    if (this.shipment?.freightQuoteData) {
      const selectedCarriers = this.shipment.freightQuoteData.filter(carrier => carrier.selected === true);
      const sentForClarificationsSelected = selectedCarriers.some(carrier => carrier.quoteStatus === 'Sent for Clarifications');
      if (sentForClarificationsSelected) {
        return 'Submit Update';
      } else {
        return 'Submit to Carrier';
      }
    }
    return 'Submit to Carrier'; // Default text when freightQuoteData is undefined or empty
  }
  
  displaySidebarNotes : boolean = false;
  currentNote
  selectedRecordDetails
// Function to save current notes (could be connected to a service)
saveNotes() {
  if (this.currentNote.trim()) {
    const newNote = {
      date: new Date().toISOString(),
      name: this.userContext.body.user_id,
      notes: this.currentNote
    };
    this.selectedRecordDetails.Notes.unshift(newNote);
    this.updateShipRequest(this.selectedRecordDetails)
    this.closeSidebar();
  } else {
    this.warningPopup.showWarning('Please enter a note');
  }
}
selectedNoteType
closeSidebar()
{
  this.displaySidebarNotes = false;
  this.zIndexService.setZIndex(false);
  this.currentNote = ''; // Clear the current note input
  this.selectedNoteType = null; // Reset the note type selection
}



updateShipRequest(details) {
  if (this.ConfigKey != 'orders') {
    this.xfservice.saveShipRequest(details).subscribe(
      {
        next: (response) => {
        },
        error: (err) => {
          this.selectedRecordDetails.Notes.shift();
          this.warningPopup.showWarning('Failed to save notes');
        },
      });
  }
  else if (this.ConfigKey == 'orders') {
    this.shipNowService.sendShipRequestCarrier(details).subscribe({
      next: (response) => {
      },
      error: (err) => {
        this.selectedRecordDetails.Notes.pop();
        this.warningPopup.showWarning('Failed to save notes');
      },
    });
  }
}
  async approveFreightQuoteData() {
    console.log("freightMailApprovalEmail", this.freightMailApprovalEmail);
    console.log("freightMailApprovalEmail", this.freightMailApprovalMessage);
    let dn = {
      "HeaderInfo" : {
        "DocumentNumber" : this.shipment.HeaderInfo.DocumentNumber
      }
  }
    let payload = {
      "email" : this.freightMailApprovalEmail,
      "body" : this.freightMailApprovalMessage,
      "emailType" : "Normal",
      "data" : dn
    }
    this.xfservice.sendEmailtoFreightCarrier(payload).subscribe({
      next: (response) => {
        // console.log(response);
      },
      error: (err) => {
        this.warningPopup.showWarning('Failed to send email for shipment');
      },
    });
    if (this.updatedFreightMethodData === undefined) {
      this.updatedFreightMethodData = this.freightQuoteDataBind;
    }
    // console.log(" this.freightQuoteDataBind", this.updatedFreightMethodData);
    this.updatedFreightMethodData.forEach(row => {
      if (row.selected && row.quoteStatus === 'Received') {
        row.quoteStatus = 'Approved';  // Update the quoteStatus to 'Submitted'
      }
    });
    // console.log("Updated Freight Quote Data:", this.updatedFreightMethodData);
    let data = await this.makeShipRequestApprovalCallFreightMethod();
  }


  async sendCustomerFreightQuoteData() {
    console.log("freightMailApprovalEmail", this.freightMailApprovalEmail);
    console.log("freightMailApprovalEmail", this.customerApporvalEmailHTML);
    this.updateShipmentNotes("Sent for Customer Approval");

    if (this.updatedFreightMethodData === undefined) {
      this.updatedFreightMethodData = this.freightQuoteDataBind;
    }
    // console.log(" this.freightQuoteDataBind", this.updatedFreightMethodData);
    this.updatedFreightMethodData.forEach(row => {
      if (row.selected && row.quoteStatus === 'Received') {
        this.shipment.CarrierDetails.Carrier = row.CarrierName;
        row.quoteStatus = 'Sent for Customer Approval';  // Update the quoteStatus to 'Submitted'
      }
    
    });
    if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
      this.shipment.SpecialServices = this.specialServicescheckboxes;
      if (this.updatedFreightMethodData) {
        this.shipment.freightQuoteData = [...this.updatedFreightMethodData];

      }
      else {
        this.shipment.freightQuoteData = this.freightQuoteDataBind;
      }
      this.shipment.HeaderInfo.QuoteStatus = 'Sent for Customer Approval';
      this.shipment.CarrierDetails.ServiceName = "Standard";

    }
    let dn = {
        "HeaderInfo":{
          "DocumentNumber" : this.shipment.HeaderInfo.DocumentNumber
        }
    }
    let payload = {
   
      "email" : this.freightMailApprovalEmail,
      "body" : this.customerApporvalEmailHTML,
      "emailType" : "Customer Approval",
      "data" : dn
    }
    this.xfservice.sendEmailtoFreightCarrier(payload).subscribe({
      next: (response) => {
        // console.log(response);
        this.xfservice.saveShipRequest(this.shipment).subscribe(
          {
            next: (response) => {
              if (typeof response === 'string') {
                response = JSON.parse(response)
              }
             
              if (response.id) {
                const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
                alertSound.play().catch(error => {
                  // console.error("Error playing sound:", error);
                });
                // this.clearShipScreen();
                this.closeShipScreen();
              } else {
                this.warningPopup.showWarning('failed to save');
              }
    
    
            },
            error: (err) => {
              this.warningPopup.showWarning('failed to save');
    
            },
          });      
        this.activeTabIndex = 1;
        // this.clearShipScreen();
      // this.closeShipScreen();
      },
      error: (err) => {
        this.warningPopup.showWarning('Failed to send email for shipment');
      },
    });
    // console.log("Updated Freight Quote Data:", this.updatedFreightMethodData);
    // let data = await this.makeCustomerRequestApprovalCallFreightMethod();
  }

  notificationDialogFreightMethodShipper : boolean = false;
  async sendShipperFreightQuoteDataApproved() {
    if (this.updatedFreightMethodData === undefined) {
      this.updatedFreightMethodData = this.freightQuoteDataBind;
    }
    
    let filterCarrier = this.shipment.freightQuoteData.filter(x => x.selected)
    console.log("this.filterCarrier",filterCarrier);
    // console.log(" this.freightQuoteDataBind", this.updatedFreightMethodData);
    this.shipment.freightQuoteData.forEach(row => {
      if (row.selected && row.quoteStatus === "Received") {
        this.shipment.CarrierDetails.Carrier = row.CarrierName;
        row.quoteStatus = 'Approved';  // Update the quoteStatus to 'Submitted'
      }
    });
    this.shipment.HeaderInfo.QuoteStatus = "Approved";
    this.shipment.CarrierDetails.ServiceName = "Standard";

    console.log("shipment", this.shipment);
    console.log("freightMailApprovalEmail", this.freightMailApprovalEmail);

    console.log("freightMailApprovalEmail", this.freightMailApprovalMessage);
    this.shipment.HeaderInfo.CreatedDate =  moment(this.shipment.HeaderInfo.CreatedDate).format('MM/DD/YYYY hh:mm:ss A')
    let payload = {
      "email" : this.freightMailApprovalEmail,
      "body" : this.freightMailApprovalMessage,
      "emailType" : "Carrier Approved",
      "data" : this.shipment
    }
    console.log(payload);
    // console.log(response);
   // let data = await this.makeShipperRequestApprovalCallFreightMethod();
    this.xfservice.sendEmailtoFreightCarrier(payload).subscribe({
      next: async (response) => {
    
        const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
        alertSound.play().catch(error => {
          // console.error("Error playing sound:", error);
        });
        this.activeTabIndex = 1;
        // this.clearShipScreen();
        this.closeShipScreen();
      },
      error: (err) => {
        this.warningPopup.showWarning('Failed to send email for shipment');
      },
    });
   
    // console.log("Updated Freight Quote Data:", this.updatedFreightMethodData);
  }
  sendEmailstoRequested() {
    // console.log(this.shipment);
    const selectedFreightQuotes = this.shipment.freightQuoteData.filter(x => x.emailStatus === "Ready");
    console.log("selectedFreightQuotes",selectedFreightQuotes);
     console.log(selectedFreightQuotes);
    let shipments = [];

    selectedFreightQuotes.forEach(carrier => {
      let newShipment = { ...this.shipment }; // Clone the existing shipment to create a new one

      // Modify the CarrierDetails to match the current carrier's details
      newShipment.CarrierDetails = {
        ...newShipment.CarrierDetails, // Keep the existing details
        Carrier: carrier.CarrierName,
        carrierEmail: carrier.carrierEmail, // Add carrier email array
        carrierPhone: carrier.carrierPhone, // Optional: Add carrier phone if needed
        quoteStatus: carrier.quoteStatus,
        sentMail: carrier.carrierEmail  // Add quote status (if applicable)
      };
      newShipment.emailType = 'Request';
      newShipment.HeaderInfo.CreatedDate = moment(newShipment.HeaderInfo.CreatedDate).format('MM/DD/YYYY hh:mm:ss A');
console.log(this.shipment.CreatedDate); // Output: "01/13/2025 10:22:07 AM"
      shipments.push(newShipment);
      console.log("newShipment", newShipment);  // Add the newly created shipment to the array
    });
    console.log("selectedFreightQuotes", selectedFreightQuotes);
    // console.log(shipments);
    // Assuming `shipments` is an array of shipment data
    shipments.forEach(shipment => {
      this.xfservice.sendEmailtoFreightCarrier(shipment).subscribe({
        next: (response) => {
 // Step 1: Filter the selected quotes that need the status update
const selectedFreightQuotes = this.shipment.freightQuoteData.filter((quote) => quote.selected && quote.emailStatus === "Ready");

// Step 2: Update the emailStatus for each selected quote
selectedFreightQuotes.forEach((quote) => {
  quote.emailStatus = "Sent"; // Update status to "Sent"
});

// Step 3: No need for any API call if just updating the status locally
// After updating, reassign the modified quotes back to this.shipment.freightQuoteData
this.shipment.freightQuoteData = [...this.shipment.freightQuoteData];
this.updateEmailStatus();

        },
        error: (err) => {
          this.warningPopup.showWarning('Failed to send email for shipment');
        },
      });
    });

  }

  makeShipRequestUpdateCallFreightMethod() {
    if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
      this.shipment.SpecialServices = this.specialServicescheckboxes;
      if (this.updatedFreightMethodData) {
        this.shipment.freightQuoteData = [...this.updatedFreightMethodData];

      }
      else {
        this.shipment.freightQuoteData = this.freightQuoteDataBind;
      }

    }
    this.shipment.HeaderInfo.CreatedDate = new Date();
    this.xfservice.saveShipRequest(this.shipment).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
          //  this.triggerMail(documentNo);
          if (response.id) {
            this.shipment.id = response.id;
            this.shipment.HeaderInfo.DocumentNumber = documentNo;
            const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
            alertSound.play().catch(error => {
              // console.error("Error playing sound:", error);
            });
            this.activeTabIndex = 1;
            // this.clearShipScreen();
            this.sendEmailstoRequested();
            this.closeShipScreen();
          } else {
            this.warningPopup.showWarning('failed to save');
          }


        },
        error: (err) => {
          this.warningPopup.showWarning('failed to save');

        },
      });
  }

  makeShipRequestApprovalCallFreightMethod() {
    if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
      this.shipment.SpecialServices = this.specialServicescheckboxes;
      if (this.updatedFreightMethodData) {
        this.shipment.freightQuoteData = [...this.updatedFreightMethodData];

      }
      else {
        this.shipment.freightQuoteData = this.freightQuoteDataBind;
      }
      this.shipment.HeaderInfo.QuoteStatus = 'Approved';

    }
    this.xfservice.saveShipRequest(this.shipment).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
          //  this.triggerMail(documentNo);
          if (response.id) {
            const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
            alertSound.play().catch(error => {
              // console.error("Error playing sound:", error);
            });
            this.activeTabIndex = 1;
            // this.clearShipScreen();
            this.closeShipScreen();
          } else {
            this.warningPopup.showWarning('failed to save');
          }


        },
        error: (err) => {
          this.warningPopup.showWarning('failed to save');

        },
      });
  }


  
  makeCustomerRequestApprovalCallFreightMethod() {
    if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
      this.shipment.SpecialServices = this.specialServicescheckboxes;
      if (this.updatedFreightMethodData) {
        this.shipment.freightQuoteData = [...this.updatedFreightMethodData];

      }
      else {
        this.shipment.freightQuoteData = this.freightQuoteDataBind;
      }
      this.shipment.HeaderInfo.QuoteStatus = 'Sent for Customer Approval';

    }
    this.xfservice.saveShipRequest(this.shipment).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
          //  this.triggerMail(documentNo);
          if (response.id) {
            const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
            alertSound.play().catch(error => {
              // console.error("Error playing sound:", error);
            });
            this.activeTabIndex = 1;
            // this.clearShipScreen();
            this.closeShipScreen();
          } else {
            this.warningPopup.showWarning('failed to save');
          }


        },
        error: (err) => {
          this.warningPopup.showWarning('failed to save');

        },
      });
  }

  get isCustomerApprovalSelected(): boolean {
    return this.specialServicescheckboxes.some(
      (checkbox) => checkbox.label === 'Customer Approval' && checkbox.selected
    );
  }

  updateShipmentNotes(notes){
    const newNote = [{
      date: new Date().toISOString(),
      name: this.userContext.body.user_id,
      notes: notes
    }];
    if(!this.shipment?.Notes){
    this.shipment.Notes = newNote;
    }
    else{
      this.shipment.Notes.unshift(newNote[0]);
    }
  }


  makeShipperRequestApprovalCallFreightMethod() {
    this.shipment.HeaderInfo.CreatedDate = moment(this.shipment.HeaderInfo.CreatedDate, 'MM/DD/YYYY hh:mm:ss A').toISOString();
    this.shipment.CarrierDetails.ServiceName = 'Standard'
    this.xfservice.saveShipRequest(this.shipment).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
          //  this.triggerMail(documentNo);
          if (response.id) {
            const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
            alertSound.play().catch(error => {
              // console.error("Error playing sound:", error);
            });
            this.activeTabIndex = 1;
            // this.clearShipScreen();
            this.closeShipScreen();
          } else {
            this.warningPopup.showWarning('failed to save');
          }


        },
        error: (err) => {
          this.warningPopup.showWarning('failed to save');

        },
      });
  }
  updateSpecialInstructions(value: string): void {
    this.shipment.CarrierDetails.Note = value; // Update the shipment object
  }

  updateEmailStatus()
  {
    console.log("finalEmailUpdate",this.shipment);
    this.shipment.HeaderInfo.CreatedDate = new Date();

    this.xfservice.saveShipRequest(this.shipment).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
        },
        error: (err) => {
          this.warningPopup.showWarning('failed to save');

        },
      });
  }
  
  additionalFeedback
  replyMessage

  handleFileUpload(event)
  {

  }
  shipperFeedback : any;
  submitReply() {
    console.log(this.shipment);
    this.shipment = this.shipment;
    // Filter the correct carrier from freightQuoteData using the CarrierName and the carrier from the CarrierDetails
    const carrier = this.shipment.freightQuoteData.find(c =>
      c.CarrierName.trim().toLowerCase() === this.shipment.CarrierDetails.Carrier?.toString().trim().toLowerCase()
    );
  
    console.log(carrier);
  
    // Check if carrier exists and has feedback to avoid errors
    if (carrier && carrier.feedback) {
      // Ensure feedback.conversation is initialized if not already an array
      if (!Array.isArray(carrier.feedback.conversation)) {
        carrier.feedback.conversation = [];
      }
      carrier.quoteStatus = "Submitted"
      // Push the new message entry to the conversation array
      carrier.feedback.conversation.push({
        name:"Sothebys",
        role: "shipper", // assuming the role is always shipper
        message: this.shipperFeedback, // the feedback message from the shipper
        timestamp: new Date().toISOString(), // add the current timestamp
        attachments: this.filetoAttach  // check if there are any files to attach
      });

  
      // After updating the conversation, update the main shipment object
      this.shipment = { ...this.shipment };  // Trigger change detection by creating a shallow copy
      this.shipment.HeaderInfo.QuoteStatus = "Submitted"
      this.shipment.HeaderInfo.Status = "Open"

      // Optionally, update any other feedback fields like clarifications or others here if required
      // carrier.feedback.clarifications = formData.clarifications; (example)
  
      console.log('Updated shipment:', this.shipment); // Log updated shipment for debugging
      this.sendShipperClarificationsEmail();
    } else {
      console.error("Carrier not found or no feedback available.");
    }
  }
  
  
  onProductSearchChange()
  {
    if(this.productSearchFilter){
      this.allProducts = this.allProducts.filter(item=> (
      item?.ProductNo?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.Description?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.HTSCode?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.ECCN?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.ItemNo?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())      
      );

      // Filter `dgGoodsDetails`
      this.dgGoodsDetails = this.dgGoodsDetailsBackup.filter(item => (
        item?.UN?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.Description?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.HazardId?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.ErgGuideNumber?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||  
        item?.HazardClass?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase())  ||
        item?.LabelsRequired?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase())  ||
        item?.AdditionalInfo?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.PackingGroup?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase())
      ));
    }
    else{
      this.allProducts = this.allProductBackup;
      this.dgGoodsDetails = this.dgGoodsDetailsBackup;
    }
  }


  getRelativeTime(timestamp: string): string {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return `${diffInSeconds} seconds ago`;
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    } else if (diffInSeconds < 2592000) {
      return `${Math.floor(diffInSeconds / 86400)} days ago`;
    } else {
      return time.toLocaleDateString(); // Default to full date if it's too old
    }
  }
  filetoAttach : any;
  onImageUpload(event: Event,): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('image', file);

      // Make the API call to upload the image
      this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
        next: (response: any) => {
          if (response?.message === "File uploaded successfully") {
            this.filetoAttach= response.fileUrl; // Store the image URL
        

           //   alert('Image uploaded successfully!');
          }
        },
        error: (error) => {
          console.error('Image upload failed', error);
          alert('Image upload failed. Please try again.');
        },
      });
    }
  }



  makeShipRequestUpdateCallforCustomerFeedback() {
    console.log(this.shipment);
    if (this.shipment.HeaderInfo.DocumentType === 'Freight Quote Order') {
      this.shipment.SpecialServices = this.specialServicescheckboxes;
      // if (this.updatedFreightMethodData) {
      //   this.shipment.freightQuoteData = [...this.updatedFreightMethodData];

      // }
      // else {
      //   this.shipment.freightQuoteData = this.freightQuoteDataBind;
      // }
      // this.shipment.HeaderInfo.QuoteStatus = 'Submmited';
      // this.shipment.CarrierDetails.ServiceName = 'Standard';


    }
    this.updateShipmentNotes('Shipper Provided Feedback');
    
    this.xfservice.saveShipRequest(this.shipment).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
          this.triggerMail(documentNo);
          this.closeShipScreen();



        },
        error: (err) => {
          this.warningPopup.showWarning('failed to save');

        },
      });
  }

  sendShipperClarificationsEmail()
  {
 

        // Find the carrier object by CarrierName
        const carrier = this.shipment.freightQuoteData.find(c => 
          c.CarrierName.trim().toLowerCase() === this.shipment.CarrierDetails.Carrier?.toString().trim().toLowerCase()
      );
          console.log(carrier);
          
          this.customerApporvalEmailHTML = `
<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; padding: 20px; max-width: 600px; border: 1px solid #ddd; border-radius: 8px;">
  <p style="font-size: 16px;">Dear <strong>${carrier.CarrierName}</strong>,</p>

  <p>Thank you for reaching out. We appreciate your cooperation in ensuring a smooth and efficient shipping process.</p>

  <p>Based on the additional questions raised, please find the necessary clarifications below:</p>

  <div style="background-color: #f8f9fa; padding: 15px; border-left: 4px solid #007bff; margin: 20px 0; font-size: 16px;">
    <strong>Response:</strong>  
    <span style="color: green; font-weight: 600;">${carrier?.feedback?.conversation[1].message}</span>
  </div>

  <p>Kindly review the above information and provide the required details at your earliest convenience. If you need further assistance, please do not hesitate to contact us.</p>

  <!-- View Form Button -->
  <p style="margin: 20px 0;">
    <a 
      href="${environment.frontBaseUrl}/freight-feedback-form?id=${this.shipment.id}&Carrier=${encodeURI(carrier.CarrierName)}&userType=Shipper" 
      target="_blank"
      style="padding: 10px 20px; font-size: 14px; color: white; background-color: #28a745; border: none; border-radius: 4px; cursor: pointer; text-decoration: none; display: inline-block;">
      Click here to view the form
    </a>
  </p>

  <p>We appreciate your prompt attention to this matter and look forward to your response.</p>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ddd;" />

  <p style="margin-top: 20px; font-size: 14px; color: #555;">
    <strong>Shipping Department</strong><br>
    eShipJet.ai, Inc.<br>
    <strong>Phone:</strong> (888) 464-2306<br>
    <strong>Email:</strong> <a href="mailto:info@eshipjet.ai" style="color: #007bff; text-decoration: none;">info@eshipjet.ai</a>
  </p>
</div>

        `;
        console.log(" this.customerApporvalEmailHTML", this.customerApporvalEmailHTML);
    let dn = {
      "HeaderInfo":{
        "DocumentNumber" : this.shipment.HeaderInfo.DocumentNumber
      }
  }
  let payload = {
 
    "email" : carrier?.carrierEmail,
    "body" : this.customerApporvalEmailHTML,
    "emailType" : "Clarifications",
    "data" : dn,
    "attachmentUrl" : this.filetoAttach
  }
  this.shipNowService.freightSendMailNotification(payload).subscribe({
    next: (response) => {
      // console.log(response);
      this.makeAPIcallforClarifications();
    
    },
    error: (err) => {
    },
  });
  }

    makeAPIcallforClarifications() {
      console.log(this.shipment);
      this.shipment.HeaderInfo.CreatedDate = moment(this.shipment.CreatedDate, 'MM/DD/YYYY hh:mm:ss A').toISOString();
      this.shipment.HeaderInfo.Status = "Open"
      this.updateShipmentNotes('Carrier Requsted Clarifications');
      this.xfservice.saveShipRequest(this.shipment).subscribe({
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response);
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
    
          // Call the sendEmail method and wait for it to complete
          this.showThankYouMessageClarifications();
  
    
          if (response.id) {
            // Optionally: Trigger additional actions if needed
            // this.triggerMail(documentNo);
          }
        },
        error: (err) => {
          alert('Failed to save');
        }
      });
    }
  
       showThankYouMessageClarifications() {
          Swal.fire({
            title: 'Thank You,Additional Information Sent To Carrier.',
            text: 'Your Freight Quote has been successfully saved.',
            icon: 'success',
            showConfirmButton: false,
            timer: 3000, // The popup will automatically close after 4 seconds
            didClose: () => {
              // Display the "closing in 5 seconds" message
              this.closeShipScreen();
            }
          });
        }

        isAttachmentRefreshing = false;
  // Update the feedback without triggering re-render of attachment
  onFeedbackChange(value: string): void {
    this.shipperFeedback = value;
  }
  
  onServiceNameChange(event: any) {
    const regex = /^[a-zA-Z0-9 ]*$/;
    if (!regex.test(event.target.value)) {
      event.target.value = event.target.value.replace(/[^a-zA-Z0-9 ]/g, '');
      this.shipment.CarrierDetails.ServiceName = event.target.value;
    } else {
      this.shipment.CarrierDetails.ServiceName = event.target.value;
    }
  }
}
