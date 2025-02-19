import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';

import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ɵsetAllowDuplicateNgModuleIdsForTest,
  ElementRef,
  Output,
  EventEmitter,
  SimpleChanges,
  ChangeDetectorRef,
  Input,
  NgZone,
} from '@angular/core';
import { Table } from 'primeng/table';
import { HttpClient, withJsonpSupport } from '@angular/common/http';
import { ERPSHIPService } from 'src/app/erpship.service';
import { MessageService } from 'primeng/api';
import { ShipRequestToShipNowService } from '../../../services/ship-now/shiprequesttoshipnow.service';
import { Observable, forkJoin } from 'rxjs';
import { PrimeNGConfig } from 'primeng/api';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { DatePipe, JsonPipe, Location } from '@angular/common';
import {
  FormGroup,
  FormControl,
  ValidatorFn,
  Validators,
  FormBuilder,
} from '@angular/forms';
import { ThisReceiver } from '@angular/compiler';

import { filter, retry, take } from 'rxjs/operators';
import { HistoryService } from 'src/app/services/ship-now/history.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { SharedService } from 'src/app/services/ship-now/shared.service';
import { UserDataService } from 'src/app/services/user-data.service';
import { CookieService } from 'ngx-cookie-service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { OrderService } from 'src/app/services/order/order.service';
import { NavigationService } from 'src/app/services/navigation.service';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';
import { ZIndexService } from 'src/app/services/zindex.service';
import { DomSanitizer } from '@angular/platform-browser';
import {
  formatTrackingData,
  GetDateTimeFromNumber,
  GetStatusImageData,
  GetStatusPayload,
  TableformatTime,
  TableformatDate,
  transformDataList
} from 'src/app/track-shipment/track-data/common-data';
import * as QRCode from 'qrcode';
import * as pdfMake from 'pdfmake/build/pdfMake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import * as XLSX from 'xlsx';
import { lastValueFrom } from 'rxjs';
import { ConfirmPopupComponent } from 'src/app/popup/confirm-popup/confirm-popup.component';
import { DialogService } from 'primeng/dynamicdialog';

(pdfMake as any).vfs = pdfFonts.pdfMake?.vfs;

@Component({
  selector: 'app-dashboard-header',
  templateUrl: './dashboard-header.component.html',
  styleUrls: ['./dashboard-header.component.scss'],
  providers: [DialogService]
})
export class DashboardHeaderComponent implements OnInit {
  @ViewChild('dropdown') dropdown!: ElementRef;
  // Define an EventEmitter property with the @Output decorator
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
  @Output() dataEmitter = new EventEmitter<string>();
  @ViewChild('cursorFocus') cursorFocus!: ElementRef;
  @Output() triggerRefresh = new EventEmitter<void>();
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild('filterOverlayConsolidation') filterOverlayConsolidation: OverlayPanel;
  userRoles: string[] = ['Admin', 'Editor', 'Viewer'];
  showWarning: boolean = false;
  @ViewChild('recentShipment') overlayPanel: OverlayPanel;
  @Input() refreshFlag: boolean = false;
  startRowCount=0;
  showConsolidationDialog : boolean = false;
  dataSourceFromShipRequestFlag: boolean = false;
  consolidationTypes = [
    { label: 'Carrier Name', value: 'carrierName' },
    { label: 'ShipTo Zipcode', value: 'zipcode' },
    { label: 'Contact Name', value: 'name' }
  ];
  
  selectedConsolidationType: any = "carrierName";
  copyShipmentFlag: boolean;
  getConsolidationLabel(value: string): string {
    const type = this.consolidationTypes.find(item => item.value === value);
    return type ? type.label : '';
  }
  getConsolidationValue(): string {
    if (!this.consolidationShipRequests?.length) {
      return ''; // Handle empty array case
    }
  
    const request = this.consolidationShipRequests[0];
  
    switch (this.selectedConsolidationType) {
      case 'carrierName':
        return request?.CarrierDetails?.Carrier || 'N/A';
      case 'zipcode':
        return request?.ShipTo?.ZIPCODE || 'N/A';
      case 'name':
        return request?.ShipTo?.CONTACT || 'N/A';
      default:
        return 'N/A';
    }
  }
  
  showConsolidationPopup()
  {
    this.selectedConsolidationType = "carrierName"
    if (this.connectionsConsolidations.length > 0) {
      this.selectedConnectionConsolidation = this.connectionsConsolidations[5].Name;
    } 
    if (this.filtersConsolidations.length > 0) {
      this.selectedFilterConsolidations = this.filtersConsolidations[2].Name;
    } 
    this.showConsolidationDialog = true;
  }
  endRowCount=50;
  columns = [
    {
      header: 'Request ID / Label ID',
      fieldName: 'details.HeaderInfo.DocumentNumber',
    },
    {
      header: 'Ship Date',
      fieldName: 'details.HeaderInfo.ShipDate',
      fieldType: 'Date',
    },
    {
      header: 'Ship Method',
      fieldName: 'details.CarrierDetails.Carrier',
    },
    {
      header: 'Service Name',
      fieldName: 'details.ServiceName',
    },
    {
      header: 'Ship To Contact',
      fieldName: 'details.ShipTo.CONTACT',
    },
    {
      header: 'Ship To Company',
      fieldName: 'details.ShipTo.COMPANY',
    },

    {
      header: 'Ship To Zip / Postal Code',
      fieldName: 'details.ShipTo.ZIPCODE',
    },
    {
      header: 'Country',
      fieldName: 'details.ShipTo.COUNTRY',
    },

    {
      header: 'Tracking Number',
      fieldName: 'details.Packages[0].TrackingNumber',
    },
    {
      header: 'Status',
      fieldName: 'details.HeaderInfo.Status',
    }
  ]

  thumbnailStatusOptions: any;

  // columnsConsolidation = 
  
  columnsConsolidation =  [
    {
      header: 'Location Name',
      fieldName: 'HeaderInfo.LocationName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Consolidation ID',
      fieldName: 'HeaderInfo.ConsolidationId',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Shipment ID',
      fieldName: 'HeaderInfo.DocumentNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Created Date',
      fieldName: 'HeaderInfo.CreatedDate',
      fieldType: 'Date',
      editable: false,
      visible: true,
      datatype: 'date',
    },
    {
      header: 'Ship Date',
      fieldName: 'HeaderInfo.ShipDate',
      fieldType: 'Date',
      editable: false,
      visible: true,
      datatype: 'date',
    },
    {
      header: 'Shipment Type',
      fieldName: 'HeaderInfo.ShipmentType',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship Method',
      fieldName: 'CarrierDetails.Carrier',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Service Name',
      fieldName: 'ServiceName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Tracking Number',
      fieldName: 'Packages[0].TrackingNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'HeaderInfo.Status',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship To Contact',
      fieldName: 'ShipTo.CONTACT',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Company',
      fieldName: 'ShipTo.COMPANY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },

    {
      header: 'Ship To Address Line 1',
      fieldName: 'ShipTo.ADDRESS_LINE1',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To State / Province',
      fieldName: 'ShipTo.STATE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To City',
      fieldName: 'ShipTo.CITY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Zip / Postal code',
      fieldName: 'ShipTo.ZIPCODE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Country',
      fieldName: 'ShipTo.COUNTRY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Phone No',
      fieldName: 'ShipTo.PHONE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Email',
      fieldName: 'ShipTo.EMAIL',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Requester Name',
      fieldName: 'HeaderInfo.CreatedUser',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Connected To',
      fieldName: 'HeaderInfo.FeederSystem',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Order Type',
      fieldName: 'HeaderInfo.DocumentType',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'RFID',
      fieldName: 'HeaderInfo.Rfid',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    }
  ];

  //filters
  history_filters: any = {};
  history_filter_xfields: any[] = [];
  activeButton: string = ''; // Track the active button
  shiphistoryloading: boolean = false;
  openorderloading: boolean = false;
  validateAddressloading: boolean = false;

  // filters 

  // Define the form group
  filterForm: FormGroup;
  rowStart = 0; // Starting row index, can be dynamically set
  rowEnd = 50;  // Ending row index, can be dynamically set
  filteredCarrierOptions: any[] = [];  // Filtered Carrier options based on selected location
  filteredERPOptions: any;

  // Dropdown and other options
  locationOptions = [
    { label: 'Location 1', value: 'location1' },
    { label: 'Location 2', value: 'location2' },
    { label: 'Location 3', value: 'location3' }
  ];
  carrierOptions = [];
  statusOptions = [];
  //shipmentLevelSpecialServices
  shipmentLevelSpecialServices: any = {};
  packageLevelSpecialServices: any = {};
  specialServiceData: any = {};

  displayedArray: any[] = []; // Data to display in the table
  page: number = 0; // Current page index
  rows = 50;
  totalRecords = 0;

  //TESTING PURPOSE & DELETE LATAR
  isSSLoded: boolean = true;
  ssdetails: any = {
    holdAtLocationDetail: {
      locationId: '',
      locationContactAndAddress: {
        address: {
          streetLines: ['', ''],
          city: '',
          stateOrProvinceCode: '',
          postalCode: '',
          countryCode: '',
          residential: false,
        },
        contact: {
          personName: '',
          emailAddress: '',
          phoneNumber: '',
          phoneExtension: '',
          companyName: '',
          faxNumber: '',
        },
      },
      locationType: '',
    },
  };

  //------------------------- TESTING PURPORSE END

  //dialog flags
  HistorytableProperties_dialog: boolean = false;

  history_Dialog: boolean = false;

  //history orders

  historyOrders: any= [];
  Org_historyOrders: any = [];
  selectedHistoryOrder: any;

  //for History
  history_xfields: any[] = [];
  history_xcolumns: any[] = [];
  global_history_xcolumns: any[] = [];

  //  for Location
  xfields: any[] = [];
  xcolumns: any[] = [];

  //
  parameterId = -1;
  saveButtontitle = 'Save';

  //-----------------------------------
  dataSourceList: any[] = [];

  currentSelctedField: any = {};

  clearShip: any = {};
  shipment: any = {};

  //super master data
  Original_LocationMasterData: any;
  LocationMasterData: any;

  isDataLoaded: boolean = false;
  packShipDef: any = {};
  paymentTypes: any[] = [];

  shippingDocuments = [
    { DocumentProvider: '', DocumentType: '', Description: '', Action: '' },
  ];
  shippingCharges = [
    { SNo: '', ChargeDescription: '', Charge: '', Currency: '' },
  ];
  userName: any;
  form: FormGroup;
  today: Date;
  connections: any = [
    { LocationId: '1', Name: 'Manual', IsActive: true, id: 1 },
  ];
  connectionsConsolidations: any = [
    { LocationId: '1', Name: 'Manual', IsActive: true, id: 1 },
  ];
  filters: any;
  filtersConsolidations: any;

  selectedConnectionConsolidation: any = null;
  selectedFilterConsolidations: any = null;

  deliveries: any;
  listVisible: boolean = false;
  menuVisible: boolean = false;
  searchDialogVisible: boolean = false;
  showOverlay: boolean = false;
  filterHistoryOrders: any;
  locationId: any;
  isFromShipNow: boolean = false;
  notes: string = '';

  totalRecordsPaginator: any;
  constructor(
    private router: Router,
    private xfservice: ERPSHIPService,
    public messageService: MessageService,
    private route: ActivatedRoute,
    private shipNowService: ShipNowService,
    private HistoryService: HistoryService,
    private dataService: GetAllDataService,
    private rowDataFromShipRequest: ShipRequestToShipNowService,
    private sharedService: SharedService,
    private cdr: ChangeDetectorRef,
    private userContext: UserDataService,
    private fb: FormBuilder,
    private cookieService: CookieService,
    private orderService: OrderService,
    private location: Location,
    private navigationService: NavigationService,
    private defaultLocationService: DefaultLocationService,
    private rowDataService : ShipRequestToShipNowService,
    private zIndexService : ZIndexService,
    private sanitizer:DomSanitizer,
    private datePipe: DatePipe,
    private cd: ChangeDetectorRef,
    private ngZone : NgZone
  ) {
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
        const requiredStatuses = [
          "Shipped",
          "Open",
          "Cancelled",
        ];
        data['paymentTypes'] = this.paymentTypes;
        this.LocationMasterData = data;
        console.log("data",this.locationMasterData);
        this.thumbnailStatusOptions = this.LocationMasterData?.shipmentstatuses?.sort((a, b) => a.id - b.id);
        this.thumbnailStatusOptions = [{ id: null, description: 'Select' }, ...this.thumbnailStatusOptions?.filter(status =>
          requiredStatuses.includes(status.description)
        )];
  
        this.thumbnailStatusOptions.push({
          "id": 23,
          "IsActive": true,
          "LocationId": "1001",
          "code": "TOL",
          "description": "Total",
          "colorpicker": "#1F98DE"
            })
        this.locationData = data;
        console.log("this.locationMasterData",data);
        this.consolidationShipRequests = [];
        this.additionalInfo = "";
        this.consolidatedID = "";
        this.sendFilteredData = [];
        this.unsavedData = [];
        data?.carrierconfiguration.forEach(item=>
          {
            
              item.carrierServices.forEach(service=>{
                service.CarrierName=item?.CarrierName
              });
            this.carrierServices=[...this.carrierServices,...item.carrierServices.filter(service=>service.IsActive)]
          }
          )
          console.log("this.carrierServices",this.carrierServices);
  
        // if (this.locationData != undefined) {
        //   this.resetFilter();
        //   this.applyFilter();
        // }
        this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));

        Object.keys(this.Original_LocationMasterData).forEach((keyName) => {
          let keydata: any = {};
          keydata['name'] = keyName;
          this.dataSourceList.push(keydata);
        });

        this.xfields =
          this.Original_LocationMasterData?.LocationTemplate?.[0]?.details.fields;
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

        var cchip = JSON.stringify(this.shipment);
        this.global_history_xcolumns = this.getKeys(this.shipment);
        this.clearShip = JSON.parse(cchip);
        this.currentSelctedField =
          this.LocationMasterData['FieldModel']?.[0].details;
        this.route.params.subscribe((params) => {
          this.parameterId = -2;
          this.parameterId = params['id'];
          if (this.parameterId == -2 || this.parameterId == undefined) {
            this.isDataLoaded = true;
          } else if (this.parameterId.toString().startsWith('COPY')) {
            this.saveButtontitle = 'Save';
            var prm = this.parameterId.toString().split('-');
            this.xfservice
              .getxFormRecordsByFromName('ShipRequest/' + prm[1])
              .subscribe((data) => {
                data[0].details.id = -1;
                this.shipment = data[0].details;
                this.shipment.HeaderInfo.ShipDate = new Date();
                var cchip = JSON.stringify(this.shipment);
                this.clearShip = JSON.parse(cchip);
                this.isDataLoaded = true;
              });

            this.isDataLoaded = true;
          } else if (this.parameterId > -1) {
            this.saveButtontitle = 'Update';
            this.xfservice
              .getxFormRecordsByFromName('ShipRequest/' + this.parameterId)
              .subscribe((data) => {
                this.shipment = data[0].details;
                // this.shipment.HeaderInfo.ShipDate = new Date();

                var cchip = JSON.stringify(this.shipment);
                this.clearShip = JSON.parse(cchip);
              });
          }
          this.history_filter_xfields =
            this.LocationMasterData?.HistoryTable?.[0]?.details;

          this.history_filter_xfields?.forEach((item) => {
            item.fields.forEach((field: any) => {
              if (
                field['filterField'] == true &&
                field['fieldName'] != 'ShipDate'
              ) {
                this.history_filters[item.fieldHeader + '.' + field.fieldName] =
                  '';
              } else if (field['fieldName'] == 'ShipDate') {
                this.history_filters['shipDateFrom'] = '';
                this.history_filters['shipDateTo'] = '';
              }
            });
          });
        });
        this.connections = [
          { LocationId: '1', Name: 'Manual', IsActive: true, id: 1 },
        ];
        this.connections = this.connections.concat(data.erp);
        this.connectionsConsolidations = this.connectionsConsolidations.concat(data.erp);
        this.connections = this.sortByField(this.connections, 'Name')
        this.connectionsConsolidations = this.sortByField(this.connectionsConsolidations, 'Name')
        console.log("connectionsConsolidations", this.connectionsConsolidations);

        this.filters = this.sortByField(data.ordertypes, 'Name');
        this.filtersConsolidations = this.sortByField(data.ordertypes, 'Name');
        this.carrierOptions = data.carrierconfiguration;
        this.services = this.LocationMasterData.carrierconfiguration.flatMap(item => {
          item.carrierServices.forEach(service => {
            service.CarrierName = item?.CarrierName;
          });
          return item.carrierServices.filter(service=>service.IsActive);
        });
        this.filteredERPOptions = this.connections;
        this.filteredERPOptions = this.connectionsConsolidations;
        this.statusOptions = data.shipmentstatuses;
        this.statusOptions = [
          { description: "Select", id: "" },
          ...data?.shipmentstatuses
        ];
        this.locationIdData = data.location;
        // this.locationIdData = [
        //   { LocationName: "Select", LocationId: "" },
        //   ...data.location
        // ];
        this.xhistoryLocationId = data.xLocationId;
        this.filterCarriersByLocation(this.xhistoryLocationId);
        this.filterERPByLocation(this.xhistoryLocationId);
        this.filterForm?.get('locationid').patchValue(this.xhistoryLocationId);
        this.filterForm?.get('status').patchValue("Shipped");
        this.form?.controls['selectedFilter'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.OrderType || 'Delivery Order');
        this.form?.controls['selectedConnection'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.ConnectTo ||'Manual');
      }

    });

    this.form = new FormGroup({
      pickupDate: new FormControl('', Validators.required),
      shipDate: new FormControl('', Validators.required),
      selectedConnection: new FormControl('', Validators.required),
      selectedFilter: new FormControl('', Validators.required),
      selectedDelivery: new FormControl('', Validators.required),
      searchTerm: new FormControl('', Validators.required),
      searchTermPopup: new FormControl('', Validators.required),
    });
    this.userName = this.userContext.getDecryptedCookie('usercontext');
  }
  shipmentFromShip: any;
  searchId: number;
  ngOnInit() {
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.sharedService.updateInvoiceNumber(null);  
    this.initializeForm();
    this.resetHistoryForm();
    // Listen to changes in the location dropdown
    this.filterForm.get('locationid').valueChanges.subscribe((selectedLocationId) => {
      this.filterCarriersByLocation(selectedLocationId);
      this.filterERPByLocation(selectedLocationId);
      this.populateData();
    });
    // this.form.controls['selectedFilter'].setValue('Delivery Order');
    // this.form.controls['selectedConnection'].setValue('Manual');
    const data= this.rowDataFromShipRequest.getData();
    if(data?.FeederSystem){
      this.searchId=data?.docNo;
      this.form.get('selectedConnection')?.setValue(data?.FeederSystem);
      this.form.get('selectedFilter')?.setValue(data?.orderType);
    }
    else{
      this.searchId=data?.type ? data?.docNo : data;
      this.form.get('searchTerm')?.setValue(data);
    }
   
    if(this.searchId){
      if(data?.type){
        this.copyShipmentFlag = true;
      }
      this.dataSourceFromShipRequestFlag = true;
      this.searchFilter();
      this.rowDataFromShipRequest.setData('');
      this.dataSourceFromShipRequestFlag = false;
      }
    this.today = new Date();
    this.form.patchValue({
      pickupDate: this.today,
      shipDate: this.today,
      searchTerm: ''
    });
    if (!this.searchId) {
      this.isFromShipNow = true
    }
    // this.rowDataFromShipRequest.setData('');
    this.searchTerm = this.searchId;
    console.log(this.searchTerm);
    
  

    let dataFromShipRequest = this.rowDataFromShipRequest.getShipFromData();
    if (dataFromShipRequest) {
      this.shipment = dataFromShipRequest;
    }


  }
  ngOnChanges(changes: SimpleChanges) {
    // Check for changes in shipment or specifically the country
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
      console.log("Changes Called");
      this.ngOnInit();
      this.form.controls['selectedFilter'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.OrderType || 'Delivery Order');
      this.form.controls['selectedConnection'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.ConnectTo ||'Manual');
      this.searchTerm = '';
      this.shipment=[];
      this.form.get('searchTerm')?.setValue('');
      this.form.controls['selectedFilter'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.OrderType || 'Delivery Order');
      this.form.controls['selectedConnection'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.ConnectTo ||'Manual');
      this.consolidationShipRequests = [];
      this.consolidatedID ="";
      this.sendFilteredData = [];
      this.additionalInfo = "";
      this.isrecentShipmentsBtn = false;
      this.disableBtnConsolidation = false;
      this.isConsolidated = false;
      this.cdr.detectChanges();
      // this.refreshForm();
     // this.refreshTheUpdateddata();
    }
  }
  applyFilter(): void {
    const payload = this.transformData(this.filterForm.value);
    this.getShipments(payload)
  }

  onFilterChange(event: any) {
    this.populateData();
  }
  

  transformData(data: any): any {
    // Extract the IDs from nested objects and construct the payload
    const transformedPayload = {
      user_id: this.userName.body.user_id,
      filters: {
        fromdate: this.formatIsoDateToPostgres(data.fromdate || new Date().toISOString()),  // Direct assignment if the date is already in desired format
        todate: this.formatIsoDateToPostgres(data.todate || new Date().toISOString()),      // Direct assignment if the date is already in desired format
        carrier: data.carrier === 'Select' ? '' : data.carrier || "",  // Extracting the id from nested object
        status: data.status === 'Select' ? '' : data.status || "",    // Extracting the id from nested object
        feedersystem: data.feedersystem === 'Select' ? '' : data.feedersystem || "",  // Extracting the id from nested object
        locationid: data.locationid || "",
        deliveryno: data.deliveryno || "",
        shiptocompany: data.shiptocompany || "",
        rowstart: this.page,
        rowend: this.rows
      }
    };

    return transformedPayload;
  }


  formatIsoDateToPostgres(isoDateString: string): string {
    const date = new Date(isoDateString);

    // Get local time offset in minutes and adjust the date
    const offsetMinutes = date.getTimezoneOffset();
    date.setMinutes(date.getMinutes() - offsetMinutes);

    // Format the date as YYYY-MM-DD HH:MM:SS
    return date.toISOString().slice(0, 19).replace('T', ' ');
  }


  removeFilter(): void {
    this.resetHistoryForm();
  }
  ngAfterViewInit(): void {
    // Focus the input field
    this.cursorFocus?.nativeElement?.focus();
    this.dropdown?.nativeElement?.style?.setProperty('width', '10vw', 'important');
  }

  handleSidebarHide() {
    this.showOverlay = false;
    this.history_Dialog = false;
  }
  locationIdData: any;
  xhistoryLocationId: any;
  services: any;


  toggleList() {
    this.listVisible = !this.listVisible;
  }

  selectFilter(filter: any) {
    this.form.controls['selectedFilter'].setValue(filter);
    this.listVisible = false;
  }

  toggleMenu() {
    this.menuVisible = !this.menuVisible;
  }

  // navigateToDashboard() {
  //   this.triggerRefresh.emit(); // Emit event to parent
  //   this.rowDataFromShipRequest.setData('');

  //   // Call ngOnInit() if necessary (make sure this is appropriate here)
  //   this.ngOnInit(); 

  //   // Navigate to the dashboard
  //   this.router.navigate(['home/DashBoards']).then(() => {
  //     // Using the Location service to maintain history
  //     this.location.go(this.router.url);
  //   });
  // }
  navigateToDashboard() {
    this.triggerRefresh.emit(); // Emit event to parent
    this.rowDataFromShipRequest.setData('');
    this.ngOnInit(); // Re-initialize data if needed

    // Get the last visited URL from the navigation service
    const lastVisitedPage = this.navigationService.getLastVisitedUrl();

    if (lastVisitedPage) {
      // Navigate back to the last visited page if available
      this.router.navigateByUrl(lastVisitedPage);
    } else {
      // If no last page is found, navigate to dashboard as fallback
      this.router.navigate(['/home/DashBoards']);
    }
  }

  refreshPage() {
    window.location.reload();
  }

  showSearchPopup(): void {
    this.searchDialogVisible = true;
  }

  onDialogHide(): void {
    // Handle dialog hide event if needed
  }

  performSearch(): void {
    const searchValue = this.form.get('searchTermPopup').value;
    // Perform your search logic here
    this.searchDialogVisible = false; // Close the dialog after search
  }

  //select shipment or order
  selectOrderorShipment(ssd: any) {
    // this.shipment = this.clearShip;
    // console.log
    // this.shipment = this.selectedHistoryOrder.details;
    console.log(ssd);
    this.rowDataFromShipRequest.setFromURLData('shiprequest');

    this.shipment = ssd.details;
    if (this.isFromShipNow) {

      this.shipment.HeaderInfo.ShipmentType = "Business"
    }

    this.shipment.HeaderInfo.ShipDate = new Date(
      this.shipment.HeaderInfo.ShipDate
    );

    if (this.shipment.CarrierDetails.Carrier) {
      this.xfservice
        .getSpecialServicesByCarrier(this.shipment.CarrierDetails.Carrier)
        .subscribe((data: any) => {
          this.specialServiceData = data;
          this.isSSLoded = true;
        });
    }

    let status = this.shipment.HeaderInfo.Status;
            if(status === "Shipped")
            {
              // this.dataEmitter.emit(this.shipment);
              // this.updateHeaderFormData(this.shipment);
              const splitData = this.splitByInvoiceNumberShipped(this.shipment);
              console.log("splitData",splitData);
              this.maptoConsilidationTable(splitData);
              // if (this.shipment.HeaderInfo.Status == 'Open'){
              //   this.deliveryNoChange();
              // }
              this.isrecentShipmentsBtn = true;
            }
            else{
              // this.dataEmitter.emit(this.shipment);
              // this.updateHeaderFormData(this.shipment);
              const splitData = this.splitByInvoiceNumber(this.shipment);
              console.log("splitData",splitData);
              this.maptoConsilidationTable(splitData);
              // if (this.shipment.HeaderInfo.Status == 'Open'){
              //   this.deliveryNoChange();
              // }
            }
    this.sharedService.updateTrackingStatus(this.shipment?.HeaderInfo?.Status);
    this.sharedService.updateShipment(this.shipment);
    this.sharedService.updatefromURL('shiprequest');

    this.dataEmitter.emit(this.shipment);
    this.updateHeaderFormData(this.shipment);
    this.history_Dialog = false;
    this.showOverlay = false;
  }
  isCarrierObject(carrier: any): boolean {
    // Check if carrier is an object and contains 'CarrierName'
    return carrier && typeof carrier === 'object' && carrier.CarrierName;
  }


  formattedPayload: any;
  private isInitialized = false;  // Track whether initialization has occurred

  getShipments(payload) {
     
      // Update the payload with the initial form values
      payload = this.filterForm.value;

      // Construct the formatted payload
      this.formattedPayload = {
        user_id: this.userName.body.user_id,
        filters: {
          fromdate: this.filterForm.get('fromdate').value,
          todate: this.filterForm.get('todate').value,
          carrier: this.filterForm.get('carrier').value,
          status: this.filterForm.get('status').value,
          feedersystem: this.filterForm.get('feedersystem').value,
          locationid: this.filterForm.get('locationid').value,
          deliveryno: this.filterForm.get('deliveryno').value,
          shiptocompany: this.filterForm.get('shiptocompany').value,
          rowstart: this.startRowCount == 0 ? this.startRowCount : this.startRowCount - 1,
          rowend: this.endRowCount
        }
      };
     

    // Check if the payload has changed before making the API request
    this.xfservice.getdatafromfilters(this.formattedPayload).subscribe(
      (data) => {
        this.historyOrders = data.shipmentsdata;
        this.totalRecordsPaginator=data.totalcount;
        this.historyOrders.forEach(rec=>{
          rec.details.ServiceName = this.carrierServices.find(item=>item.ServiceCode == rec.details.CarrierDetails.ServiceName)?.ServiceName;
        });
        this.Org_historyOrders = this.historyOrders;
        // Update the displayed data
      },
      (error) => {
        // Handle errors if needed
      }
    );
  }

  openHistoryTableProperties() {
    this.HistorytableProperties_dialog = true;
  }

  applyHistoryFilters(status: any, event: any, element: any): void {
    var fromdate = '';
    var toDate = '';
    var conditions: any = {};
    if (
      this.history_filters['shipDateFrom'] != '' &&
      this.history_filters['shipDateto'] != ''
    ) {
      var shipDateFrom = this.history_filters['shipDateFrom'];
      var shipDateTo = this.history_filters['shipDateTo'];
      fromdate += shipDateFrom.getFullYear();
      if (shipDateFrom.getMonth() + 1 < 10) {
        fromdate += '-0' + (shipDateFrom.getMonth() + 1);
      } else fromdate += '-' + (shipDateFrom.getMonth() + 1);
      if (shipDateFrom.getDate() < 10)
        fromdate += '-0' + shipDateFrom.getDate();
      else fromdate += '-' + shipDateFrom.getDate();
      toDate += shipDateTo.getFullYear();
      if (shipDateTo.getMonth() + 1 < 10) {
        toDate += '-0' + (shipDateTo.getMonth() + 1);
      } else toDate += '-' + (shipDateTo.getMonth() + 1);
      if (shipDateTo.getDate() < 10) toDate += '-0' + shipDateTo.getDate();
      else toDate += '-' + shipDateTo.getDate();

      conditions['shipdate'] =
        "details->'HeaderInfo'->>'ShipDate' between '" +
        fromdate +
        "' and '" +
        toDate +
        "'";
    }
    var keys = Object.keys(this.history_filters);
    // alert(keys.length)
    keys.forEach((item, index) => {
      var condition = '';
      var fields: any = [];
      var dataConditions = '';
      if (item != 'shipDateFrom' && item != 'shipDateTo') {
        if (this.history_filters[item] != '') {
          fields = item.split('.');
          condition +=
            "upper(details->'" +
            fields[0] +
            "'->>'" +
            fields[1] +
            "')=upper('" +
            this.history_filters[item] +
            "')";

          dataConditions =
            dataConditions +
            ' ' +
            "upper(details->'" +
            fields[0] +
            "'->>'" +
            fields[1] +
            "')=upper('" +
            this.history_filters[item] +
            "')";
          conditions['condition' + index] = condition;
        }
      }
    });

    this.xfservice
      .getShipmentstByFilters(JSON.stringify(conditions))
      .subscribe((data: any) => {
        this.Org_historyOrders = data.shipmentsdata;
        this.historyOrders = data.shipmentsdata;
        element.hide(event);

        this.isDataLoaded = true;

      });
  }
  openHistoryDialog() {
    // this.historyOrders = [];
    this.history_Dialog = true;
    this.showOverlay = true;
    this.getShipments('')

  }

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

  applyManifestFilterGlobal($event: any, stringVal: any): void {
    if (($event.target as HTMLInputElement).value) {
      this.historyOrders = this.filterNestedArray(
        this.Org_historyOrders,
        ($event.target as HTMLInputElement).value
      );
    } else {
      this.historyOrders = Array.from(this.Org_historyOrders);
    }

  }

  filterNestedArray(jsonArray: any[], searchTerm: string): any[] {
    return jsonArray.filter((item) => {
      if (typeof item === 'object' && item !== null) {
        return Object.values(item).some(
          (value) => this.filterNestedArray([value], searchTerm).length > 0
        );
      }
      return String(item).includes(searchTerm);
    });
  }
  filterShipment: any;
 isrecentShipmentsBtn : boolean = false;
  filterHistoryShipment(search) {
    this.xfservice.getShippedShipmentByDocumentNo(search).subscribe({
      next: (response: any) => {
        
        if (Array.isArray(response) && response.length > 0) {
          this.shipment = response[0].details;
          if(this.shipment != undefined)
          {
            const value = this.form.get('selectedFilter')?.value;
            this.searchTerm = this.shipment.HeaderInfo.DocumentNumber;
            let status = this.shipment.HeaderInfo.Status;
            if(this.copyShipmentFlag){
              this.shipment.HeaderInfo.DocumentNumber = '';
              this.searchTerm = '';
              this.form.get('searchTerm')?.setValue('');
              status = 'Open';
              delete this.shipment.shipment_id;
            }
            if(status === "Shipped")
            {
              this.sharedService.setSelectedTab(3);
              this.dataEmitter.emit(this.shipment);
              this.updateHeaderFormData(this.shipment);
              const splitData = this.splitByInvoiceNumberShipped(this.shipment);
              console.log("splitData",splitData);
              this.maptoConsilidationTable(splitData);
              if (this.shipment.HeaderInfo.Status == 'Open'){
                this.deliveryNoChange();
              }
              this.isrecentShipmentsBtn = true;
            }
            else{
              this.dataEmitter.emit(this.shipment);
              this.updateHeaderFormData(this.shipment);
              const splitData = this.splitByInvoiceNumber(this.shipment);
              console.log("splitData",splitData);
              this.maptoConsilidationTable(splitData);
              if (this.shipment.HeaderInfo.Status == 'Open'){
                this.deliveryNoChange();
              }
            }
          
          }
        }
        else {
          // this.dataEmitter.emit(this.shipment);
          this.warningPopup.showWarning('Request ID not found');
          return;
        }
        if (this.isFromShipNow) {
          this.shipment.HeaderInfo.ShipmentType = "Business"
        }

      },
      error: (err) => {
        this.warningPopup.showWarning(err?.error?.Message ?? 'Request ID not found');
      },
    });
    if(this.overlayPanel){
    this.overlayPanel.hide();
    }
  }


  getfilterHistoryShipment(search) {
    let docNo = search.details.HeaderInfo.DocumentNumber;
    if(search.fromRecentShipment)
    {
      this.isrecentShipmentsBtn = true;
    }
    this.xfservice.getShippedShipmentByDocumentNo(docNo).subscribe({
      next: (response: any) => {
        
        if (Array.isArray(response) && response.length > 0) {
          this.shipment = response[0].details;
          if(this.shipment != undefined)
          {
            const value = this.form.get('selectedFilter')?.value;
            this.searchTerm = this.shipment.HeaderInfo.DocumentNumber;
            this.dataEmitter.emit(this.shipment);
            this.updateHeaderFormData(this.shipment);
            const splitData = this.splitByInvoiceNumber(this.shipment);
            console.log("splitData",splitData);
            this.maptoConsilidationTable(splitData);
            this.isrecentShipmentsBtn = true;
            this.cdr.detectChanges();
          }
        }
        else {
          // this.dataEmitter.emit(this.shipment);
          this.warningPopup.showWarning('Request ID not found');
          this.disableBtnConsolidation = false;
          this.isrecentShipmentsBtn = false;
          return;
        }
        if (this.isFromShipNow) {
          this.shipment.HeaderInfo.ShipmentType = "Business"
        }

      },
      error: (err) => {

      },
    });
    if(this.overlayPanel){
    this.overlayPanel.hide();
    }
  }


  updateHeaderFormData(data) {
    if (!data || !data['HeaderInfo']) {
      console.error('Invalid data format: Missing HeaderInfo');
      return;
    }
  
    const headerInfo = data['HeaderInfo'];
  
    this.form.get('selectedFilter')?.setValue(headerInfo['DocumentType']);
    this.form.get('searchTerm')?.setValue(headerInfo['ConsolidationId'] || headerInfo['DocumentNumber']);
    this.form.get('selectedConnection')?.setValue(headerInfo['FeederSystem']);
    
    // Set the pickupDate and shipDate if available, otherwise clear them
    this.form.get('pickupDate')?.setValue(headerInfo['ShipDate'] ? new Date(headerInfo['ShipDate']) : null);
    this.form.get('shipDate')?.setValue(new Date());
  }
  

  searchFilter() {
    // const searchTerm = !this.form.get('searchTerm')?.value
    //   ? this.searchId.toString()
    //   : this.form.get('searchTerm')?.value;

    let searchTerm = this.searchTerm || this.searchId;
    searchTerm = typeof searchTerm == 'string' ? searchTerm.trim() : searchTerm;

    const isValidSearchTerm =  /^[a-zA-Z0-9-]+$/.test(searchTerm);
    
    if (!searchTerm) {
      this.showWarning = true;
      this.warningPopup.showWarning('Please Enter Document Number');
    }  
    else if(!isValidSearchTerm) {
      this.showWarning = true;
      this.warningPopup.showWarning('Please Enter a Valid Document Number');
    } 
    else {
      const erp = this.form.get('selectedConnection').value;
      if (!this.dataSourceFromShipRequestFlag && !erp.startsWith('Ship Request') && ! erp.startsWith('Manual')) {
        const selectedOrderName = this.form.get('selectedFilter').value
        const orderCode=this.filters.find(item=>item.Name==selectedOrderName)?.code;
         const selectedERP = this.filteredERPOptions.find(item=> item.Name == erp);
        const param={
          ErpName: selectedERP?.code,
          Environment:'Qa',
          Operation:'GetDeliveryInfo',
          DeliveryNo:searchTerm,
          OrderType: orderCode
        }
        
        this.orderService.getOrderAcumaticaData(param).subscribe(
          (data) => {
            if (data) {
              this.mapShipment(data)
            }
            else {
              // this.warningPopup.showWarning('Request ID not found');
              this.filterHistoryShipment(searchTerm);
            }
          },
          (error) => {
            // this.warningPopup.showWarning(error?.error?.Message ?? 'Request ID not found');
            this.filterHistoryShipment(searchTerm);
          }
        );
      } else {
        this.filterHistoryShipment(searchTerm);
      };
    }
  }

  shipmentTypes: any[] = [
    { label: 'Open', value: 'Open' },
    { label: 'Planning', value: 'Planning' },
    { label: 'Planned', value: 'Planned' },
    { label: 'Shipped', value: 'Shipped' },
    { label: 'Cancelled', value: 'Cancelled' },
    { label: 'Ship Request Profiles', value: 'Ship Request Profiles' },
  ];
  selectedShipmentType: string = 'Shipped';

  shipments: any[] = [];

  openTimelineSidebar(event) {
    this.getTimelineData();
    setTimeout(() => {
      this.showOverlaypopup(event);
    }, 0);
  }
  showOverlaypopup(event: Event) {
    if (this.overlayPanel) {
      this.overlayPanel.toggle(event); // Pass the event to correctly position it
    } else {
      console.error('Overlay panel is not available yet');
    }
  }


  getTimelineData(): void {
    try {
      const payload = {
        "user_id": this.userName.body.user_id,
        "filters":
        {
          "status": this.selectedShipmentType,
          "locationid": this.xhistoryLocationId
        }
      }
      this.shipNowService.getHistoryData(payload).toPromise()
        .then(data => {
          this.shipments = data;
          this.shipments.forEach(item => item.fromRecentShipment = true);
          console.log(" this.shipments", this.shipments);
          // this.connections = data.erp;
          // this.filters = data.ordertypes;
        })
        .catch((error) => {
        });
    } catch (error) {
    }
  }
  getServiceName(serviceCode: string): string {
    const service = this.services.find(s => s.ServiceCode === serviceCode);
    return service ? service.ServiceName : ''; // Return a default value if not found
  }
  // Filtered shipments based on selectedShipmentType, sorted by ShipDate, and limited to the top 20 recent
  get filteredShipments() {
    return this.shipments
      .filter(shipment =>
        shipment && shipment.details && shipment.details.HeaderInfo.Status === this.selectedShipmentType
      )
      .sort((a, b) => new Date(b.details.HeaderInfo.ShipDate).getTime() - new Date(a.details.HeaderInfo.ShipDate).getTime())
      .slice(0, 20);  // Get only the top 20 recent shipments
  }


  onShipmentTypeChange(event: any): void {
    console.log(event.value);  // Check the selected value
    this.selectedShipmentType = event.value;  // Assign the selected value to your model
    this.getTimelineData();  // Trigger API call
  }
  searchTerm: any;
  selectHistory(shipment: any) {
    const shipDate = new Date(shipment?.details?.HeaderInfo?.ShipDate);
    const feederSystem = shipment?.details?.HeaderInfo?.FeederSystem;
    // Log to ensure data is set
    const documentType = shipment?.details?.HeaderInfo?.DocumentType;
    // const selectedFilter = this.filters.find(
    //   (filter) => filter.Name === documentType
    // );
    this.form.controls['selectedFilter'].setValue(documentType);
    this.HistoryService.setHistory(shipment);
    this.searchTerm = shipment?.details?.HeaderInfo?.DocumentNumber;
    this.form.patchValue({
      pickupDate: shipDate,
      shipDate: this.today,
      selectedConnection: feederSystem,
    });
  }

  populateData() {
    console.log("called");
    let erp = this.form.get('selectedConnection').value;
    let documentid: any = this.form.get('selectedFilter').value;
    let shipdate = this.form.get('shipDate').value;
    const date = new Date(shipdate);
    
    const constructPayload = {
      FeederSystem: erp,
      DocumentNumber: this.searchTerm || this.rowDataFromShipRequest.getData(),
      DocumentType: documentid,
      ShipDate: date?.toISOString(),
      ShipmentType: erp || '', // If there's a form control for ShipmentType
      Location: this.locationId, // If there's a form control for Location
      ERP: erp,
      TotalWeight: '020', // Default to "020" if not set
    };
    console.log(constructPayload);
    this.dataService.setDashboardData(constructPayload);
  }

  refreshForm() {
    this.triggerRefresh.emit(); // Emit event to parent
    this.rowDataFromShipRequest.setData('');
    this.sharedService.updateInvoiceNumber(null);
    this.ngOnInit();
    this.shipment=[];
    this.form.get('searchTerm')?.setValue('');
    this.form.controls['selectedFilter'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.OrderType || 'Delivery Order');
    this.form.controls['selectedConnection'].setValue(this.LocationMasterData?.defaultconfiguration?.[0]?.ConnectTo ||'Manual');
    this.consolidationShipRequests = [];
    this.consolidatedID ="";
    this.sendFilteredData = [];
    this.additionalInfo = "";
    this.isrecentShipmentsBtn = false;
    this.disableBtnConsolidation = false;
    this.isConsolidated = false;
    this.cdr.detectChanges();
    this.cursorFocus.nativeElement.focus();
    // window.location.reload();
  }


  applyCustomFilter(event: Event, field: string) {
    const inputValue = (event.target as HTMLInputElement).value.toLowerCase();

    this.historyOrders = this.Org_historyOrders.filter(order => {
      // Access the nested property using a helper function
      const fieldValue = this.resolveField(order, field);
      return fieldValue?.toString().toLowerCase().includes(inputValue);
    });

    this.cdr.detectChanges();  // Ensure Angular updates the UI
  }

  // Helper method to safely access nested properties
  private resolveField(obj: any, path: string) {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }

  // getFormValues() {
  //   let erp = this.form.get('selectedConnection').value;
  //   let documentid: any = this.form.get('selectedFilter').value;
  //   let shipdate = this.form.get('shipDate').value;
  //   const date = new Date(shipdate);
    
  //   const constructPayload = {
  //     FeederSystem: erp,
  //     DocumentNumber: this.searchTerm || this.rowDataFromShipRequest.getData(),
  //     DocumentType: documentid,
  //     ShipDate: date?.toISOString(),
  //     ShipmentType: erp || '', // If there's a form control for ShipmentType
  //     Location: this.locationId, // If there's a form control for Location
  //     ERP: erp,
  //     TotalWeight: '020', // Default to "020" if not set
  //   };
  //   return constructPayload
  // }
  getFormValues() {
    console.log("called get form values", this.consolidatedID);
    
    // Check if consolidation data is available
    if (this.consolidationShipRequests?.length > 0) {
      // Take the base data from the first index
      const baseObject = { ...this.consolidationShipRequests[0] };
  
      // Combine items from all requests into a single array
      const combinedItems = this.consolidationShipRequests.reduce((acc, request) => {
        if (Array.isArray(request.Items)) {
          acc.push(...request.Items);
        }
        return acc;
      }, []);
  
      // Combine document numbers into a comma-separated string
      const combinedDocumentNumbers = this.consolidationShipRequests
        .map((request) => request.HeaderInfo?.DocumentNumber)
        .filter((docNumber) => !!docNumber) // Filter out undefined/null document numbers
        .join(',');
  
      // Add consolidation-specific fields
      const consolidatedPayload = {
        FeederSystem: baseObject.HeaderInfo?.FeederSystem || '',
        DocumentNumber: combinedDocumentNumbers,
        DocumentType: baseObject.HeaderInfo?.DocumentType || '',
        ShipDate: this.form.get('shipDate').value || baseObject.HeaderInfo?.ShipDate || '',
        ShipmentType: baseObject.HeaderInfo?.ShipmentType || '',
        Location: baseObject.HeaderInfo?.Location || '',
        ERP: baseObject.HeaderInfo?.ERP || '',
        TotalWeight: baseObject.HeaderInfo?.TotalWeight || '',
        InvoiceNo: combinedDocumentNumbers,
        IsConsolidation: true,
        ConsolidationId: this.consolidatedID,
      };
  
      return consolidatedPayload;
    }
  
    // Default to form-based data
    let erp = this.form.get('selectedConnection').value;
    let documentid: any = this.form.get('selectedFilter').value;
    let shipdate = this.form.get('shipDate').value;
    const date = new Date(shipdate);
  
    const formBasedPayload = {
      FeederSystem: erp,
      DocumentNumber: this.searchTerm || this.rowDataFromShipRequest.getData(),
      DocumentType: documentid,
      ShipDate: date?.toISOString(),
      // ShipmentType: erp || '', // If there's a form control for ShipmentType
      ShipmentType: 'Business',
      Location: this.locationId, // If there's a form control for Location
      ERP: erp,
      TotalWeight: '020', // Default to "020" if not set
    };
  
    return formBasedPayload;
  }
  
  initializeForm() {
    const currentDate = new Date();
    const nextWeekDate = new Date();
    nextWeekDate.setDate(currentDate.getDate() - 6);

    this.filterForm = this.fb.group({
      locationid: [''],
      carrier: [''],
      fromdate: [nextWeekDate],
      todate: [currentDate],
      feedersystem: [''],
      deliveryno: [''],
      shiptocompany: [''],
      status: ['']
    });
  }
  updateRowStartEnd(start: number, end: number) {
    // Update rowstart and rowend dynamically
    this.rowStart = start;
    this.rowEnd = end;
    this.filterForm.get('filters').get('rowstart').setValue(this.rowStart);
    this.filterForm.get('filters').get('rowend').setValue(this.rowEnd);
  }

  filterCarriersByLocation(locationId: number) {
    // Filter carrier options based on selected location
    this.filteredCarrierOptions = this.carrierOptions.filter(carrier => carrier.LocationId == locationId);
    this.filteredCarrierOptions = [
      { CarrierName: "Select", Id: "" },
      ...this.filteredCarrierOptions
    ];
    // Reset carrier selection when the location changes
    this.filterForm?.get('carrier').patchValue(null);
  }
  filterERPByLocation(locationId: number) {
    this.filteredERPOptions = this.connections.filter(carrier => carrier.LocationId == locationId);
    this.filteredERPOptions = this.connectionsConsolidations.filter(carrier => carrier.LocationId == locationId);

    this.filteredERPOptions = [
      { Name: "Select", Id: "" },
      ...this.filteredERPOptions
    ];
    // Reset carrier selection when the location changes
    this.filterForm?.get('feedersystem').patchValue(null);
  }
  minShipToDate: Date | null = null;

  onFromDateSelect(event: any): void {
    const selectedFromDate = event;
    this.minShipToDate = selectedFromDate ? new Date(selectedFromDate) : null;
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

  async mapShipment(data) {
    console.log(data);
    this.shipment = []
    // Map ShipTo Address
    const shipTo = data.addresses.find(address => address.addressType === "ShipTo");
    if (shipTo) {
      this.shipment.ShipTo = {
        id: '',
        CITY: shipTo.city,
        EMAIL: shipTo.email,
        PHONE: shipTo.phone,
        STATE: shipTo.state,
        COMPANY: shipTo.company,
        CONTACT: shipTo.contact,
        COUNTRY: shipTo.country,
        ZIPCODE: shipTo.zipCode,
        IsActive: true,
        AddressLine3: shipTo.streetLine3,
        ADDRESS_LINE1: shipTo.streetLine1,
        ADDRESS_LINE2: shipTo.streetLine2
      };
    }
    const shipFrom = data.addresses.find(address => address.addressType === "ShipFrom");
    if (shipFrom) {
      this.shipment.ShipFrom = {
        id: '',
        CITY: shipFrom.city,
        EMAIL: shipFrom.email,
        PHONE: shipFrom.phone,
        STATE: shipFrom.state,
        COMPANY: shipFrom.company,
        CONTACT: shipFrom.contact,
        COUNTRY: shipFrom.country,
        ZIPCODE: shipFrom.zipCode,
        IsActive: true,
        AddressLine3: shipFrom.streetLine3,
        ADDRESS_LINE1: shipFrom.streetLine1,
        ADDRESS_LINE2: shipFrom.streetLine2
      };
    }
    else{
      let rowdata = this.Original_LocationMasterData?.location?.find((item: any) =>
        item.LocationId == this.locationId)
      this.shipment.ShipFrom = {
        LOCATIONID: rowdata.LocationId,
        LOCATIONNAME: rowdata.LocationName,
        COMPANY: rowdata.LocationName,
        CONTACT: rowdata.Contact,
        ADDRESS_LINE1: rowdata.AddressLine1,
        ADDRESS_LINE2: rowdata.AddressLine2 || '',
        CITY: rowdata.City,
        STATE: rowdata.State,
        ZIPCODE: rowdata.ZipCode,
        COUNTRY: rowdata.Country,
        PHONE: rowdata.Phone,
        EMAIL: rowdata.Email
      }

    }
    // Map Items
    this.shipment.Items = data.items.filter(item=>!item?.huid).map(item => ({
      LocationId: '',
      ItemNo: item.itemId,
      ProductNo: item.itemId,
      Description: item.itemDescription,
      Quantity: item?.shippedQuantity || item?.totalQuantity,
      UnitCost: item.unitPrice,
      UnitWeight: item.unitWeight,
      Dimension: '',
      HTSCode: '',
      epc: '',
      IsActive: true,
      id: '',
      opT1 : item.opT1,
      opT2 : item.opT2,
      erpPackageId : item.erpPackageId || ''
    }));
    this.shipment.ItemToBePack=[]
    let formatDimension = (value: number) => value % 1 === 0 ? value.toFixed(0) : value.toString();
    data?.packages?.forEach((handlingUnit)=>{
      if(handlingUnit?.length != null && handlingUnit?.width != null && handlingUnit?.height != null && 
        handlingUnit.length > 0 && handlingUnit.width > 0 && handlingUnit.height > 0){
        handlingUnit.dimension = `${formatDimension(Number(handlingUnit.length))}X${formatDimension(Number(handlingUnit.width))}X${formatDimension(Number(handlingUnit.height))}`;
      }
      const handlingUnitItem=data?.items?.filter((item)=>
        handlingUnit?.huid==item?.huid
      ).map(item => ({
        LocationId: '',
        ItemNo: item.itemId,
        opT1 : item.opT1,
        opT2 : item.opT2,
        erpPackageId : item.erpPackageId || '',
        ProductNo: item.itemId,
        Description: item.itemDescription,
        Quantity: item?.shippedQuantity || item?.totalQuantity,
        UnitCost: item.unitPrice,
        UnitWeight: item.unitWeight,
        Dimension: item?.dimension || handlingUnit?.dimension || '',
        HTSCode: '',
        epc: '',
        IsActive: true,
        id: '',
        ERPHandlingUnit: handlingUnit?.huid,
      }));
      this.shipment?.ItemToBePack.push(handlingUnitItem);
    })

    await this.packAllItems(this.shipment?.ItemToBePack);

    // Map Carrier Details
    this.shipment.CarrierDetails = {
      Carrier: data.shipmentInformation.carrier,
      ServiceName: data.shipmentInformation.service,
      PaymentType: data.shipmentInformation.freightPayorType,
      ShippingAccount: data.shipmentInformation.freightPayorAccountNumber,
      BillingAccount: "",
      BillingCountry: "",
      BillingZipCode: "",
      Reference1: data.shipmentInformation.carrierReference1,
      Reference2: data.shipmentInformation.carrierReference2,
      Reference3: "",
      Reference4: "",
      Note: data.shipmentInformation.shippingNotes,
      UserId: "",
      Password: "",
      AccessKey: ""
    };
    if (this.isFromShipNow) {
      this.shipment.HeaderInfo = {};
      this.shipment.HeaderInfo.ShipmentType = "Business";
      this.shipment.HeaderInfo.DocumentNumber = data.deliveryNo;
    }
    delete this.shipment?.ItemToBePack;
    this.dataEmitter.emit(this.shipment);
  }

  handlePageRangeChange(event: { start: number, end: number }) {
    this.startRowCount = event.start;
    this.endRowCount = event.end;
    this.getShipments('');
  }

  async packAllItems(ItemToBePack) {
    for (let i = 0; i < ItemToBePack.length; i++) {
      const validProducts = ItemToBePack[i]
      .filter(product =>
        product.ProductNo &&
        product.Quantity > 0 &&
        product.Description 
      )
      .map(product => {
        // const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: product.balanceQuantity,
          dimensionvalue: product.Dimension
        };
      });

    // Prepare the payload
    const payload = {
      ItemsInfo: validProducts,
      SpecialServices: {},
      Weightunits: '',
      DimensionUnits: '',
      Sno: 1,
      IsInternal: true,
    };

    const response= await lastValueFrom(this.shipNowService.packAllItems(payload));
      console.log(response);

      // updating this field for shipping rates 
      if (response && response.ItemsInfo) {
        // Mapping ItemsInfo from response to package structure
        const newPackages = [{
          ItemsInfo: response.ItemsInfo.map(item => ({
            ItemNo: item.ProductNo,
            ProductNo: item.ProductNo,
            Description: item.Description || '',
            IsDG: false,
            UnitCost: item.unitCost || item.UnitCost || '',  // Map UnitCost if needed
            UnitWeight: item.unitWeight || '',
            Dimension: item.Dimension === 'Select' ? '' : (item.Dimension?.match(/\(([^)]+)\)/)?.[1] || item.Dimension),
            HTSCode: item.HTSCode || '',
            ECCN: '',
            UN: '',
            Class: '50',
            NMFC: '',
            Category: '',
            IsSerial: null,
            IsBatch: null,
            IsStackable: null,
            IsActive: true,
            LocationId: '',
            id: item.id || 1,
            Sno: 1,
            Quantity: item.Quantity,
            Partial: item.Quantity,
            Balance: 0,
            ERPHandlingUnit: item.ERPHandlingUnit
          })),
          SpecialServices: {},  // Retain special services if needed
          Weightunits: response.Weightunits || '',
          DimensionUnits: response.DimensionUnits || '',
          Sno: 1,  // Adjust as needed
          HU: response.HU,
          Weight: response.Weight ? response.Weight.toString() : 2,
          Dimension: response.ItemsInfo?.[0]?.Dimension,
          PackageSpecialServiceTyeps: []
        }];
        

        // Append the new packages to the existing Packages
        if (!this.shipment.Packages){
          this.shipment.Packages=[]
        }

        this.shipment.Packages =[...this.shipment.Packages, ...newPackages]; // Keep only the first package
      }

    }

     
  }

  // COnsolidation Code 
  isImageDialogVisible = false;
  pdfserviceName : any;
  previewUrl : any;
  locationMasterData:any;
  footerlenght: any = '';
  shipRequests: any = [];
  selectedLocation:any;
  additionalInfo: string = ''; // For storing the input value
  locationData :any;
  filteredShipRequests: any[] = []; // Filtered data array
  selectedBatchID: string = ''; // To store selected BatchID
  sendFilteredData : any = [];
  voidBtnEnable = false;
  shipbtnDisable = false;
  isProcessing = false;
  postColumns: any[] = [];
  selectedCarrier :any;
  selectedCarrierType : any;
  selectedShippingStatusData : any;
  filterEventData : any;
  displayTrackStatusArray : any;
  mandatoryColumns = [
    'Request ID/Label ID',
    'Created Date',
    'Ship Date',
    'Ship Method',
    'Service Name',
    'Tracking Number',
    'Status',
    'Ship To Contact',
    'Ship To Company',
    
  ];
  mandatoryColumnsConsolidation = [
    'Request ID/Label ID',
    'Created Date',
    'Ship Date',
    'Ship Method',
    'Service Name',
    'Ship To Contact',
    'Ship To Company',
    
  ];
  finalColumns: any;
  ConfigKey = 'consolidate';
  progressDetails: any = {
    pageTitle: 'Batch Shipping',
    buttonTitle: 'Create Batch',
    isButtonAvl: true,
  };

  consolidationShipRequests : any = [];
//   getOpenOrders() {
//     let payload = this.additionalInfo;

//     this.xfservice.getOpenOrders(payload).subscribe((data) => {
//         const validData = data.filter((item: any) => {
//             const details = item.details;
//             return details && Object.keys(details).length > 1;
//         });

//         if (validData.length > 0) {
//           this.additionalInfo = ''
//             const details = validData[0].details;
//             const currentShipTo = details.ShipTo;
//             if(details.HeaderInfo.Status === "Shipped")
//             {
//             //   this.messageService.add({
//             //     key: 'tc',
//             //     severity: 'error',
//             //     summary: 'Consolidation Error',
//             //     detail: 'Order already shipped, consolidation is not possible.',
//             // });
//             this.warningPopup.showWarning('Order already shipped, consolidation is not possible.');
//             return;
//             }

//             if (!this.baseShipToData) {
//                 this.baseShipToData = currentShipTo;
//                 details.isMismatched = false;  // Initial data has no mismatch
//                 this.sendFilteredData = [details];
//             } else {
//                 if (this.isSameShipTo(currentShipTo, this.baseShipToData)) {
//                     details.isMismatched = false;
//                     this.sendFilteredData.push(details);
//                 } else {
//                     details.isMismatched = true;  // Mark this record as mismatched
//                     this.sendFilteredData.push(details);
                    
//                     this.messageService.add({
//                         key: 'tc',
//                         severity: 'error',
//                         summary: 'Consolidation Error',
//                         detail: 'The ShipTo details do not match the base shipment, consolidation is not possible.',
//                     });
//                 }
//             }

//             // Update consolidationShipRequests and trigger change detection
//             const uniqueData = this.sendFilteredData.filter(
//               (newItem) => !this.consolidationShipRequests.some(existingItem => existingItem.id === newItem.id)
//           );
      
//           // Update `consolidationShipRequests` with only unique data
//           this.consolidationShipRequests = [...this.consolidationShipRequests, ...uniqueData];
      
//           console.log('Updated consolidationShipRequests:', this.consolidationShipRequests);
//             this.isDataLoaded = true;
//             this.cdr.detectChanges();
//         } else {
//             this.messageService.add({
//                 key: 'tc',
//                 severity: 'error',
//                 summary: 'Quick Ship',
//                 detail: 'Invalid document number. Please enter a valid document number.',
//             });
//             this.warningPopup.showWarning('Invalid document number. Please enter a valid document number.');
//         }
//     });
// }
// getOpenOrders() {
//   const payload = this.additionalInfo;
//   if(this.additionalInfo === "")
//   {
//     this.warningPopup.showWarning('Please enter delivery number to consolidate.');
//     return;
//   }

//   this.xfservice.getOpenOrders(payload).subscribe((data) => {
//     const validData = data.filter((item: any) => {
//       const details = item.details;
//       return details && Object.keys(details).length > 1;
//     });

//     if (validData.length > 0) {
//       this.additionalInfo = '';
//       const details = validData[0].details;
//       const currentShipTo = details.ShipTo;

//       if (details.HeaderInfo.Status === 'Shipped') {
//         this.warningPopup.showWarning('Order already shipped, consolidation is not possible.');
//         return;
//       }

//       // Check and update baseShipToData
//       if (!this.baseShipToData) {
//         this.baseShipToData = currentShipTo;
//         details.isMismatched = false;
//         this.sendFilteredData = [details];
//       } else {
//         // Compare with baseShipToData
//         if (this.isSameShipTo(currentShipTo, this.baseShipToData)) {
//           details.isMismatched = false;
//           this.sendFilteredData.push(details);
//         } else {
//           details.isMismatched = true;
//           this.sendFilteredData.push(details);
//           // this.messageService.add({
//           //   key: 'tc',
//           //   severity: 'error',
//           //   summary: 'Consolidation Error',
//           //   detail: 'The ShipTo details do not match the base shipment, consolidation is not possible.',
//           // });
//           this.warningPopup.showWarning('The ShipTo details do not match the base shipment, consolidation is not possible..');
//         }
//       }

//       // Update consolidationShipRequests with unique and matched data only
//       const uniqueData = this.sendFilteredData.filter(
//         (newItem) =>
//           !this.consolidationShipRequests.some((existingItem) => existingItem.id === newItem.id) &&
//           !newItem.isMismatched
//       );
//       console.log('Updated uniqueData:', uniqueData);

//       this.consolidationShipRequests = [...this.consolidationShipRequests, ...uniqueData];
//       console.log('Updated consolidationShipRequests:', this.consolidationShipRequests);

//       this.isDataLoaded = true;
//       this.cdr.detectChanges();
//     } else {
//       // this.messageService.add({
//       //   key: 'tc',
//       //   severity: 'error',
//       //   summary: 'Quick Ship',
//       //   detail: 'Invalid document number. Please enter a valid document number.',
//       // });
//       this.warningPopup.showWarning('Invalid document number. Please enter a valid document number.');
//     }
//   });
// }
disableBtnConsolidation : boolean = false;
maptoConsilidationTable(data)
{ 
  let createData : any = [];
  const validData = data;

  if (validData?.[0]?.HeaderInfo.Status === 'Shipped') {
    console.log("this.validData",validData);

    this.consolidatedID = validData?.[0]?.HeaderInfo.ConsolidationId;
    this.additionalInfo = validData?.[0]?.HeaderInfo.ConsolidationId;
    this.disableBtnConsolidation = true;
    // this.warningPopup.showWarning('Order already shipped, consolidation is not possible.');
    // return;
  }
  validData.forEach((item: any) => {
    const details = item;
    console.log('Processing details:', details);

    // Handling Status and Open/Close logic
    if (details?.HeaderInfo?.Status === 'Open') {
      details.items = this.generateOpenItems(details);
      details.isOpenStatus = true;
      console.log('Status is Open:', details);
    } else if (details?.HeaderInfo?.Status === 'Shipped') {
      details.items = this.generateItems(details);
      details.isOpenStatus = false;
      console.log('Status is Shipped:', details);
    } else if (details?.HeaderInfo?.Status === 'Cancelled') {
      details.items = this.generateItems(details);
      details.isOpenStatus = false;
      console.log('Status is Cancelled:', details);
    } else {
      details.items = this.generateItems(details);
      details.isOpenStatus = false;
      console.log('Status is Other:', details);
    }

    // Handling TrackingNumber
    if (details?.Packages && details.Packages.length > 0) {
      const trackingNumber = details.Packages.find(pkg => pkg.TrackingNumber)?.TrackingNumber;
      details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
      console.log('Tracking number:', details.TrackingNumber);
    }

    // Handling CarrierDetails and ServiceName
    if (details?.CarrierDetails) {
      console.log('CarrierDetails found:', details.CarrierDetails);
      const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
      console.log('ServiceName to match:', serviceCodeToMatch);
      console.log('ServiceName to match:', this.carrierServices);
      // Iterate through the carrierservices array and update the matching object
      this.carrierServices.forEach(service => {
        if (
            service.CarrierName === "RL" &&
            service.ServiceName === "Standard" &&
            service.ServiceCode === "STF"
        ) {
            service.ServiceCode = "STD"; // Update ServiceCode
        }
      });
      const matchedService = this.carrierServices.find(service => service.ServiceCode === serviceCodeToMatch);
      console.log('Matched service:', matchedService);

      if (matchedService) {
        const serviceName = matchedService.ServiceName;
        const invoice = details.HeaderInfo.InvoiceNo;
        const conid = details.HeaderInfo.DocumentNumber;
        console.log('Matched invoice:', invoice);

        console.log('Matched Service:', matchedService);
        console.log('Service name found:', serviceName);
        createData.push({
          ...details,
          HeaderInfo: {
            ...details.HeaderInfo, // Preserve existing header fields
            DocumentNumber: invoice, // Add fallback if InvoiceNo is undefined
          },
          TrackingNumber: details?.TrackingNumber,
          ServiceName: serviceName,
          ConsolidationID : conid
          });
          this.cdr.detectChanges();
      } else {
        console.log('No matched service found for:', details?.TrackingNumber);
      }
    } else {
      console.log('No CarrierDetails found for:', details);
    }
  });
  this.cdr.detectChanges();
  console.log("this.createData", createData);

  this.consolidationShipRequests = createData;
  
} 
unsavedData : any = [];
// getOpenOrders() {
//   const payload = this.additionalInfo;
  
//   if (this.additionalInfo === "") {
//     this.warningPopup.showWarning('Please enter delivery number to consolidate.');
//     return;
//   }

//   this.xfservice.getOpenOrders(payload).subscribe((data) => {
//     const validData = data.filter((item: any) => {
//       const details = item.details;
//       return details && Object.keys(details).length > 1;
//     });

//     if (validData.length > 0) {
//       this.additionalInfo = '';
//       const details = validData[0].details;
//       const currentShipTo = details.ShipTo;

//       if (details.HeaderInfo.Status === 'Shipped') {
//         this.warningPopup.showWarning('Order already shipped, consolidation is not possible.');
//         return;
//       }

//       // Check and update baseShipToData
//       if (!this.baseShipToData) {
//         this.baseShipToData = currentShipTo;
//         details.isMismatched = false;
//         this.sendFilteredData = [details];
//       } else {
//         // Compare with baseShipToData
//         if (this.isSameShipTo(currentShipTo, this.baseShipToData)) {
//           details.isMismatched = false;
//           this.sendFilteredData.push(details);
//         } else {
//           details.isMismatched = true;
//           this.sendFilteredData.push(details);
//           this.warningPopup.showWarning('The ShipTo details do not match the base shipment, consolidation is not possible.');
//         }
//       }

//       // Update consolidationShipRequests with unique and matched data only
//       const uniqueData = this.sendFilteredData.filter(
//         (newItem) =>
//           !this.consolidationShipRequests.some((existingItem) => existingItem.id === newItem.id) &&
//           !newItem.isMismatched
//       );

//       // Log for debugging
//       console.log('Updated uniqueData:', uniqueData);

//       // Update consolidationShipRequests to add unique entries
//       this.consolidationShipRequests = [...this.consolidationShipRequests, ...uniqueData];
//       console.log('Updated consolidationShipRequests:', this.consolidationShipRequests);
//       localStorage.setItem('consolidationResponses', JSON.stringify(this.consolidationShipRequests));
//       this.markAsChanged(); // Track unsaved changes
//       localStorage.setItem('consolidationTimestamp', Date.now().toString());
//       this.initializeFilters();
//       this.loadStoredResponses();
//       this.cdr.detectChanges(); // Manually trigger change detection
//       this.isDataLoaded = true;
//       this.cdr.detectChanges();
//     } else {
//       this.warningPopup.showWarning('Invalid document number. Please enter a valid document number.');
//     }
//   });
// }
// getOpenOrders() {
//   const payload = this.additionalInfo;

//   if (this.additionalInfo === "") {
//     this.warningPopup.showWarning('Please enter a delivery number to consolidate.');
//     return;
//   }

//   this.xfservice.getOpenOrders(payload).subscribe((data) => {
//     const validData = data.filter((item: any) => {
//       const details = item.details;
//       return details && Object.keys(details).length > 1;
//     });

//     if (validData.length > 0) {
//       this.additionalInfo = '';
//       const details = validData[0].details;
//       const currentShipTo = details.ShipTo;

//       if (details.HeaderInfo.Status === 'Shipped') {
//         this.warningPopup.showWarning('Order already shipped, consolidation is not possible.');
//         return;
//       }

//       // Check and update baseShipToData
//       if (!this.baseShipToData) {
//         this.baseShipToData = currentShipTo;
//         details.isMismatched = false;
//         this.sendFilteredData = [details];
//       } else {
//         // Compare with baseShipToData
//         if (this.isSameShipTo(currentShipTo, this.baseShipToData)) {
//           details.isMismatched = false;
//           this.sendFilteredData.push(details);
//         } else {
//           details.isMismatched = true;
//           this.sendFilteredData.push(details);
//           this.warningPopup.showWarning('The ShipTo details do not match the base shipment, consolidation is not possible.');
//         }
//       }

//       // Update consolidationShipRequests with unique and matched data only
//       const uniqueData = this.sendFilteredData.filter(
//         (newItem) =>
//           !this.consolidationShipRequests.some((existingItem) => existingItem.id === newItem.id) &&
//           !newItem.isMismatched
//       );

//       // Log for debugging
//       console.log('Updated uniqueData:', uniqueData);

//       // Add unique entries and track new data
//       this.consolidationShipRequests = [...this.consolidationShipRequests, ...uniqueData];
//       console.log('Updated consolidationShipRequests:', this.consolidationShipRequests);

//       // Track new unsaved data if this is not the first consolidation
//       if (this.isConsolidated) {
//         if (!this.unsavedData) {
//           this.unsavedData = [];
//         }
//         this.unsavedData.push(...uniqueData);
//         console.log('Tracked unsavedData:', this.unsavedData);
//         this.markAsChanged(); // Mark unsaved changes
//       }

//       localStorage.setItem('consolidationResponses', JSON.stringify(this.consolidationShipRequests));
//       localStorage.setItem('consolidationTimestamp', Date.now().toString());
//       this.initializeFilters();
//       this.loadStoredResponses();
//       this.cdr.detectChanges(); // Manually trigger change detection
//       this.isDataLoaded = true;
//       this.cdr.detectChanges();
//     } else {
//       this.warningPopup.showWarning('Invalid document number. Please enter a valid document number.');
//     }
//   });
// }
getOpenOrders() {
  const payload = this.additionalInfo;

  if (!payload) {
    this.warningPopup.showWarning('Please enter a delivery number to consolidate.');
    return;
  }

  // Check if additionalInfo starts with "CONS"
  if (payload.startsWith('CN')) {
    // Call filterHistoryShipment with the appropriate data
    let payloadToSend = {
      id : payload
    }
    this.xfservice.getConsolidationOrdersbyID(payloadToSend).subscribe({next:(data) => {
        const validData = data.results.details.Consolidated;
        console.log("validData",validData);
        this.additionalInfo = validData.HeaderInfo.ConsolidationId;
        this.consolidatedID = validData.HeaderInfo.ConsolidationId;
        let status = validData.HeaderInfo.Status;
        if (validData?.HeaderInfo?.Location){
          validData.HeaderInfo.LocationName = this.Original_LocationMasterData?.location?.find(item=> item?.LocationId  == validData?.HeaderInfo?.Location)?.LocationName;
        }
        console.log("status", status);
        if(status === "Open")
        {
          this.shipment = validData;
          const splitData = this.splitByInvoiceNumber(this.shipment);
          console.log("splitData",splitData);
          this.splitDataConsolidation = splitData;
          this.maptoConsilidationTable(splitData);
          this.consolidation_dialog = false;
          this.isConsolidated = true;
        }
        else if (status === "Shipped")
        {
          this.shipment = validData;
          const splitData = this.splitByInvoiceNumberShipped(this.shipment);
          console.log("splitData",splitData);
          this.splitDataConsolidation = splitData;
          this.maptoConsilidationTable(splitData);
          this.consolidation_dialog = false;
          this.isConsolidated = true;
          this.isrecentShipmentsBtn = true;
        }
        else{
          this.shipment = validData;
          const splitData = this.splitByInvoiceNumberShipped(this.shipment);
          console.log("splitData",splitData);
          this.splitDataConsolidation = splitData;
          this.maptoConsilidationTable(splitData);
          this.consolidation_dialog = false;
          this.isConsolidated = true;
        }
    },
      
    error: (err) => {
      this.warningPopup.showWarning(err?.error?.message ?? err?.error?.error );
    }
     
    });

    return;
  }

  // Existing logic for other cases
  this.xfservice.getOpenOrders(payload).subscribe((data) => {
    const validData = data.filter((item: any) => {
      const details = item.details;
      return details && Object.keys(details).length > 1;
    });

    if (validData.length > 0) {
      this.additionalInfo = '';
      const details = validData[0].details;
      const currentShipTo = details;

      if (details.HeaderInfo.Status === 'Shipped') {
        this.warningPopup.showWarning('Order already shipped, consolidation is not possible.');
        return;
      }
      if (details?.HeaderInfo?.Location){
        details.HeaderInfo.LocationName = this.Original_LocationMasterData?.location?.find(item=> item?.LocationId  == details?.HeaderInfo?.Location)?.LocationName;
      }

      // Check and update baseShipToData
      if (!this.baseShipToData) {
        this.baseShipToData = currentShipTo;
        details.isMismatched = false;
        this.sendFilteredData = [details];
      } else {
        // Compare with baseShipToData
        if (this.checkDetailsIsSame(currentShipTo?.ShipTo, this.baseShipToData?.ShipTo)) {
          details.isMismatched = false;
          this.sendFilteredData.push(details);
        } else {
          // details.isMismatched = true;
          // this.sendFilteredData.push(details);
          this.warningPopup.showWarning('The ShipTo details do not match the base shipment, consolidation is not possible.');
        }
      }

      // Update consolidationShipRequests with unique and matched data only
      const uniqueData = this.sendFilteredData.filter(
        (newItem) =>
          !this.consolidationShipRequests.some((existingItem) => existingItem.id === newItem.id) &&
          !newItem.isMismatched
      );

      // Log for debugging
      console.log('Updated uniqueData:', uniqueData);

      // Add unique entries and track new data
      this.consolidationShipRequests = [...this.consolidationShipRequests, ...uniqueData];
      console.log('Updated consolidationShipRequests:', this.consolidationShipRequests);

      // Track new unsaved data if this is not the first consolidation
      if (this.isConsolidated) {
        if (!this.unsavedData) {
          this.unsavedData = [];
        }
        this.unsavedData.push(...uniqueData);
        console.log('Tracked unsavedData:', this.unsavedData);
        this.markAsChanged(); // Mark unsaved changes
      }

      localStorage.setItem('consolidationResponses', JSON.stringify(this.consolidationShipRequests));
      localStorage.setItem('consolidationTimestamp', Date.now().toString());
      this.initializeFilters();
      this.loadStoredResponses();
      this.cdr.detectChanges(); // Manually trigger change detection
      this.isDataLoaded = true;
      this.cdr.detectChanges();
    } else {
      this.warningPopup.showWarning('Invalid document number. Please enter a valid document number.');
    }
  });
}

checkDetailsIsSame(details1: any, details2: any): boolean {
  for (let key in details1) {
    if(!['AddressType', 'PHONE'].includes(key)){
      if (details1[key] !== details2[key]) {
        return false;
      }
    }
  }
  return true;
}


clearData()
{
  this.additionalInfo = "";
 }

 deleletAllConsolidation()
 {
  this.consolidationShipRequests = [];
  this.sendFilteredData = [];
  this.unsavedData = [];
 }

resetData()
{
  this.refreshForm();
  // this.showConsolidationDialog = false;
  this.isrecentShipmentsBtn = false;
  this.cdr.detectChanges();
}

y
isInputValid(): boolean {
  if (this.additionalInfo){
    return this.additionalInfo.length >= 5;
  }
  return false;  // Set minimum character length (e.g., 3)
}
// isSameShipTo(shipTo1: any, shipTo2: any): boolean {
//   // Compare relevant fields in ShipTo data
//   return (
//     shipTo1.CONTACT === shipTo2.CONTACT
//   );
// }
isSameShipTo(shipTo1: any, shipTo2: any): boolean {
  if (!shipTo1 || !shipTo2) return false;

  switch (this.selectedConsolidationType) {
    case 'carrierName':
      return shipTo1.CarrierDetails.Carrier === shipTo2.CarrierDetails.Carrier;
    case 'zipcode':
      return shipTo1.ShipTo.ZIPCODE === shipTo2.ShipTo.ZIPCODE;
    case 'name':
      return shipTo1.ShipTo.CONTACT === shipTo2.ShipTo.CONTACT;
    default:
      return false;
  }
}

onEnter(): void {
  console.log('Enter key pressed!'); 
  if(this.sendFilteredData[0] === undefined)
    {
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Quick Ship',
        detail: 'Invalid document number.Please enter a valid document number.',
      });
      return;  // Exit if already processing
    }
  if (this.isProcessing) {
   // console.log('Already processing, ignoring this Enter key press.');
    this.messageService.add({
      key: 'tc',
      severity: 'error',
      summary: 'Batch Shipment',
      detail: 'Already processing, ignoring this Enter key press.',
    });
    return;  // Exit if already processing
  }
// Check if this logs
// this.shipBatchNow().finally(() => {
// // Reset the flag when processing is done
// }); // Optionally call filterShipRequests
}

receiveData(data: any) {
  this.finalColumns = data;
}
finalColumnsConsolidation : any;
receiveDataConsolidation(data: any) {
  this.finalColumnsConsolidation = data;
  console.log("this.finalColumnsConsolidation",this.finalColumnsConsolidation);
}

async cancelShipment() {
  // Ensure both arrays have data before processing
  if (this.filteredShipRequests && this.locationData && this.locationData.carrierservices) {
    
    // Loop through each item in filteredShipRequests
    for (let request of this.filteredShipRequests) {
      
      // Check if carrier services are available and process them
      if (this.locationData.carrierservices.length > 0) {
        
        for (let carrierService of this.locationData.carrierservices) {
          
          // Match the ServiceCode and ServiceName
          if (carrierService.ServiceCode === request.CarrierDetails.ServiceName) {
            console.log('Matched Carrier Service:', carrierService);

            // Construct data payload
            let data = {
              "CarrierDetails": carrierService,
              "Packages": [
                {
                  "TrackingNumber": request.TrackingNumber
                }
              ]
            };

            // Document number payload
            let docNo = {
              "DocumentNumber": request.HeaderInfo.DocumentNumber,
              "Status": "Cancelled"
            };

            // Call the method to confirm the void request and pass the payload
            await this.onVoidConfirm(data, docNo);
            console.log("Final Payload:", data);
          }
        }
      } else {
        console.log('No carrier services available.');
      }
    }
    
    // Call updateDataonSave after the for loop completes
    this.updateDataonSave();

  } else {
    console.log('No data available.');
  }
}

downloadFile(): void {
  alert('DOWNLAOD STARTED');
}

// Function to handle void confirmation and sending requests
onVoidConfirm(payload: any, docNo: any) {
  return new Promise((resolve, reject) => {
    this.shipNowService.sendVoidRequest(payload,payload.CarrierDetails.CarrierName)
      .subscribe({
        next: (response) => {
          this.shipNowService.sendVoidShipment(docNo).subscribe({
            next: (data) => {
              resolve(data);
            },
            error: (err) => {
              console.error('Error in void shipment:', err);
              this.warningPopup.showWarning('Error processing shipment cancellation. Please try again.');
              reject(err);
            }
          });
        },
        error: (err) => {
          console.error('Error in void request API call:', err);
          this.warningPopup.showWarning('Error processing void request. Please try again.');
          reject(err);
        }
      });
  });
}

viewShipNow(shipRequest) {
  console.log(shipRequest);
  shipRequest.isFooterEnabled = false;
  this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
  this.rowDataService.setShipFromData(shipRequest);
  this.router.navigate(['/home/shipnow'], {
    state: { data: JSON.stringify(shipRequest) },
  });
}
disableShipBtn : boolean = false;
disableOpenBtn : boolean = false;

OpenStatusbar = (shipRequest: any) => {
  // console.log(shipRequest);
  //
  this.zIndexService.setZIndex(true);
  this.selectedCarrierType =
    shipRequest.CarrierDetails['Carrier']?.toLocaleLowerCase();
  //
  const payload :any = GetStatusPayload(this.selectedCarrierType);
  this.filterShipment = {
    carrierName: shipRequest.CarrierDetails.Carrier,
    trackingNumber: shipRequest.Packages[0]?.TrackingNumber,
    service: shipRequest.CarrierDetails.ServiceName,
    deliveredTo: shipRequest.ShipTo.COMPANY,
    shipDate: shipRequest.HeaderInfo.ShipDate
      ? TableformatDate(shipRequest.HeaderInfo.ShipDate)
      : '',
    standardTransit: shipRequest.HeaderInfo.ShipDate
      ? TableformatDate(shipRequest.HeaderInfo.ShipDate) +
        ' before ' +
        TableformatTime(shipRequest.HeaderInfo.ShipDate)
      : '',
    delivered: shipRequest.HeaderInfo.ShipDate
      ? TableformatDate(shipRequest.HeaderInfo.ShipDate) +
        ' at ' +
        TableformatTime(shipRequest.HeaderInfo.ShipDate)
      : '',
    signedBy: shipRequest.ShipTo.CONTACT,
    status: 'Delivered',
  };
  this.xfservice
    .getTrackShippingStatus(payload, this.selectedCarrierType)
    .subscribe({
      next: (data: any) => {
        const dataResult = data[0].length > 0 ? data[0] : data;
        this.selectedShippingStatusData =
          dataResult &&
          dataResult.length > 0 &&
          dataResult.map((record: any) => ({
            ...record,
            documentNumber: shipRequest.HeaderInfo?.DocumentNumber,
            trackingNumber: shipRequest.Packages[0]?.TrackingNumber,
            carrierDetails: shipRequest.CarrierDetails,
            shipFrom: shipRequest.ShipFrom,
            shipTo: shipRequest.ShipFrom,
            shipperContact: shipRequest.Shipper['CONTACT'],
            shipDate: shipRequest.HeaderInfo['ShipDate'],
            statusImgData: GetStatusImageData(record.StatusCode),
            DateTime: GetDateTimeFromNumber(record.DateTime), // Update the 'date' column
          }));
        // this.selectedShippingStatusData = data[0];
        // this.shippingStatusData = shippingStatus;
        this.filterEventData = transformDataList(
          this.selectedShippingStatusData
        );
        this.displayTrackStatusArray=this.loadTableData('minus');
        if (this.selectedShippingStatusData.length > 0) {
          //
          Promise.resolve(
            formatTrackingData(this.selectedShippingStatusData)
          ).then((x) => {
            this.travelHistory = x;
            this.cd.markForCheck();
          });
        }
        this.displaySidebar = true;
      },
      error: (err) => {
        console.error('Error fetching shipping status:', err);
      },
    });
};
travelHistory : any;
onLocationChange(event: any): void {
  const selectedLocationId = event.value;
  this.updateCarrierOptions(selectedLocationId);
}
updateCarrierOptions(locationId: number): void {
  // Filter the carrier options based on the selected location
  this.carrierOptions = [
    { id: null, CarrierName: 'Select' },
    ...this.locationMasterData?.carriers.filter((item) => item.LocationId === locationId)
  ];

  // Clear the selected carrier
  this.selectedCarrier = null;

  if(locationId === null){
    this.selectedLocation = null;
  }
}

ship(shipRequest) {
  console.log('issue', shipRequest);
  console.log("consolidationShipRequests", this.consolidationShipRequests);
  if(this.consolidationShipRequests && this.consolidationShipRequests.length > 0)
  {
    this.deleteShipRequest(shipRequest);
  }
  this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
  this.rowDataService.setFromURLData('shiprequest');
  this.rowDataService.setShipFromData(shipRequest);
  this.router.navigate(['/home/shipnow'], {
    state: { data: JSON.stringify(shipRequest) },
  });
}

// deleteShipRequest(shipRequest: any): void {
//   console.log('issue', shipRequest);
//   console.log("consolidationShipRequests before delete", this.consolidationShipRequests);

//   // Filter out the item with the matching id
//   this.consolidationShipRequests = this.consolidationShipRequests.filter(
//       (request: any) => request.id !== shipRequest.id
//   );

//   console.log("consolidationShipRequests after delete", this.consolidationShipRequests);
// }
deleteShipRequest(shipRequest: any): void {
  this.confirmPopup.showConfirm(
    'Are you sure you want to delete this order?',
    () => {
      // Log for debugging
      console.log('Issue:', shipRequest);
      console.log('consolidationShipRequests before delete:', this.consolidationShipRequests);

      // Handle deletion logic
      if (this.isConsolidated) {
        // Initialize unsavedData if not already initialized
        if (!this.unsavedData) {
          this.unsavedData = [];
        }
        
        // Add unique data for the deleted request to unsavedData
        const uniqueData = this.consolidationShipRequests.filter(
          (request: any) => request.id === shipRequest.id
        );
        this.consolidationShipRequests = this.consolidationShipRequests.filter(
          (request: any) => request.id !== shipRequest.id
        );
        this.unsavedData.push(...uniqueData);
        this.sendFilteredData = this.sendFilteredData.filter(
          (request: any) => request.id !== shipRequest.id
        );
        
        console.log('Tracked unsavedData:', this.unsavedData);
      } else {
        // Directly remove the item from consolidationShipRequests and sendFilteredData
        this.consolidationShipRequests = this.consolidationShipRequests.filter(
          (request: any) => request.id !== shipRequest.id
        );
        this.sendFilteredData = this.sendFilteredData.filter(
          (request: any) => request.id !== shipRequest.id
        );
      }

      // Update baseShipToData
      if (this.consolidationShipRequests.length > 0) {
        this.baseShipToData = this.consolidationShipRequests[0];

        // Filter mismatched records
        this.consolidationShipRequests = this.consolidationShipRequests.filter((request: any) =>
          this.isSameShipTo(request, this.baseShipToData)
        );
      } else {
        this.baseShipToData = null; // Reset baseShipToData if no data left
      }

      // Track unsaved changes
      this.markAsChanged();
      
      // Log for verification
      console.log('Filtered consolidationShipRequests:', this.consolidationShipRequests);
    }
  );
}


updateDataonSave()
{
  this.shipRequests = [];
  this.xfservice
  .getxFormRecordsByFromName('ShipRequest')
  .subscribe((data: any) => {
     // Filter out records that do not have a BatchID in HeaderInfo
// const validData = data.filter((item: any) => {
// const details = item.details;
// return (
//   details &&
//   Object.keys(details).length > 1 && // Ensure 'details' has more than just 'id'
//   details.HeaderInfo?.BatchID // Ensure BatchID exists in HeaderInfo
// );
// });

    data.sort((a, b) => b.id - a.id);
    const validData = data.filter((item: any) => {
      const details = item.details;
      return details && Object.keys(details).length > 1; // Ensures 'details' contains more than just 'id'
    });
    // Initialize counters
    let openCount = 0;
    let shippedCount = 0;
    let cancelledCount = 0;

    validData.forEach((item: any) => {
      const details = item.details;

      // Handling Status and Open/Close logic
      if (details?.HeaderInfo?.Status === 'Open') {
        details.items = this.generateOpenItems(details);
        details.isOpenStatus = true;
        openCount++; // Increment openCount if status is 'Open'
      } else if (details?.HeaderInfo?.Status === 'Shipped') {
        details.items = this.generateItems(details);
        details.isOpenStatus = false;
        shippedCount++; // Increment shippedCount if status is 'Shipped'
      } else if (details?.HeaderInfo?.Status === 'Cancelled') {
        details.items = this.generateItems(details);
        details.isOpenStatus = false;
        cancelledCount++; // Increment shippedCount if
      } else {
        details.items = this.generateItems(details);
        details.isOpenStatus = false;
      }

      if (details?.Packages && details?.Packages.length > 0) {
        // Loop through all packages to find the tracking number
        const trackingNumber = details.Packages.find(
          (pkg) => pkg.TrackingNumber
        )?.TrackingNumber;
        details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
      }

      if (details?.CarrierDetails) {
        // Assuming details contains a ServiceCode you want to match dynamically
        const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
        // Find the matching service based on ServiceCode
        const matchedService = this.locationData?.carrierservices.find(
          (service) => service.ServiceCode === serviceCodeToMatch
        );

        if (matchedService) {
          const serviceName = matchedService.ServiceName;
          // Push the details with the matched service name
          this.shipRequests.push({
            ...details,
            TrackingNumber: details?.TrackingNumber,
            ServiceName: serviceName, // push the dynamically found ServiceName
          });
        } else {
          this.shipRequests.push({
            ...details,
            TrackingNumber: details?.TrackingNumber,
            ServiceName: details?.CarrierDetails.ServiceName, // push the dynamically found ServiceName
          });
        }
      }
    });
    // Create a Set to keep track of unique BatchIDs and Descriptions
    const batchInfoMap = new Map<string, string>();

    this.shipRequests.forEach(record => {
      const batchID = record.HeaderInfo.BatchID;
      const batchDescription = record.HeaderInfo.batchDescription;

      // Add only unique BatchIDs with their description
      if (!batchInfoMap.has(batchID)) {
        batchInfoMap.set(batchID, batchDescription);
      }
    });

    // Convert the Map into an array to use as dropdown options
    this.batchShipDetailsDropdown = Array.from(batchInfoMap).map(([batchID, batchDescription]) => {
      return {
        label: `${batchID} - ${batchDescription}`,
        value: batchID
      };
    });
    this.filterShipRequests()
    this.isDataLoaded = true;
  });
}
batchShipDetailsDropdown:any;
generateItems = (shipRequest) => {
  // this.cdr.detectChanges();
  return [
    {
      label: 'View Label',
      command: () => {
        this.showLabel(shipRequest);
      },
    },
    {
      label: 'Print',
      command: () => {
        this.print(shipRequest);
      },
    },
    {
      label: 'Copy',
      command: () => {
        this.copy(shipRequest);
      },
    },
  ];
};

generateOpenItems = (shipRequest) => {
  // this.cdr.detectChanges();
  return [
    {
      label: 'View',
      command: () => {
        this.viewShipRequest(shipRequest);
      },
    },
    {
      label: 'Edit',
      command: () => {
        this.edit(shipRequest);
      },
    },
    {
      label: 'Copy',
      command: () => {
        this.copy(shipRequest);
      },
    },
    {
      label: 'Delete',
      command: () => {
        this.delete(shipRequest);
      },
    },
    {
      label: 'Print',
      command: () => {
        this.print(shipRequest);
      },
    },
  ];
};

viewShipRequest(shipRequest) {
  this.router.navigate(['/home/shiprequestmodal', 'View-' + shipRequest.id]);
}
//Action from Table
edit(shipRequest) {
  this.router.navigate(['/home/shiprequestmodal', shipRequest.id]);
  throw new Error('Method not implemented.');
}
status(shipRequest) {
  throw new Error('Method not implemented.');
}
copy(shipRequest) {
  this.router.navigate(['/home/shiprequestmodal', 'COPY-' + shipRequest.id]);
}
delete(shipRequest) {
  console.log('delete functionality ');
}
print(shipRequest) {
  //console.log('Shiprequest_log: ' + JSON.stringify(shipRequest));
  const serviceCodeToMatch = shipRequest.CarrierDetails.ServiceName;
  // Find the matching service based on ServiceCode
  const matchedService = this.locationData?.carrierservices.find(
    (service) => service.ServiceCode === serviceCodeToMatch
  );

  if (matchedService) {
    this.pdfserviceName = matchedService.ServiceName;
  }
  this.generatePDF(shipRequest);
}

async generatePDF(shipRequest) {
  //console.log('ShipRequest1: ' + JSON.stringify(shipRequest));
  //console.log('ShipRequest_delno: ' + shipRequest.HeaderInfo.DocumentNumber);

  const qrCodeUrl = await this.generateQRCode(
    shipRequest.HeaderInfo.DocumentNumber,
    shipRequest
  );

  //const docDefinition = this.getDocDefinition(section);
  const docDefinition = this.getDocDefinition(shipRequest, qrCodeUrl);
  // Generate the PDF and open it in a new tab
  try {
    pdfMake.createPdf(docDefinition).getBlob((blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank'); // Open the generated PDF in a new tab
    });
  } catch {}
}

async generateQRCode(data: string, shipRequest): Promise<string> {
  return new Promise((resolve, reject) => {
    QRCode.toDataURL(data, { errorCorrectionLevel: 'H' }, (err, url) => {
      if (err) {
        console.error('Error generating QR Code', err);
        reject(err);
      } else {
        resolve(url);
      }
    });
  });
}


getDocDefinition(shipRequest, qrCodeUrl: string) {
  const formattedDate = this.datePipe.transform(
    shipRequest.HeaderInfo.ShipDate,
    'MM/dd/yyyy h:mm a'
  );

  if (shipRequest.Items.length < 4) {
    this.footerlenght = 70;
  } else {
    this.footerlenght = 40;
  }

  const totalWeight = this.getTotalUnitWeight(shipRequest);
  return {
    content: [
      // Header Section with the QR code and the red line
      {
        columns: [
          //{ text: 'JPMorgan Chase & Co.', style: 'header' },
          { text: shipRequest.Shipper.COMPANY, style: 'header' },
          {
            text: 'SHIP REQUEST FORM',
            //style: 'header',
            margin: [50, 0, 0, 0],
            alignment: 'left',
            fontSize: 18,
            bold: true,
            color: '#000084',
          },
        ],
      },
      // Adding a red horizontal line below the header
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 515, // Width of the page to span the entire width
            y2: 0,
            lineWidth: 1,
            lineColor: 'red',
          },
        ],
        margin: [0, 10, 0, 10], // Adds some margin around the line for spacing
      },
      // QR Code and Shipment Type Information side by side
      {
        columns: [
          {
            //width: 'auto',
            image: qrCodeUrl,
            width: 140,
            margin: [15, -10, 0, 0], // Margin around the Order ID box
            alignment: 'left',
          },
          {
            width: '*',
            table: {
              widths: ['auto', '*'],
              body: [
                [{ text: 'Shipment Date' }, { text: formattedDate }],
                [
                  { text: 'Shipment Type', margin: [0, 5, 0, 0] },
                  {
                    text: shipRequest.HeaderInfo.ShipmentType,
                    margin: [0, 5, 0, 0],
                  },
                ],
                [
                  { text: 'Shipment Category', margin: [0, 5, 0, 0] },
                  {
                    text: shipRequest.HeaderInfo.category,
                    margin: [0, 5, 0, 0],
                  },
                ],
                [
                  { text: 'Paid By', margin: [0, 5, 0, 0] },
                  { text: 'John', margin: [0, 5, 0, 0] },
                ],
                [
                  { text: 'Ship Method', margin: [0, 5, 0, 0] },
                  {
                    text: shipRequest.CarrierDetails.Carrier,
                    margin: [0, 5, 0, 0],
                  },
                ],
                [
                  { text: 'Service Name', margin: [0, 5, 0, 0] },
                  {
                    text: this.pdfserviceName,
                    margin: [0, 5, 0, 0],
                  },
                ],
                // [
                //   { text: 'Dimensions', margin: [0, 5, 0, 0] },
                //   { text: '40X50X60', margin: [0, 5, 0, 0] },
                // ],
                [
                  { text: 'Weight(lbs)', margin: [0, 5, 0, 0] },
                  { text: totalWeight, margin: [0, 5, 0, 0] },
                ],
                [
                  { text: 'Total Packages', margin: [0, 5, 0, 0] },
                  { text: shipRequest.Items.length, margin: [0, 5, 0, 0] },
                ],
              ],
            },
            layout: 'noBorders',
            margin: [160, 0, 0, 0], // Adds spacing between the QR code and the text
          },
        ],
        margin: [0, 10, 0, 0], // Margin to add space between the QR code and the content
      },

      // Order ID in a Box
      {
        table: {
          widths: ['auto'],
          body: [
            [
              {
                stack: [
                  {
                    text:
                      'Ship Request ID: ' +
                      shipRequest.HeaderInfo.DocumentNumber,
                    bold: true,

                    margin: [20, 13, 0, 5],
                  },
                ],
                border: [false, false, false, false], // Add borders around the cell
                margin: [0, 0, 0, 0],
              },
            ],
          ],
        },
        layout: {
          hLineWidth: function () {
            return 1; // Set the line width for the horizontal borders
          },
          vLineWidth: function () {
            return 1; // Set the line width for the vertical borders
          },
        },
        margin: [0, -40, 0, 0], // Margin around the Order ID box
      },

      // Sender and Recipient Information Table
      {
        table: {
          widths: ['50%', '50%'],
          body: [
            [
              {
                text: 'Sender Information',
                style: 'tableHeader',
                fillColor: '#eeeeee',
                color: 'black',
                alignment: 'left',
              },
              {
                text: 'Recipient Information',
                style: 'tableHeader',
                fillColor: '#eeeeee',
                color: 'black',
                alignment: 'left',
              },
            ],
            [
              {
                stack: [
                  {
                    text: 'Company Name: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.Shipper.COMPANY,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Contact Name: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.Shipper.CONTACT,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Address1: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.Shipper.ADDRESS_LINE1,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'City, State Zip: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text:
                      shipRequest.Shipper.CITY +
                      ', ' +
                      shipRequest.Shipper.STATE +
                      ' ' +
                      shipRequest.Shipper.ZIPCODE,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Phone: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: this.formatPhoneNumber(shipRequest.Shipper.PHONE),
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Email: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.Shipper.EMAIL,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                ],

                // { text: 'Contact Name: David' },
                // { text: 'Address1: 3695 Peachtree Pkwy' },
                // { text: 'Address2: St 678' },
                // { text: 'City, State Zip: Suwanee, GA 30024' },
                // { text: 'Phone: 8888888888' },
                // { text: 'Email: info@jpmorgan.com' },
              },
              {
                stack: [
                  {
                    text: 'Company Name: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.ShipTo.COMPANY,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Contact Name: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.ShipTo.CONTACT,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Address1: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.ShipTo.ADDRESS_LINE1,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'City, State Zip: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text:
                      shipRequest.ShipTo.CITY +
                      ', ' +
                      shipRequest.ShipTo.STATE +
                      ' ' +
                      shipRequest.ShipTo.ZIPCODE,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Phone: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: this.formatPhoneNumber(shipRequest.ShipTo.PHONE),
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                  {
                    text: 'Email: ',
                    margin: [0, 5, 0, 0],
                  },
                  {
                    text: shipRequest.ShipTo.EMAIL,
                    margin: [75, -10, 0, 0],
                    bold: true,
                  },
                ],
              },
            ],
          ],
        },
        layout: {
          hLineWidth: function () {
            return 1; // Set the line width for the horizontal borders
          },
          vLineWidth: function () {
            return 1; // Set the line width for the vertical borders
          },
          hLineColor: function () {
            return '#000'; // Black color for the borders
          },
          vLineColor: function () {
            return '#000'; // Black color for the borders
          },
        },
        margin: [0, 30, 0, 20], // Margin around the table
      },

      {
        text: 'Item Details',
        style: 'subheader',
      },
      // Shipment Details Table
      {
        table: {
          headerRows: 1,
          margin: [0, 10, 0, 0],
          // fillColor: '#eeeeee',
          // color: 'black',
          widths: ['auto', '*', '*', 'auto', 'auto', 'auto'],
          body: this.getBodyContent(shipRequest),
        },
      },

      // Special Instructions and Services Section
      {
        text: 'Special Instructions and Services',
        style: 'subheader',
        margin: [0, 25, 0, 10],
      },
      {
        columns: [
          {
            width: '*',
            text: [
              { text: 'Signature Required on Delivery ' },
              { text: '[   ]  ' },
              { text: 'Fragile ' },
              { text: '[   ]  ' },
              { text: 'Perishable ' },
              { text: '[   ]  ' },
              { text: 'Hazmat Materials ' },
              { text: '[   ]' },
            ],
          },
        ],
        margin: [0, 0, 0, 10],
      },

      // Other Instructions Section with a Box
      { text: 'Other Instructions', margin: [0, 10, 0, 0] },
      {
        table: {
          widths: ['*'],
          body: [
            [
              {
                text: '', // Empty space to create the appearance of an input box
                border: [true, true, true, true],
                margin: [0, 15, 0, 15],
              },
            ],
          ],
        },
        layout: {
          hLineWidth: function () {
            return 1;
          },
          vLineWidth: function () {
            return 1;
          },
        },
        margin: [0, 5, 0, 20], // Margin around the other instructions box
      },

      // Payment Information Section
      {
        text: 'Payment Information',
        style: 'subheader',
        margin: [0, 0, 0, 0],
      },
      {
        columns: [
          {
            width: '*',
            stack: [
              { text: 'Account Number:', margin: [0, 10, 0, 0] },
              { text: 'Billing Information:', margin: [0, 10, 0, 0] },
            ],
          },
        ],
      },

      // Adding a red horizontal line below the header
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 515, // Width of the page to span the entire width
            y2: 0,
            lineWidth: 1,
            lineColor: 'red',
          },
        ],
        margin: [0, this.footerlenght, 0, 10], // Adds some margin around the line for spacing
      },
      {
        text: 'Copyright ©2025 eshipjet.ai, Inc. All rights reserved.',
        alignment: 'center',
        margin: [0, -5, 0, 0],
      },
    ],
    styles: {
      header: { fontSize: 16, bold: false },
      subheader: { fontSize: 12, bold: false, margin: [0, 10, 0, 5] },
      tableHeader: {
        bold: false,
        fontSize: 10,
        fillColor: '#eeeeee',
        color: 'black',
        margin: [0, 5, 0, 5],
      },
    },
    defaultStyle: {
      fontSize: 9,
    },
  };
}
getLabel : any;
showLabel(shipRequest)
{
 this.zIndexService.setZIndex(true);
 console.log(shipRequest.shippingDocuments);
 let getLabel = shipRequest.shippingDocuments.filter(x => x.contentType === 'LABEL' ||  x.contentType === 'Label')[0]
 console.log(getLabel);
 this.isImageDialogVisible = true;
 this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`data:application/pdf;base64,${getLabel.encodedLabel}`); // Assuming base64 encoding

}

formatDimension(dimension) {
  return dimension
    .split('X')
    .map((num) =>
      parseInt(num, 10) < 10 && num.length === 1 ? '0' + num : num
    )
    .join('X');
}

getBodyContent(shipRequest) {
  // Add the header row
  const body = [
    [
      { text: '#', style: 'tableHeader' },
      { text: 'Product Code', style: 'tableHeader' },
      { text: 'Description', style: 'tableHeader' },
      { text: 'Quantity', style: 'tableHeader' },
      { text: 'Dimensions', style: 'tableHeader' },
      { text: 'Weight(lbs)', style: 'tableHeader' },
    ],
  ];

  // Add rows dynamically based on the items
  shipRequest.Items.forEach((item, index) => {
    body.push([
      (index + 1).toString(), // Serial number
      item.ProductNo, // Product Code
      item.Description, // Description
      { text: item.Quantity, alignment: 'right' }, // Quantity aligned right
      this.formatDimension(item.Dimension), // Dimensions
      { text: item.UnitWeight, alignment: 'right' }, // Weight aligned center
    ]);
  });

  return body;
}
getTotalUnitWeight(shipRequest): number {
  const totalWeight = shipRequest.Items.reduce((total, item) => {
    // Ensure that UnitWeight is treated as a number and add it to the total
    return total + parseFloat(item.UnitWeight);
  }, 0);
  // Round the total to 2 decimal places and return it as a number
  return parseFloat(totalWeight.toFixed(2));
}

formatPhoneNumber(phoneNumber: string): string {
  // Check if the phone number exists
  if (!phoneNumber) {
    return ''; // Return an empty string or handle as needed if no phone number is provided
  }

  // Remove all non-digit characters to normalize the phone number
  const cleanedPhoneNumber = phoneNumber.replace(/\D/g, '');

  // Check if the phone number is 10 digits long
  if (cleanedPhoneNumber.length !== 10) {
    return phoneNumber; // Return the original if the phone number is not 10 digits
  }

  // Format the phone number to (XXX) XXX XXXX
  const formattedPhoneNumber = cleanedPhoneNumber.replace(
    /(\d{3})(\d{3})(\d{4})/,
    '($1) $2 $3'
  );

  return formattedPhoneNumber;
}
TableformatDate(input: string): string {
  const date = new Date(input);
  const options: Intl.DateTimeFormatOptions = {
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  };
  return date.toLocaleDateString('en-US', options).replace(/\//g, '/');
}

TableformatTime(input: string): string {
  const date = new Date(input);
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  };
  return date.toLocaleTimeString('en-US', options);
}
 
  batchShipment = false;
  displaySidebar = false
  closeSidebar()
  {
    this.displaySidebar = false;
    this.batchShipment = false;
    // this.zIndexService.setZIndex(false);
    setTimeout(() => {
      this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
  }, 1500); // 1500 milliseconds = 1.5 seconds

  }
  loadAllTackStatusFlag=false;
  loadTableData(value){
    if(value=='plus'){
      this.loadAllTackStatusFlag=true;
      this.displayTrackStatusArray=this.filterEventData;
    }
    else{
      this.loadAllTackStatusFlag=false;
      this.displayTrackStatusArray=this.getLatestRecords(this.filterEventData);
    }
  
    return this.displayTrackStatusArray;
  }

  getLatestRecords(data) {
    return data.map(function(entry) {
        const allSameTime = entry.details.every(function(detail) {
            return detail.time === entry.details[0].time;
        });
  
        if (allSameTime) {
            // If all records have the same time, return the first one
            return {
                date: entry.date,
                details: [entry.details[0]]
            };
        } else {
            // Otherwise, find the latest detail
            const latestDetail = entry.details.reduce(function(latest, current) {
                const latestTime = new Date(`1970-01-01T${latest.time}`);
                const currentTime = new Date(`1970-01-01T${current.time}`);
                return currentTime > latestTime ? current : latest;
            });
            return {
                date: entry.date,
                details: [latestDetail]
            };
        }
    });
  }
  filterShipRequests() {
    console.log(this.shipRequests);
  
    // Filter based on DocumentNumber matching the additionalInfo
    const newFilteredRequests = this.shipRequests.filter(item => {
      return item.HeaderInfo.DocumentNumber === this.additionalInfo;
    });
  
    console.log(newFilteredRequests);
  
    // Append the new filtered requests to the existing filteredShipRequests array
  
  }
  baseShipToData: any = null;

  // Trims the additional info input
  trimInput(): void {
    this.additionalInfo = this.additionalInfo.trim();
  }

  isAPILoading: boolean = false;

  // Clears the dropdown filter
  clearDropdownFilter(dropdown: any): void {
    dropdown.filterValue = '';
  }

  resetHistoryForm(){
    const currentDate = new Date();
    const nextWeekDate = new Date();
    nextWeekDate.setDate(currentDate.getDate() - 6);

    const nextDayDate = new Date();
    nextDayDate.setDate(nextDayDate.getDate() + 2);

    // Initialize filter form with default values
    this.filterForm.get('locationid').patchValue(this.xhistoryLocationId);
    this.filterForm.get('fromdate').patchValue(nextWeekDate);
    this.filterForm.get('todate').patchValue(nextDayDate);
    this.filterForm.get('carrier').patchValue('');
    this.filterForm.get('feedersystem').patchValue('SAP ECC 6.0');
    this.filterForm.get('status').patchValue('Shipped');
    this.filterForm.get('shiptocompany').patchValue('');
    this.filterForm.get('deliveryno').patchValue('');


  }

  consolidatedID : any = "";
  dataToPopulate : any ;
  isConsolidated: boolean = false; // Track if consolidation has been created
  consolidateIDForShipRequest : any;

  updateShipmentNotes(notes: string) {
    const newNote = {
      date: new Date().toISOString(),
      name: this.userName.body.user_id,
      notes: notes
    };
    // Assuming you are adding this note to the shipment Notes
    if (!this.shipment?.Notes) {
      this.shipment.Notes = [newNote];
    } else {
      this.shipment.Notes.unshift(newNote); // Add new note at the start
    }
  }
  
  

  async consolidate()
  {
    if(this.consolidationShipRequests.length <= 1)
    {
      this.warningPopup.showWarning('Cannot consolidate 1 order please more than order to consolidate');
      return;
    }

    // Transform Data
    this.isAPILoading = true;
    const formattedData = this.updateConsolidationData(this.consolidationShipRequests); 
    console.log(formattedData);

  this.shipNowService
  .consolidationSave(formattedData)
  .subscribe((data) => {
    this.isAPILoading = false;

    this.consolidateIDForShipRequest = data.id;

    // this.shipment = data;
    if(data.Status === "Success")
    {
      this.consolidatedID = data.id;
      this.getFormValues();
      console.log("this.consolidatedID ",this.consolidatedID);
      this.consolidationShipRequests = this.consolidationShipRequests.map(entry => ({
        ...entry,
        HeaderInfo: {
          ...entry.HeaderInfo, // Preserve existing `HeaderInfo` properties, if any
          ConsolidationId: this.consolidatedID // Add or override `ConsolidationId`
        }
    }));
    
    console.log("this.consolidationShipRequests ",this.consolidationShipRequests);
   
    if (this.consolidationShipRequests?.length > 0) {
      // Take the base data from the first index
      const baseObject = { ...this.consolidationShipRequests[0] };
    
      // Combine items from all requests into a single array
      const combinedItems = this.consolidationShipRequests.reduce((acc, request) => {
          // Ensure Items exist and are an array before processing
          if (Array.isArray(request.Items)) {
              acc.push(...request.Items);
          }
          return acc;
      }, []);
    
      // Combine document numbers into a comma-separated string
      // const combinedDocumentNumbers = this.consolidationShipRequests
      //     .map((request) => request.HeaderInfo?.DocumentNumber)
      //     .filter((docNumber) => !!docNumber) // Filter out undefined/null document numbers
      //     .join(',');
      const combinedDocumentNumbers = this.consolidationShipRequests
        .map((request) => request.HeaderInfo?.DocumentNumber?.trim()) // Trim spaces from each document number
        .filter((docNumber) => !!docNumber) // Filter out undefined/null/empty document numbers
        .join(',');
    
      // Add consolidation-specific fields
      const newObject = {
          ...baseObject,
          Items: combinedItems, // Update items with the combined array
          HeaderInfo: {
              ...baseObject.HeaderInfo, // Preserve existing header fields
              InvoiceNo: combinedDocumentNumbers, // Add combined document numbers
              IsConsolidation: true, // Mark as consolidated
              ConsolidationId: this.consolidatedID, // Use the provided consolidated ID
          },
      };

      console.log("New Consolidated Object:", newObject);
      console.log("this.shipments",this.shipment);
      console.log("this.newObject",newObject);
      this.dataToPopulate =newObject;
      this.shipment = newObject;
      this.isConsolidated = true; // Set flag to indicate consolidation is created
      // this.shipments = newObject;

      const newNote = {
        date: new Date().toISOString(),
        name: this.userName.body.user_id,
        notes: `Your consolidation was created successfully. ${this.consolidatedID}`,
      };

      const shipRequestPayload = this.consolidationShipRequests?.map(request => {
        return {
          details: {
            id: request.id,
            Items: request.Items, // Ensure that Items are properly structured
            Notes: request.Notes ? [newNote, ...request.Notes] : [newNote], // Ensure Notes are included
            CarrierDetails: {
              Note: "", // Add any specific logic if needed for CarrierDetails
              UserId: request.CarrierDetails.UserId, // Example UserId, can be dynamic
              Carrier: request.CarrierDetails.Carrier, // Example Carrier, can be dynamic if needed
              Freight: "",
              MeterId: ""
            },
            CompanyId: "CP000000001", // Example CompanyId, can be dynamic
            HeaderInfo: request.HeaderInfo, // Directly use the HeaderInfo from the request
            InternationalDetails: request.InternationalDetails || [], // Ensure it’s an array
            Packages: request.Packages || [], // Ensure Packages are included if they exist
            ShipFrom: request.ShipFrom, // Add ShipFrom details from the request
            ShipTo: request.ShipTo, // Add ShipTo details from the request
            ShipmentLevelServices: request.ShipmentLevelServices || {}, // ShipmentLevelServices could be an empty object
            Shipper: request.Shipper, // Add Shipper details from the request
            ShippingId: request.ShippingId, // Ensure ShippingId is included if needed
            SoldTo: request.SoldTo || {}, // Ensure SoldTo is included, or provide default empty object
            shiprequest_id: request.id, // This is the same as the id above, but if needed, customize it
          }
        };
      });

      shipRequestPayload.forEach(payload => {
        this.xfservice.saveShipRequest(payload.details).subscribe(
          response => {
            console.log('Ship Request Response:', response);
          },
          error => {
            console.error('Error sending ship request:', error);
            // You can show a warning or retry mechanism here
          }
        );
      });
    
    } else {
      console.error("No data available in the consolidationShipRequests array.");
    }
  }
  else{
    this.ngZone.run(() => {
      this.zIndexService.setZIndex(false);
      setTimeout(() => {
        this.zIndexService.setZIndex(true);
        this.warningPopup.showWarning('Failed to Save the Consolidation');

      });
    });
  }
});


 
  // Loop through each payload in shipRequestPayload array
  // for (const payload of shipRequestPayload) {
  //   try {
  //     // Wait for the saveShipRequest call to complete before moving to the next
  //     const response = await this.xfservice.saveShipRequest(payload.details).toPromise();
  //     console.log('Ship Request Response:', response);
  //   } catch (error) {
  //     console.error('Error sending ship request:', error);
  //     // Handle the error (e.g., show an error popup, retry logic, etc.)
  //   }
  // }
}


  updateConsolidationDataAPI()
  {
      // this.confirmPopup.showConfirm(
        // `Are you sure you want to update ${this.consolidatedID}?`,
        // () => {
          if(this.consolidationShipRequests && this.consolidationShipRequests?.[0]?.HeaderInfo.Status !== 'Shipped'  && this.consolidationShipRequests.length <= 1 && this.consolidationShipRequests.length !== 0)
            {
              this.warningPopup.showWarning('Cannot consolidate 1 order please add more than a order to consolidate');
              return;
            }
            let data = this.dataToPopulate || this.consolidationShipRequests;
            console.log(data);
            if(data != undefined)
      {
        let formattedPayload: any = this.updateConsolidationDataUpdateAPI(this.consolidationShipRequests, this.consolidatedID, data);

        // Check if the nested structure exists before attempting to delete properties
        if (formattedPayload.Consolidated) {
          delete formattedPayload.Consolidated.items; // Deletes 'items' from 'Consolidated'
          delete formattedPayload.Consolidated.isMismatched;
          delete formattedPayload.Consolidated.isOpenStatus;
          delete formattedPayload.Consolidated.ShippingId;
        }
  console.log("formattedPayload",formattedPayload);
        this.shipNowService
      .consolidationUpdate(formattedPayload)
      .subscribe((data) => {
      console.log(data);
      if(data.Status === "Success")
      {
        this.consolidatedID = data.id;
        console.log("this.consolidatedID ",this.consolidatedID);
        this.consolidationShipRequests = this.consolidationShipRequests.map(entry => ({
          ...entry,
          HeaderInfo: {
            ...entry.HeaderInfo, // Preserve existing `HeaderInfo` properties, if any
            ConsolidationId: this.consolidatedID // Add or override `ConsolidationId`
          }
        }));
        console.log("this.consolidationShipRequests ",this.consolidationShipRequests);
        
        if (this.consolidationShipRequests?.length > 0) {
          // Take the base data from the first index
          const baseObject = { ...this.consolidationShipRequests[0] };
        
          // Combine items from all requests into a single array
          const combinedItems = this.consolidationShipRequests.reduce((acc, request) => {
              // Ensure Items exist and are an array before processing
              if (Array.isArray(request.Items)) {
                  acc.push(...request.Items);
              }
              return acc;
          }, []);
        
          // Combine document numbers into a comma-separated string
          // const combinedDocumentNumbers = this.consolidationShipRequests
          //     .map((request) => request.HeaderInfo?.DocumentNumber)
          //     .filter((docNumber) => !!docNumber) // Filter out undefined/null document numbers
          //     .join(',');
          const combinedDocumentNumbers = this.consolidationShipRequests
            .map((request) => request.HeaderInfo?.DocumentNumber?.trim()) // Trim spaces from each document number
            .filter((docNumber) => !!docNumber) // Filter out undefined/null/empty document numbers
            .join(',');
        
          // Add consolidation-specific fields
          const newObject = {
              ...baseObject,
              Items: combinedItems, // Update items with the combined array
              HeaderInfo: {
                  ...baseObject.HeaderInfo, // Preserve existing header fields
                  InvoiceNo: combinedDocumentNumbers, // Add combined document numbers
                  IsConsolidation: true, // Mark as consolidated
                  ConsolidationId: this.consolidatedID, // Use the provided consolidated ID
              },
          };
        
          console.log("New Consolidated Object:", newObject);
          console.log("this.shipments",this.shipment);
          console.log("this.newObject",newObject);
          this.dataToPopulate =newObject;
          this.isConsolidated = true; // Set flag to indicate consolidation is created
          this.unsavedData = [];
          this.markAsChanged()
          // this.shipments = newObject;
        } else {
          console.error("No data available in the consolidationShipRequests array.");
        }
        

      }
      else{
        this.warningPopup.showWarning('Failed to Save the Consolidation');
      }
      });
      }

  // }
// );
  }

  updateConsolidationData(inputData,cid?) {
    // Map details for consolidation
    const details = inputData.map(data => ({
        HeaderInfo: {
            FeederSystem: data.HeaderInfo?.FeederSystem || "",
            DocumentType: data.HeaderInfo?.DocumentType || "",
            ShipDate: data.HeaderInfo?.ShipDate || "",
            CreatedDate: data.HeaderInfo?.CreatedDate || "",
            DocumentNumber: data.HeaderInfo?.DocumentNumber || "",
            Location: data.HeaderInfo?.Location || "",
            ShipmentType: data.HeaderInfo?.ShipmentType || "",
            Status: data.HeaderInfo?.Status || "",
            Requester: data.HeaderInfo?.Requester || "",
            category: data.HeaderInfo?.category || "",
            CreatedUser: data.HeaderInfo?.CreatedUser || "",
            IsConsolidation: true,
            ConsolidationId: cid || "",
            shipmentId : data.id
        },
        CarrierDetails: {
            Carrier: data.CarrierDetails?.Carrier || "",
            ShippingAccount: data.CarrierDetails?.ShippingAccount || "",
            PaymentType: data.CarrierDetails?.PaymentType || "",
            BillingAccount: data.CarrierDetails?.BillingAccount || "",
            BillingCountry: data.CarrierDetails?.BillingCountry || "",
            BillingZipCode: data.CarrierDetails?.BillingZipCode || "",
            Note: data.CarrierDetails?.Note || "",
            Reference1: data.CarrierDetails?.Reference1 || "",
            Reference2: data.CarrierDetails?.Reference2 || "",
            Reference3: data.CarrierDetails?.Reference3 || "",
            Reference4: data.CarrierDetails?.Reference4 || "",
            ServiceName: data.CarrierDetails?.ServiceName || "",
            costCenter: data.CarrierDetails?.costCenter || "",
            PoNo: data.CarrierDetails?.PoNo || "",
            InvoiceNo: data.CarrierDetails?.InvoiceNo || ""
        },
        ShipFrom: {
            COMPANY: data.ShipFrom?.COMPANY || "",
            CONTACT: data.ShipFrom?.CONTACT || "",
            ADDRESS_LINE1: data.ShipFrom?.ADDRESS_LINE1 || "",
            ADDRESS_LINE2: data.ShipFrom?.ADDRESS_LINE2 || "",
            ADDRESS_LINE3: data.ShipFrom?.ADDRESS_LINE3 || "",
            CITY: data.ShipFrom?.CITY || "",
            STATE: data.ShipFrom?.STATE || "",
            ZIPCODE: data.ShipFrom?.ZIPCODE || "",
            COUNTRY: data.ShipFrom?.COUNTRY || "",
            PHONE: data.ShipFrom?.PHONE || "",
            EMAIL: data.ShipFrom?.EMAIL || "",
            AddressType: data.ShipFrom?.AddressType || ""
        },
        ShipTo: {
            COMPANY: data.ShipTo?.COMPANY || "",
            CONTACT: data.ShipTo?.CONTACT || "",
            ADDRESS_LINE1: data.ShipTo?.ADDRESS_LINE1 || "",
            ADDRESS_LINE2: data.ShipTo?.ADDRESS_LINE2 || "",
            CITY: data.ShipTo?.CITY || "",
            STATE: data.ShipTo?.STATE || "",
            ZIPCODE: data.ShipTo?.ZIPCODE || "",
            COUNTRY: data.ShipTo?.COUNTRY || "",
            PHONE: data.ShipTo?.PHONE || "",
            AddressType: data.ShipTo?.AddressType || "",
            EMAIL: data.ShipTo?.EMAIL || "",
            IsActive: data.ShipTo?.IsActive || false,
            id: data.ShipTo?.id || null,
            LocationName: data.ShipTo?.LocationName || null,
            AddressCategory: data.ShipTo?.AddressCategory || "Billing Address",
            CostCenter: data.ShipTo?.CostCenter || "CC1",
            UpdatedDate: data.ShipTo?.UpdatedDate || "",
            UpdatedUser: data.ShipTo?.UpdatedUser || "",
            description: data.ShipTo?.description || ""
        },
        InternationalDetails: {}, // Assuming it's empty
        Items: data.Items?.map(item => ({
            ItemNo: item.ItemNo || "",
            ProductNo: item.ProductNo || "",
            Description: item.Description || "",
            IsDG: item.IsDG || "",
            UnitCost: item.UnitCost || 0,
            UnitWeight: item.UnitWeight || 0,
            HTSCode: item.HTSCode || "",
            ECCN: item.ECCN || "",
            UN: item.UN || "",
            Class: item.Class || "",
            NMFC: item.NMFC || "",
            Category: item.Category || ""
        })) || []
    }));

    // Map summarized records
    const Records = inputData.map(data => ({
        DocumentNumber: data.HeaderInfo?.DocumentNumber || "",
        Company: data.ShipFrom?.COMPANY || "",
        Contact: data.ShipFrom?.CONTACT || "",
        AddressLine1: data.ShipFrom?.ADDRESS_LINE1 || "",
        City: data.ShipFrom?.CITY || "",
        State: data.ShipFrom?.STATE || "",
        ZipCode: data.ShipFrom?.ZIPCODE || "",
        Country: data.ShipFrom?.COUNTRY || "",
        locationid: this.locationId || null,
        shipmentId : data.id
    }));

    // Construct the final output
    return {
        TotalRecords: inputData.length,
        Records: Records,
        Details: details,
        id: cid || null,
        Status: "Open"
    };
}

updateConsolidationDataUpdateAPI(inputData,cid?,dataToPopulate?) {
  // Map details for consolidation
  const details = inputData.map(data => ({
      HeaderInfo: {
          FeederSystem: data.HeaderInfo?.FeederSystem || "",
          DocumentType: data.HeaderInfo?.DocumentType || "",
          ShipDate: data.HeaderInfo?.ShipDate || "",
          CreatedDate: data.HeaderInfo?.CreatedDate || "",
          DocumentNumber: data.HeaderInfo?.DocumentNumber || "",
          Location: data.HeaderInfo?.Location || "",
          ShipmentType: data.HeaderInfo?.ShipmentType || "",
          Status: data.HeaderInfo?.Status || "",
          Requester: data.HeaderInfo?.Requester || "",
          category: data.HeaderInfo?.category || "",
          CreatedUser: data.HeaderInfo?.CreatedUser || "",
          IsConsolidation: true,
          ConsolidationId: cid || "",
          shipmentId : data.id
      },
      CarrierDetails: {
          Carrier: data.CarrierDetails?.Carrier || "",
          ShippingAccount: data.CarrierDetails?.ShippingAccount || "",
          PaymentType: data.CarrierDetails?.PaymentType || "",
          BillingAccount: data.CarrierDetails?.BillingAccount || "",
          BillingCountry: data.CarrierDetails?.BillingCountry || "",
          BillingZipCode: data.CarrierDetails?.BillingZipCode || "",
          Note: data.CarrierDetails?.Note || "",
          Reference1: data.CarrierDetails?.Reference1 || "",
          Reference2: data.CarrierDetails?.Reference2 || "",
          Reference3: data.CarrierDetails?.Reference3 || "",
          Reference4: data.CarrierDetails?.Reference4 || "",
          ServiceName: data.CarrierDetails?.ServiceName || "",
          costCenter: data.CarrierDetails?.costCenter || "",
          PoNo: data.CarrierDetails?.PoNo || "",
          InvoiceNo: data.CarrierDetails?.InvoiceNo || ""
      },
      ShipFrom: {
          COMPANY: data.ShipFrom?.COMPANY || "",
          CONTACT: data.ShipFrom?.CONTACT || "",
          ADDRESS_LINE1: data.ShipFrom?.ADDRESS_LINE1 || "",
          ADDRESS_LINE2: data.ShipFrom?.ADDRESS_LINE2 || "",
          ADDRESS_LINE3: data.ShipFrom?.ADDRESS_LINE3 || "",
          CITY: data.ShipFrom?.CITY || "",
          STATE: data.ShipFrom?.STATE || "",
          ZIPCODE: data.ShipFrom?.ZIPCODE || "",
          COUNTRY: data.ShipFrom?.COUNTRY || "",
          PHONE: data.ShipFrom?.PHONE || "",
          EMAIL: data.ShipFrom?.EMAIL || "",
          AddressType: data.ShipFrom?.AddressType || ""
      },
      ShipTo: {
          COMPANY: data.ShipTo?.COMPANY || "",
          CONTACT: data.ShipTo?.CONTACT || "",
          ADDRESS_LINE1: data.ShipTo?.ADDRESS_LINE1 || "",
          ADDRESS_LINE2: data.ShipTo?.ADDRESS_LINE2 || "",
          CITY: data.ShipTo?.CITY || "",
          STATE: data.ShipTo?.STATE || "",
          ZIPCODE: data.ShipTo?.ZIPCODE || "",
          COUNTRY: data.ShipTo?.COUNTRY || "",
          PHONE: data.ShipTo?.PHONE || "",
          AddressType: data.ShipTo?.AddressType || "",
          EMAIL: data.ShipTo?.EMAIL || "",
          IsActive: data.ShipTo?.IsActive || false,
          id: data.ShipTo?.id || null,
          LocationName: data.ShipTo?.LocationName || null,
          AddressCategory: data.ShipTo?.AddressCategory || "Billing Address",
          CostCenter: data.ShipTo?.CostCenter || "CC1",
          UpdatedDate: data.ShipTo?.UpdatedDate || "",
          UpdatedUser: data.ShipTo?.UpdatedUser || "",
          description: data.ShipTo?.description || ""
      },
      InternationalDetails: {}, // Assuming it's empty
      Items: data.Items?.map(item => ({
          ItemNo: item.ItemNo || "",
          ProductNo: item.ProductNo || "",
          Description: item.Description || "",
          IsDG: item.IsDG || "",
          UnitCost: item.UnitCost || 0,
          UnitWeight: item.UnitWeight || 0,
          HTSCode: item.HTSCode || "",
          ECCN: item.ECCN || "",
          UN: item.UN || "",
          Class: item.Class || "",
          NMFC: item.NMFC || "",
          Category: item.Category || ""
      })) || []
  }));

  // Map summarized records
  const Records = inputData.map(data => ({
      DocumentNumber: data.HeaderInfo?.DocumentNumber || "",
      Company: data.ShipFrom?.COMPANY || "",
      Contact: data.ShipFrom?.CONTACT || "",
      AddressLine1: data.ShipFrom?.ADDRESS_LINE1 || "",
      City: data.ShipFrom?.CITY || "",
      State: data.ShipFrom?.STATE || "",
      ZipCode: data.ShipFrom?.ZIPCODE || "",
      Country: data.ShipFrom?.COUNTRY || "",
      locationid: this.locationId || null,
      shipmentId : data.id
  }));

  // Construct the final output
  return {
      TotalRecords: inputData.length,
      Records: Records,
      Details: details,
      Consolidated : dataToPopulate,
      id: cid || null,
      Status: "Open"
  };
}



refreshTheUpdateddata() {
  this.consolidationShipRequests = [];
  // delete this.shipment.Items;
  // delete this.shipment.items;
  // delete this.shipment.Packages;
  // console.log("final", this.shipment);
  const updatedShipment = { 
    ...this.shipment,  // Keep other properties
    Items: undefined,   // Remove or set properties as needed
    items: undefined,
    Packages: undefined,
    HeaderInfo: {
      ...this.shipment.HeaderInfo, // Preserve other properties in HeaderInfo
      InvoiceNo: [] // Set Invoices to an empty array
    },
    CarrierDetails: {
      ...this.shipment.CarrierDetails, // Preserve other properties in HeaderInfo
      Carrier: [] // Set Invoices to an empty array
    }
  };
  console.log("final", updatedShipment);
  this.shipment = updatedShipment;  
  this.sharedService.updateTrackingStatus(this.shipment?.HeaderInfo?.Status);
  this.sharedService.updateShipment(this.shipment);
  this.sharedService.updatefromURL('shiprequest');

  this.dataEmitter.emit(this.shipment);
  this.updateHeaderFormData(this.shipment);
}

transformDataConsolidate(inputData) {
  return {
      TotalRecords: inputData.length, // Total count of records
      Records: inputData.map(data => ({
          DocumentNumber: data.HeaderInfo.DocumentNumber || "",
          Company: data.ShipFrom.COMPANY || "",
          Contact: data.ShipFrom.CONTACT || "",
          AddressLine1: data.ShipFrom.ADDRESS_LINE1 || "",
          City: data.ShipFrom.CITY || "",
          State: data.ShipFrom.STATE || "",
          ZipCode: data.ShipFrom.ZIPCODE || "",
          Country: data.ShipFrom.COUNTRY || "",
          locationid : this.locationId
      })),
      details : {
        Locationid : this.locationId
      },
      id: null, // As per the sample JSON
      Status: "Open", // Fixed status as per the sample JSON
      Locationid : this.locationId
  };
}


updateTransformConsolidate(inputData,id) {
  return {
      TotalRecords: inputData.length, // Total count of records
      Records: inputData.map(data => ({
          DocumentNumber: data.HeaderInfo.DocumentNumber || "",
          Company: data.ShipFrom.COMPANY || "",
          Contact: data.ShipFrom.CONTACT || "",
          AddressLine1: data.ShipFrom.ADDRESS_LINE1 || "",
          City: data.ShipFrom.CITY || "",
          State: data.ShipFrom.STATE || "",
          ZipCode: data.ShipFrom.ZIPCODE || "",
          Country: data.ShipFrom.COUNTRY || ""
      })),
      id: id, // As per the sample JSON
      Status: "Open" // Fixed status as per the sample JSON
  };
}

populateDataConsolidation(data) {
  console.log("called");
  let erp = this.form.get('selectedConnection').value;
  let documentid: any = this.form.get('selectedFilter').value;
  let shipdate = this.form.get('shipDate').value;
  const date = new Date(shipdate);
  
  const constructPayload = {
    FeederSystem: erp,
    DocumentNumber: data.HeaderInfo.ConsolidationId,
    DocumentType: documentid,
    ShipDate: date?.toISOString(),
    ShipmentType: erp || '', // If there's a form control for ShipmentType
    Location: this.locationId, // If there's a form control for Location
    ERP: erp,
    TotalWeight: '020', // Default to "020" if not set
  };
  console.log(constructPayload);
  this.dataService.setDashboardData(data.HeaderInfo);
      this.mapShipmentConsolidation(data)
}

async mapShipmentConsolidation(data) {
  console.log(data);
  this.shipment = []
  // Map ShipTo Address
  const shipTo = data.ShipTo;
  if (shipTo) {
    this.shipment.ShipTo = {
      id: '',
      CITY: shipTo.city,
      EMAIL: shipTo.email,
      PHONE: shipTo.phone,
      STATE: shipTo.state,
      COMPANY: shipTo.company,
      CONTACT: shipTo.contact,
      COUNTRY: shipTo.country,
      ZIPCODE: shipTo.zipCode,
      IsActive: true,
      AddressLine3: shipTo.streetLine3,
      ADDRESS_LINE1: shipTo.streetLine1,
      ADDRESS_LINE2: shipTo.streetLine2
    };
  }

  // Map Items
  this.shipment.Items = data.Items.map(item => ({
    LocationId: '',
    ItemNo: item.itemId,
    ProductNo: item.itemId,
    Description: item.itemDescription,
    Quantity: item?.shippedQuantity || item?.totalQuantity,
    UnitCost: item.unitPrice,
    UnitWeight: item.unitWeight,
    Dimension: '',
    HTSCode: '',
    epc: '',
    IsActive: true,
    id: ''
  }));
  // this.shipment.ItemToBePack=[]
  // let formatDimension = (value: number) => value % 1 === 0 ? value.toFixed(0) : value.toString();
  // data?.packages?.forEach((handlingUnit)=>{
  //   if(handlingUnit?.length != null && handlingUnit?.width != null && handlingUnit?.height != null && 
  //     handlingUnit.length > 0 && handlingUnit.width > 0 && handlingUnit.height > 0){
  //     handlingUnit.dimension = `${formatDimension(Number(handlingUnit.length))}X${formatDimension(Number(handlingUnit.width))}X${formatDimension(Number(handlingUnit.height))}`;
  //   }
  //   const handlingUnitItem=data?.items?.filter((item)=>
  //     handlingUnit?.huid==item?.huid
  //   ).map(item => ({
  //     LocationId: '',
  //     ItemNo: item.itemId,
  //     ProductNo: item.itemId,
  //     Description: item.itemDescription,
  //     Quantity: item?.shippedQuantity || item?.totalQuantity,
  //     UnitCost: item.unitPrice,
  //     UnitWeight: item.unitWeight,
  //     Dimension: item?.dimension || handlingUnit?.dimension || '',
  //     HTSCode: '',
  //     epc: '',
  //     IsActive: true,
  //     id: '',
  //     ERPHandlingUnit: handlingUnit?.huid,
  //   }));
  //   this.shipment?.ItemToBePack.push(handlingUnitItem);
  // })

  // await this.packAllItems(this.shipment?.ItemToBePack);

  // Map Carrier Details
  this.shipment.CarrierDetails = {
    Carrier: data.CarrierDetails.carrier,
    ServiceName: data.CarrierDetails.service,
    PaymentType: data.CarrierDetails.freightPayorType,
    ShippingAccount: data.CarrierDetails.freightPayorAccountNumber,
    BillingAccount: "",
    BillingCountry: "",
    BillingZipCode: "",
    Reference1: data.CarrierDetails.carrierReference1,
    Reference2: data.CarrierDetails.carrierReference2,
    Reference3: "",
    Reference4: "",
    Note: data.CarrierDetails.shippingNotes,
    UserId: "",
    Password: "",
    AccessKey: ""
  };
  if (this.isFromShipNow) {
    this.shipment.HeaderInfo = {};
    this.shipment.HeaderInfo.ShipmentType = "Business";
    this.shipment.HeaderInfo.DocumentNumber = data.deliveryNo;
  }
  delete this.shipment?.ItemToBePack;
  this.dataEmitter.emit(this.shipment);
}

consolidation_dialog : boolean = false;
openDialog()
{ 
  this.getConsolidationData();
  this.consolidation_dialog = true;
  this.showOverlay = true;
}

close_consolidation_dialog()
{

  this.consolidation_dialog = false;
  this.showOverlay = false;
}
exportToExcel(): void {
  const worksheetData = this.createExcelData(this.finalColumnsConsolidation, this.consolidationShipRequests);
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(worksheetData);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Consolidation Data');
  XLSX.writeFile(wb, 'consolidation_data.xlsx');
}
// Map the header data to the actual shipment data
createExcelData(headers: any[], data: any[]): any[] {
  const formattedData = [];

  // Add header row to the Excel sheet
  const headerRow = headers.map(header => header.header);
  formattedData.push(headerRow);

  // Loop through each shipment data and map it to the header field names
  data.forEach((shipment) => {
    const row = headers.map(header => {
      const fields = header.fieldName.split('.');
      let value = shipment;
      fields.forEach(field => value = value ? value[field] : '');
      return value;
    });
    formattedData.push(row);
  });

  return formattedData;
}

filterFields = [
  {
    id: 'locationName',
    label: 'Location Name',
    type: 'dropdown',
    options: this.generateFilterOptions('LocationName'),
    optionLabel: 'name',
    optionValue: 'value',
    selectedValue: null,
  },
  {
    id: 'carrier',
    label: 'Carrier',
    type: 'dropdown',
    options: this.generateFilterOptions('Carrier'),
    optionLabel: 'name',
    optionValue: 'value',
    selectedValue: null,
  },
  {
    id: 'status',
    label: 'Status',
    type: 'dropdown',
    options: this.generateFilterOptions('Status'),
    optionLabel: 'name',
    optionValue: 'value',
    selectedValue: null,
  },
  {
    id: 'search',
    label: 'Search',
    type: 'text',
    placeholder: 'Enter keyword',
    selectedValue: '',
  },
];


generateFilterOptions(fieldPath: string): any[] {
  const resolveNested = (obj: any, path: string): any => {
    return path.split('.').reduce((prev, curr) => prev && prev[curr], obj);
  };

  const uniqueValues = new Set(
    this.consolidationShipRequests.map((request) =>
      resolveNested(request, fieldPath)
    )
  );

  return Array.from(uniqueValues).map((value) => ({
    name: value || 'Unknown', // Handle null/undefined values
    value: value,
  }));
}

resetFilters() {
  this.loadStoredResponses();
  //this.filteredShipRequests = [...this.filteredShipRequests];
}
loadStoredResponses() {
  const storedResponses = JSON.parse(localStorage.getItem('consolidationResponses') || '[]');
  const storedTimestamp = localStorage.getItem('consolidationTimestamp');

  // Check if the stored responses exist
  if (storedResponses && storedTimestamp) {
    const storedDate = new Date(Number(storedTimestamp));
    const currentDate = new Date();

    // Reset to 12 AM for both storedDate and currentDate
    storedDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);

    // Compare dates; if they are the same, show the stored responses
    if (storedDate.getTime() === currentDate.getTime()) {
      console.log('Stored responses:', storedResponses);
      
      // Loop through storedResponses and process each item
      storedResponses.forEach((item: any) => {
        const details = item;
        console.log('Processing details:', details);
    
        // Handling Status and Open/Close logic
        if (details?.HeaderInfo?.Status === 'Open') {
          details.items = this.generateOpenItems(details);
          details.isOpenStatus = true;
          console.log('Status is Open:', details);
        } else if (details?.HeaderInfo?.Status === 'Shipped') {
          details.items = this.generateItems(details);
          details.isOpenStatus = false;
          console.log('Status is Shipped:', details);
        } else if (details?.HeaderInfo?.Status === 'Cancelled') {
          details.items = this.generateItems(details);
          details.isOpenStatus = false;
          console.log('Status is Cancelled:', details);
        } else {
          details.items = this.generateItems(details);
          details.isOpenStatus = false;
          console.log('Status is Other:', details);
        }
    
        // Handling TrackingNumber
        if (details?.Packages && details.Packages.length > 0) {
          const trackingNumber = details.Packages.find(pkg => pkg.TrackingNumber)?.TrackingNumber;
          details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
          console.log('Tracking number:', details.TrackingNumber);
        }
    
        // Handling CarrierDetails and ServiceName
        if (details?.CarrierDetails) {
          console.log('CarrierDetails found:', details.CarrierDetails);
          const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
          console.log('ServiceName to match:', serviceCodeToMatch);
          console.log('ServiceName to match:', this.carrierServices);
          // Iterate through the carrierservices array and update the matching object
          this.carrierServices.forEach(service => {
            if (
                service.CarrierName === "RL" &&
                service.ServiceName === "Standard" &&
                service.ServiceCode === "STF"
            ) {
                service.ServiceCode = "STD"; // Update ServiceCode
            }
          });
          const matchedService = this.carrierServices.find(service => service.ServiceCode === serviceCodeToMatch);
          console.log('Matched service:', matchedService);
    
          if (matchedService) {
            const serviceName = matchedService.ServiceName;
            console.log('Matched Service:', matchedService);
            console.log('Service name found:', serviceName);
            
            // Check if the item with the same TrackingNumber already exists in shipRequests
            // const existingItem = this.shipRequests.find(req => req.HeaderInfo.DocumentNumber === details.HeaderInfo.DocumentNumber);
            // if (!existingItem) {
            //   // Push updated details to shipRequests only if not already present
            //   this.shipRequests.push({
            //       ...details,
            //       TrackingNumber: details?.TrackingNumber,
            //       ServiceName: serviceName,
            //   });
    
            //   console.log('Updated shipRequests:', this.shipRequests);
            // } else {
            //   console.log('Duplicate item detected for TrackingNumber:', details.HeaderInfo.DocumentNumber);
            // }
            const existingItemIndex = this.consolidationShipRequests.findIndex(req => req.HeaderInfo.DocumentNumber === details.HeaderInfo.DocumentNumber);

if (existingItemIndex === -1) {
  // If no existing item is found, push the new item
  this.consolidationShipRequests.push({
    ...details,
    TrackingNumber: details?.TrackingNumber,
    ServiceName: serviceName,
  });
  console.log('Updated shipRequests:', this.consolidationShipRequests);
} else {
  // Update the existing item with new details
  this.consolidationShipRequests[existingItemIndex] = {
    ...this.consolidationShipRequests[existingItemIndex], // Keep existing properties
    ...details, // Overwrite with new details
    TrackingNumber: details?.TrackingNumber, // Explicitly set updated TrackingNumber
    ServiceName: serviceName, // Explicitly set updated ServiceName
  };
  console.log('Updated existing item in shipRequests:', this.consolidationShipRequests[existingItemIndex]);
}

          } else {
            console.log('No matched service found for:', details?.TrackingNumber);
          }
        } else {
          console.log('No CarrierDetails found for:', details);
        }
      });
      console.log("this.shipRequests", this.consolidationShipRequests);
      
      // After processing all items, update filteredShipRequests
      this.consolidationShipRequests = [...this.consolidationShipRequests];
      this.initializeFilters();
       // Copy the updated shipRequests
      this.cdr.detectChanges();
      console.log('Updated filteredShipRequests:', this.consolidationShipRequests);
    
    } else {
      // Clear old data if the stored date is not today
      console.log('Stored date is not today, clearing old data');
      localStorage.removeItem('consolidationResponses');
      localStorage.removeItem('consolidationTimestamp');
    }    
    
  }
}

applyFilters() {
  // Make a snapshot of the original filtered data
  const originalData = [...this.consolidationShipRequests];
  console.log('Original Data Snapshot:', originalData); // Debugging to see the original data

  const appliedFilters = this.filterFields.filter(filter => filter.selectedValue != null);
  console.log('Applied Filters:', appliedFilters); // Debugging to check if filters are being collected properly

  if (appliedFilters.length) {
    // Apply the filters on the snapshot of data
    this.consolidationShipRequests = originalData.filter(request => {
      return appliedFilters.every(filter => {
        const fieldPath = this.getFilterPath(filter.id);  // Map the field id to the correct path
        const selectedValue = filter.selectedValue;
        console.log(`Checking filter: ${fieldPath} with value: ${selectedValue}`); // Debugging the field and value

        const requestValue = this.getNestedValue(request, fieldPath);
        console.log(`Request value for ${fieldPath}: ${requestValue}`); // Debugging the value retrieved from the request

        return selectedValue == null || requestValue === selectedValue;
      });
    });
    console.log('Filtered Ship Requests:', this.consolidationShipRequests); // Debugging to check the filtered results
  } else {
    console.log('No filters selected.');
    this.loadStoredResponses();
  }
}
getFilterPath(filterId: string): string {
  // Mapping filter ID to correct field path in the object
  const filterPaths: { [key: string]: string } = {
    "carrier": "CarrierDetails.Carrier",
    "serviceName":"ServiceName",
    "shiptocompany":"ShipTo.COMPANY",
    "shiptocity": "ShipTo.CITY",
    "shiptocontact" : "ShipTo.CONTACT",
    "shiptocountry" : "ShipTo.COUNTRY",
    "status" : "HeaderInfo.Status",
    "shipmenttype" : "HeaderInfo.ShipmentType"
    // Add more mappings here as needed
  };

  return filterPaths[filterId] || filterId; // Default to the provided filterId if no mapping found
}
getNestedValue(obj: any, path: string): any {
  const pathParts = path.split('.');
  let value = obj;
  
  for (let part of pathParts) {
    if (value && value.hasOwnProperty(part)) {
      value = value[part];
    } else {
      value = undefined;
      break;
    }
  }

  console.log(`getNestedValue for path ${path}: ${value}`); // Debugging to see the nested value being retrieved
  return value;
}
carrierServices:any=[];

initializeFilters() {
  if (this.consolidationShipRequests?.length) {
    this.filterFields = [
      {
        id: 'carrier',
        label: 'Carrier',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select" }, ...this.generateFilterOptions('CarrierDetails.Carrier')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'serviceName',
        label: 'Service Name',
        type: 'dropdown',
        options: [{ label: 'Select', value: null ,name:"Select" }, ...this.generateFilterOptions('ServiceName')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocompany',
        label: 'Ship To Company',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('ShipTo.COMPANY')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocity',
        label: 'Ship To City',
        type: 'dropdown',
        options: [{ label: 'Select', value: null ,name:"Select" }, ...this.generateFilterOptions('ShipTo.CITY')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocontact',
        label: 'Ship To Contact',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('ShipTo.CONTACT')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocountry',
        label: 'Ship To Country',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('ShipTo.COUNTRY')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'status',
        label: 'Status',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('HeaderInfo.Status')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shipmenttype',
        label: 'Shipment Type',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('HeaderInfo.ShipmentType')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
    ];
  }
  console.log("this.filterFields",this.filterFields);
}
checkForChanges() {
  // Compare initialData and currentData to detect changes
  console.log("this.dataToPopulate",this.dataToPopulate);
  console.log("this.consolidationShipRequests",this.consolidationShipRequests);

  this.isDataChanged = JSON.stringify(this.dataToPopulate) !== JSON.stringify(this.consolidationShipRequests);
}
closeAndMapData()
{ 
  console.log("unsavedData",this.unsavedData);
  console.log("consolidationShipRequests",this.consolidationShipRequests);
  if(this.consolidationShipRequests && this.consolidationShipRequests.length > 0)
  {  
  if(this.unsavedData && this.unsavedData.length > 0)
  {
    this.confirmPopup.showConfirm(
      `Are you sure you want to close there are unsaved document number ${this.unsavedData?.[0]?.HeaderInfo.DocumentNumber} if closed old data will be retained?`,
      () => {
  
            if (this.consolidationShipRequests?.length > 0) {
              this.consolidationShipRequests = this.consolidationShipRequests.filter(
                x => x.HeaderInfo.DocumentNumber != this.unsavedData?.[0]?.HeaderInfo.DocumentNumber
              );
              this.unsavedData = [];
              console.log("this.consolidationShipRequests", this.consolidationShipRequests);
              
              // Take the base data from the first index
              const baseObject = { ...this.consolidationShipRequests[0] };
            
              // Combine items from all requests into a single array
              const combinedItems = this.consolidationShipRequests.reduce((acc, request) => {
                  // Ensure Items exist and are an array before processing
                  if (Array.isArray(request.Items)) {
                      acc.push(...request.Items);
                  }
                  return acc;
              }, []);
            
              // Combine document numbers into a comma-separated string
              // const combinedDocumentNumbers = this.consolidationShipRequests
              //     .map((request) => request.HeaderInfo?.DocumentNumber)
              //     .filter((docNumber) => !!docNumber) // Filter out undefined/null document numbers
              //     .join(',');
              const combinedDocumentNumbers = this.consolidationShipRequests
                .map((request) => request.HeaderInfo?.DocumentNumber?.trim()) // Trim spaces from each document number
                .filter((docNumber) => !!docNumber) // Filter out undefined/null/empty document numbers
                .join(',');
            
              // Add consolidation-specific fields
              const newObject = {
                  ...baseObject,
                  Items: combinedItems, // Update items with the combined array
                  HeaderInfo: {
                      ...baseObject.HeaderInfo, // Preserve existing header fields
                      InvoiceNo: combinedDocumentNumbers, // Add combined document numbers
                      IsConsolidation: true, // Mark as consolidated
                      ConsolidationId: this.consolidatedID, // Use the provided consolidated ID
                  },
              };
            
              console.log("New Consolidated Object:", newObject);
              console.log("this.shipments",this.shipment);
              console.log("this.newObject",newObject);
              this.dataToPopulate =newObject;
              this.shipment = newObject;
          
              this.form.get('selectedFilter')?.setValue(newObject.HeaderInfo['DocumentType']);
              this.form.get('searchTerm')?.setValue(newObject.HeaderInfo['ConsolidationId']);
              this.form.get('selectedConnection')?.setValue(newObject.HeaderInfo['FeederSystem']);
              
              // Set the pickupDate and shipDate if available, otherwise clear them
              this.form.get('pickupDate')?.setValue(newObject.HeaderInfo['ShipDate'] ? new Date(newObject.HeaderInfo['ShipDate']) : null);
              this.form.get('shipDate')?.setValue(new Date());
                // this.populateDataConsolidation(newObject)
            this.sharedService.updateTrackingStatus(this.shipment?.HeaderInfo?.Status);
            this.sharedService.updateShipment(this.shipment);
            this.sharedService.updatefromURL('shiprequest');
            if(this.consolidationShipRequests.length > 1){
              this.isConsolidated = true; // Set flag to indicate consolidation is created
              this.updateConsolidationDataAPI();
              this.dataEmitter.emit(this.shipment);
            }

            //this.updateHeaderFormData(this.consolidationShipRequests);
            this.showConsolidationDialog = false;
              // this.shipments = newObject;
            } else {
              console.error("No data available in the consolidationShipRequests array.");
            }
       // this.retainInitialData(); // Restore initial data
   
    }
    // console.log("this.dataToPopulate",this.dataToPopulate);
  
    // this.showConsolidationDialog = false;
    );
  }
  else{
    if (this.consolidationShipRequests?.length > 0) {
      // Take the base data from the first index
      const baseObject = { ...this.consolidationShipRequests[0] };
    
      // Combine items from all requests into a single array
      const combinedItems = this.consolidationShipRequests.reduce((acc, request) => {
          // Ensure Items exist and are an array before processing
          if (Array.isArray(request.Items)) {
              acc.push(...request.Items);
          }
          return acc;
      }, []);
    
      // Combine document numbers into a comma-separated string
      // const combinedDocumentNumbers = this.consolidationShipRequests
      //     .map((request) => request.HeaderInfo?.DocumentNumber)
      //     .filter((docNumber) => !!docNumber) // Filter out undefined/null document numbers
      //     .join(',');
      const combinedDocumentNumbers = this.consolidationShipRequests
        .map((request) => request.HeaderInfo?.DocumentNumber?.trim()) // Trim spaces from each document number
        .filter((docNumber) => !!docNumber) // Filter out undefined/null/empty document numbers
        .join(',');
    
      // Add consolidation-specific fields
      const newObject = {
          ...baseObject,
          Items: combinedItems, // Update items with the combined array
          HeaderInfo: {
              ...baseObject.HeaderInfo, // Preserve existing header fields
              InvoiceNo: combinedDocumentNumbers, // Add combined document numbers
              IsConsolidation: true, // Mark as consolidated
              ConsolidationId: this.consolidatedID, // Use the provided consolidated ID
          },
      };
    
      console.log("New Consolidated Object:", newObject);
      console.log("this.shipments",this.shipment);
      console.log("this.newObject",newObject);
      this.dataToPopulate =newObject;
      this.form.get('selectedFilter')?.setValue(newObject.HeaderInfo['DocumentType']);
      this.form.get('searchTerm')?.setValue(newObject.HeaderInfo['ConsolidationId']);
      this.form.get('selectedConnection')?.setValue(newObject.HeaderInfo['FeederSystem']);
      
      // Set the pickupDate and shipDate if available, otherwise clear them
      this.form.get('pickupDate')?.setValue(newObject.HeaderInfo['ShipDate'] ? new Date(newObject.HeaderInfo['ShipDate']) : null);
      this.form.get('shipDate')?.setValue(new Date());
      this.shipment = newObject;
        // this.populateDataConsolidation(newObject)
    this.sharedService.updateTrackingStatus(this.shipment?.HeaderInfo?.Status);
    this.sharedService.updateShipment(this.shipment);
    this.sharedService.updatefromURL('shiprequest');
    if(this.consolidationShipRequests.length > 1){
      this.isConsolidated = true; // Set flag to indicate consolidation is created
      this.updateConsolidationDataAPI();
      this.dataEmitter.emit(this.shipment);
      }
    //this.updateHeaderFormData(this.consolidationShipRequests);
    this.showConsolidationDialog = false;
      // this.shipments = newObject;
    } else {
      if(this.consolidatedID != '')
      {
        console.error("No data available in the consolidationShipRequests array.");
        this.confirmPopup.showConfirm(
          'Are you sure ? this will remove the created consolidated id.',
          () => {
            // Log for debugging
            this.showConsolidationDialog = false;
            this.additionalInfo = "";
            this.consolidatedID = "";
            this.consolidationShipRequests = [];
            this.unsavedData = [];
            this.sendFilteredData = [];

          }
        );
      }
      else{
        this.showConsolidationDialog = false;
      }

     
    }
  }
}
else if(this.consolidationShipRequests && this.consolidationShipRequests.length === 0 && this.consolidatedID != '')
{
  this.confirmPopup.showConfirm(
    'Are you sure ? this will remove the created consolidated orders.ConsolidationID will not be removed you can add orders to existing consolodation ID',
    () => {
      // Log for debugging
      this.showConsolidationDialog = false;
      this.consolidationShipRequests = [];
      this.unsavedData = [];
      this.sendFilteredData = [];

    }
  );
}
else{
  this.showConsolidationDialog = false;
}
}
splitData : any;
// splitByInvoiceNumber(jsonData: any): any[] {
//   console.log("jsonData", jsonData);

//   // Validate jsonData and its properties
//   if (!jsonData || !jsonData.HeaderInfo ||  !jsonData.HeaderInfo.Invoices) {
//     console.error("Invalid jsonData or missing InvoiceNo");
//     return [];
//   }

//   const invoiceNumbers =   jsonData.HeaderInfo.Invoices.split(',');
  
//   return invoiceNumbers.map(invoice => {
//     const newObject = JSON.parse(JSON.stringify(jsonData)); // Deep copy
//     newObject.HeaderInfo.InvoiceNo = invoice.trim(); // Set the specific invoice number
//     return newObject;
//   });
// }
splitByInvoiceNumber(jsonData: any): any[] {
  console.log("jsonData", jsonData);

  // Validate jsonData and its properties
  if (!jsonData || !jsonData.HeaderInfo || !jsonData.HeaderInfo.InvoiceNo || !jsonData.Items || jsonData.Items.length === 0) {
    console.error("Invalid jsonData or missing InvoiceNo/Items");
    return [];
  }

  const invoiceNumbers = jsonData.HeaderInfo.InvoiceNo.split(',').map(invoice => invoice.trim());
  const totalItems = jsonData.Items;
  
  // Calculate how many items each invoice should get
  const itemsPerInvoice = Math.ceil(totalItems.length / invoiceNumbers.length);
  
  // Create a deep copy of the original jsonData to avoid modifying the original structure
  const result = [];

  // Distribute items across invoice numbers
  let itemIndex = 0;
  for (let i = 0; i < invoiceNumbers.length; i++) {
    const newObject = JSON.parse(JSON.stringify(jsonData)); // Deep copy

    // Assign the current invoice number
    newObject.HeaderInfo.InvoiceNo = invoiceNumbers[i];
    
    // Assign items to the current invoice
    newObject.Items = totalItems.slice(itemIndex, itemIndex + itemsPerInvoice);
  itemIndex += itemsPerInvoice;

    result.push(newObject);
  }

  return result;
}


splitByInvoiceNumberShipped(jsonData: any): any[] {
  console.log("jsonData", jsonData);

  // Validate jsonData and its properties
  // if (!jsonData || !jsonData.HeaderInfo) {
  //   console.error("Invalid jsonData or missing InvoiceNo/Items");
  //   return [];
  // }
  const result = [];
  const invoiceNumbers = jsonData?.HeaderInfo?.InvoiceNo?.split(',').map(invoice => invoice.trim());
  for (let i = 0; i < invoiceNumbers?.length; i++) {
    const newObject = JSON.parse(JSON.stringify(jsonData)); // Deep copy

    // Assign the current invoice number
    newObject.HeaderInfo.InvoiceNo = invoiceNumbers[i];
    
    // Assign items to the current invoice

    result.push(newObject);
  }
  return result;
}


private initialConsolidationShipRequests: any[] = []; // Store the initial state
isDataChanged = false; // Flag to track unsaved changes

// Helper method to check if data has changed
private hasDataChanged(): boolean {
  return (
    JSON.stringify(this.unsavedData) !==
    JSON.stringify(this.consolidationShipRequests)
  );
}

// Update the flag whenever data changes
private markAsChanged() {
  this.isDataChanged = this.hasDataChanged();
}

deliveryNoChange(){
  if((this.shipment?.HeaderInfo?.Status != 'Shipped' && this.shipment?.HeaderInfo?.Status != 'Cancelled') && this.shipment){
    const searchValue = this.form.get('searchTerm').value;
    this.sharedService.updateInvoiceNumber(searchValue);
  }
}
consolidationData : any;
finalConsildatedDatatoMap : any [];
getConsolidationData() {
  this.shipNowService.consolidationGetData().subscribe(
    (data) => {
      if (data.responseCode === "1000") {
        this.consolidationData = data.consolidationdata;
        console.log("Raw Data:", data.consolidationdata);
        console.log("Mapped Data:", this.consolidatedDetails);
        this.finalConsildatedDatatoMap = this.consolidatedDetails;
        this.finalConsildatedDatatoMap = this.finalConsildatedDatatoMap.sort((a, b) => {
          const idA = a?.HeaderInfo?.ConsolidationId || '';
          const idB = b?.HeaderInfo?.ConsolidationId || '';
          return idB.localeCompare(idA); // Sort in descending order
        });
        
      } else {
        console.warn("Failed to fetch data, response code:", data.responseCode);
      }
    },
    (error) => {
      console.error("Error fetching data:", error);
    }
  );
}
get consolidatedDetails() {
  return this.consolidationData?.map(data => data.details?.Consolidated).filter(x => x !== undefined) || [];
}



itemsPopupVisible = false;
selectedRowItems:any = [];

// openItemsPopup(items: any[]) {
//   console.log(items);
//   this.selectedRowItems = items;
//   this.itemsPopupVisible = true;
// }
totalQuantity : any;
typeToShow : any;
openItemsPopup(items: any,type : any) {
  console.log(items);
  this.typeToShow = type;

  if(type === 'DocumentNumber')
  {
    this.selectedRowItems = items;
    this.itemsPopupVisible = true;
  console.log(this.selectedRowItems?.HeaderInfo?.InvoiceNo);
  }
  else if (type === 'label') {
    this.getLabel = items.shippingDocuments.filter(
      x => x.contentType.toUpperCase() === 'LABEL'
    )[0];
    console.log(this.getLabel);
  
    // Set preview URL based on docType
    if (this.getLabel?.docType === 'PDF') {
      this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
        `data:application/pdf;base64,${this.getLabel.encodedLabel}`
      );
    } else {
      // Assuming base64 encoding for images
      this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
        `data:image/png;base64,${this.getLabel.encodedLabel}` // Adjust MIME type as needed (e.g., image/jpeg)
      );
    }
    
    this.itemsPopupVisible = true;
  }
  else{
    items = items.Items;
    this.typeToShow = type;
    this.selectedRowItems = items;
    this.itemsPopupVisible = true;
    // Calculate the total quantity of items
    this.totalQuantity = items.reduce((total, item) => total + parseInt(item.Quantity, 10), 0);
  }

}

getDocumentNumbers() {
  const invoices = this.selectedRowItems?.HeaderInfo?.InvoiceNo;
  return invoices ? invoices.split(',') : [];
}
mapShipmentId(invoiceNumbers: any): any {
  return invoiceNumbers;
}


  splitDataConsolidation : any;
  selectedConsolidation(items : any)
  {
    console.log(items);
    const validData = items;
    this.additionalInfo = items.HeaderInfo.ConsolidationId;
    this.consolidatedID = items.HeaderInfo.ConsolidationId;
    let status = items.HeaderInfo.Status
    if(status === "Shipped")
    {
      const splitData = this.splitByInvoiceNumberShipped(validData);
      console.log("splitData",splitData);
      this.shipment = validData;

      this.splitDataConsolidation = splitData;
      this.maptoConsilidationTable(splitData);
      this.consolidation_dialog = false;
      this.isConsolidated = true;
      this.isrecentShipmentsBtn = true;
    }
    else {
      this.shipment = validData;
      const splitData = this.splitByInvoiceNumber(this.shipment);
      console.log("splitData",splitData);
      this.splitDataConsolidation = splitData;
      this.maptoConsilidationTable(splitData);
      this.consolidation_dialog = false;
      this.isConsolidated = true;
    }

    // if (validData != undefined) {
    //   this.additionalInfo = '';
    //   const details = validData;
    //   const currentShipTo = details.ShipTo;

    //   if (details.HeaderInfo.Status === 'Shipped') {
    //     this.warningPopup.showWarning('Order already shipped, consolidation is not possible.');
    //     return;
    //   }

    //   // Check and update baseShipToData
    //   if (!this.baseShipToData) {
    //     this.baseShipToData = currentShipTo;
    //     details.isMismatched = false;
    //     this.sendFilteredData = [details];
    //   } else {
    //     // Compare with baseShipToData
    //     if (this.isSameShipTo(currentShipTo, this.baseShipToData)) {
    //       details.isMismatched = false;
    //       this.sendFilteredData.push(details);
    //     } else {
    //       details.isMismatched = true;
    //       this.sendFilteredData.push(details);
    //       this.warningPopup.showWarning('The ShipTo details do not match the base shipment, consolidation is not possible.');
    //     }
    //   }

    //   // Update consolidationShipRequests with unique and matched data only
    //   const uniqueData = this.sendFilteredData.filter(
    //     (newItem) =>
    //       !this.consolidationShipRequests.some((existingItem) => existingItem.id === newItem.id) &&
    //       !newItem.isMismatched
    //   );

    //   // Log for debugging
    //   console.log('Updated uniqueData:', uniqueData);

    //   // Add unique entries and track new data
    //   this.consolidationShipRequests = [...this.consolidationShipRequests, ...uniqueData];
    //   console.log('Updated consolidationShipRequests:', this.consolidationShipRequests);
    
    //   // Track new unsaved data if this is not the first consolidation
    //   if (this.isConsolidated) {
    //     if (!this.unsavedData) {
    //       this.unsavedData = [];
    //     }
    //     this.unsavedData.push(...uniqueData);
    //     console.log('Tracked unsavedData:', this.unsavedData);
    //     this.markAsChanged(); // Mark unsaved changes
    //   }

    //   localStorage.setItem('consolidationResponses', JSON.stringify(this.consolidationShipRequests));
    //   localStorage.setItem('consolidationTimestamp', Date.now().toString());
    //   this.initializeFilters();
    //   this.loadStoredResponses();
    //   this.cdr.detectChanges(); // Manually trigger change detection
    //   this.isDataLoaded = true;
    //   this.cdr.detectChanges();
    // } else {
    //   this.warningPopup.showWarning('Invalid document number. Please enter a valid document number.');
    // }
  }
  getStatusColor(status: string): string {
    if (status === 'Open') {
      return 'rgb(0, 174, 255)'; // Blue color for Open
    } else if (status === 'Shipped') {
      return 'rgb(74, 156, 26)'; // Green color for Shipped
    } else if (status === 'Cancelled') {
      return 'rgb(255, 0, 0)'; // Red color for Cancelled
    }
    return ''; // Default case if no matching status
  }

  
}


