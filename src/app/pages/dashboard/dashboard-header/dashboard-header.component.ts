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
} from '@angular/core';
import { Table } from 'primeng/table';
import { HttpClient, withJsonpSupport } from '@angular/common/http';
import { ERPSHIPService } from 'src/app/erpship.service';
import { MessageService } from 'primeng/api';
import { ShipRequestToShipNowService } from '../../../services/ship-now/shiprequesttoshipnow.service';
import { Observable, forkJoin } from 'rxjs';
import { PrimeNGConfig } from 'primeng/api';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { JsonPipe, Location } from '@angular/common';
import {
  FormGroup,
  FormControl,
  ValidatorFn,
  Validators,
  FormBuilder,
} from '@angular/forms';
import { ThisReceiver } from '@angular/compiler';

import { filter, take } from 'rxjs/operators';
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
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-dashboard-header',
  templateUrl: './dashboard-header.component.html',
  styleUrls: ['./dashboard-header.component.scss'],
})
export class DashboardHeaderComponent implements OnInit {
  // Define an EventEmitter property with the @Output decorator
  @Output() dataEmitter = new EventEmitter<string>();
  @ViewChild('cursorFocus') cursorFocus!: ElementRef;
  @Output() triggerRefresh = new EventEmitter<void>();
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  showWarning: boolean = false;
  @ViewChild('ot') overlayPanel: OverlayPanel;
  @Input() refreshFlag: boolean = false;
  startRowCount=0;
  endRowCount=50;
  columns = [
    {
      header: 'Request ID / Label ID',
      fieldName: 'details.HeaderInfo.DocumentNumber',
    },
    {
      header: 'Ship Date',
      fieldName: 'details.HeaderInfo.ShipDate',
    },
    {
      header: 'Ship Method',
      fieldName: 'details.CarrierDetails.Carrier',
    },
    {
      header: 'Service Name',
      fieldName: 'details.Packages[0].ItemsInfo[0].Class',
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

  historyOrders: any[] = [];
  Org_historyOrders: any[] = [];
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
  filters: any;
  deliveries: any;
  listVisible: boolean = false;
  menuVisible: boolean = false;
  searchDialogVisible: boolean = false;
  showOverlay: boolean = false;
  filterHistoryOrders: any;
  locationId: any;
  isFromShipNow: boolean = false;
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

  ) {
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {

        data['paymentTypes'] = this.paymentTypes;
        this.LocationMasterData = data;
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
        this.connections = this.sortByField(this.connections, 'Name')
        this.filters = this.sortByField(data.ordertypes, 'Name');
        this.carrierOptions = data.carrierconfiguration;
        this.services = this.LocationMasterData.carrierconfiguration.flatMap(item => {
          item.carrierServices.forEach(service => {
            service.CarrierName = item?.CarrierName;
          });
          return item.carrierServices.filter(service=>service.IsActive);
        });
        this.filteredERPOptions = this.connections;
        this.statusOptions = data.shipmentstatuses;
        this.statusOptions = [
          { description: "Select", id: "" },
          ...data.shipmentstatuses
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
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId
    this.initializeForm();
    // Listen to changes in the location dropdown
    this.filterForm.get('locationid').valueChanges.subscribe((selectedLocationId) => {
      this.filterCarriersByLocation(selectedLocationId);
      this.filterERPByLocation(selectedLocationId);
      this.populateData();
    });
    this.form.controls['selectedFilter'].setValue('Delivery Order');
    this.form.controls['selectedConnection'].setValue('Manual');
    this.searchId = this.rowDataFromShipRequest.getData();
    this.form.get('searchTerm')?.setValue(this.rowDataFromShipRequest.getData());
    if(this.searchId){
      this.searchFilter();
      this.rowDataFromShipRequest.setData('')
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
    if(this.shipments)
    {
      console.log("Changes Called",this.shipments);
    }

    // Check for changes in shipment or specifically the country
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
      this.ngOnInit();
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
    // Reset the form fields to default values
    this.filterForm.reset({
      location: '',
      carrier: '',
      fromdate: '',
      todate: '',
      feederSystem: '',
      deliveryNumber: '',
      shipToCompany: '',
      status: ''
    });
    const currentDate = new Date();
    const nextWeekDate = new Date();
    nextWeekDate.setDate(currentDate.getDate() - 6);

    this.filterForm.get('locationid').patchValue(this.xhistoryLocationId);
    this.filterForm.get('status').patchValue("Shipped");
    this.filterForm.get('fromdate').patchValue(nextWeekDate);
    this.filterForm.get('todate').patchValue(currentDate);
    // Log that filters have been removed
    // Reset the filtered data or perform any additional logic as needed
  }
  ngAfterViewInit(): void {
    // Focus the input field
    this.cursorFocus.nativeElement.focus();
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
    if (!this.isInitialized) {  // Run initialization logic only once
      const currentDate = new Date();
      const nextWeekDate = new Date();
      nextWeekDate.setDate(currentDate.getDate() - 6);

      const nextDayDate = new Date();
      nextDayDate.setDate(nextDayDate.getDate() + 2);

      // Initialize filter form with default values
      this.filterForm.get('locationid').patchValue(this.xhistoryLocationId);
      this.filterForm.get('status').patchValue('Shipped');
      this.filterForm.get('fromdate').patchValue(nextWeekDate);
      this.filterForm.get('todate').patchValue(nextDayDate);
      this.filterForm.get('carrier').patchValue('');
      this.filterForm.get('feedersystem').patchValue('');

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
          rowstart: 0,
          rowend: 50
        }
      };

      // Mark as initialized after the first payload setup
      this.isInitialized = true;
    } else {
      // If already initialized, use the updated payload from the form
      payload = this.filterForm.value;

      // Construct the formatted payload based on updated form values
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
    }

    // Check if the payload has changed before making the API request
    this.xfservice.getdatafromfilters(this.formattedPayload).subscribe(
      (data) => {
        this.historyOrders = data.shipmentsdata;
        this.Org_historyOrders = data.shipmentsdata;
        this.totalRecordsPaginator=data.totalcount;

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

  filterShipment(search) {

    this.xfservice.getShippedShipmentByDocumentNo(search).subscribe({
      next: (response: any) => {
        if (Array.isArray(response) && response.length > 0) {
          this.shipment = response[0].details;
        }
        else {
          // this.dataEmitter.emit(this.shipment);
          this.warningPopup.showWarning('Request ID not found');
          return;
        }

        if (this.isFromShipNow) {
          this.shipment.HeaderInfo.ShipmentType = "Business"
        }
        const value = this.form.get('selectedFilter')?.value;
        this.searchTerm = this.shipment.HeaderInfo.DocumentNumber;
        this.dataEmitter.emit(this.shipment);
        this.updateHeaderFormData(this.shipment);

      },
      error: (err) => {

      },
    });
    if(this.overlayPanel){
    this.overlayPanel.hide();
    }
  }

  updateHeaderFormData(data) {
    this.form.get('selectedFilter')?.setValue(data['HeaderInfo']['DocumentType']);
    this.form.get('searchTerm')?.setValue(data['HeaderInfo']['DocumentNumber']);
    this.form.get('selectedConnection')?.setValue(data['HeaderInfo']['FeederSystem']);
    this.form.get('pickupDate')?.setValue(data['HeaderInfo']['ShipDate']);
    this.form.get('shipDate')?.setValue(new Date());
  }

  searchFilter() {
    // const searchTerm = !this.form.get('searchTerm')?.value
    //   ? this.searchId.toString()
    //   : this.form.get('searchTerm')?.value;

    let searchTerm = this.form.get('searchTerm')?.value || this.rowDataFromShipRequest.getData();
    searchTerm = typeof searchTerm == 'string' ? searchTerm.trim() : searchTerm;
    if (!searchTerm) {
      this.showWarning = true;
      this.warningPopup.showWarning('Please Enter Document Number');
    } else {
      const erp = this.form.get('selectedConnection').value
      if (erp.startsWith('SAP')) {
        this.orderService.getOrderAcumaticaData(searchTerm).subscribe(
          (data) => {
            data={
              "deliveryNo": "80000014",
              "shipmentInformation": {
                  "freightPayorAccountNumber": null,
                  "carrierReference1": "80000014",
                  "carrierReference2": "",
                  "deliveryMode": "",
                  "carrier": "",
                  "service": "",
                  "orderNo": "",
                  "shippingNotes": null,
                  "freightPayorType": "Sender"
              },
              "addresses": [
                  {
                      "addressType": "ShipTo",
                      "company": "Plant 1710 as Business Partner",
                      "contact": "Plant 1710 as Business Partner",
                      "streetLine1": "3475",
                      "streetLine2": "Deer Creek",
                      "streetLine3": null,
                      "city": "Palo Alto",
                      "state": "CA",
                      "country": "US",
                      "zipCode": "94304-1355",
                      "email": "info@17401710.com",
                      "phone": "999 777 3475",
                      "currency_Unit": null,
                      "dimension_Unit": null
                  }
              ],
              "items": [
                  {
                      "itemId": "EWMS4-02",
                      "itemDescription": "Small Part, Fast-Moving Item",
                      "totalQuantity": "5.000",
                      "shipeedQuantity": "5.000",
                      "unitPrice": null,
                      "countryOfOrigin": null,
                      "unitWeight": "5.000",
                      "uom": "PC",
                      "opT1": "000010",
                      "opT2": null,
                "handlingUnitID":"HU9001"
                  },
              {
                      "itemId": "EWMS5-17",
                      "itemDescription": "Small Part, Fast-Moving Item",
                      "totalQuantity": "8.000",
                      "shipeedQuantity": "8.000",
                      "unitPrice": null,
                      "countryOfOrigin": null,
                      "unitWeight": "45.000",
                      "uom": "PC",
                      "opT1": "000010",
                      "opT2": null,
                "handlingUnitID":"HU9001"
                  },
              {
                      "itemId": "EWMS5-13",
                      "itemDescription": "Mobile",
                      "totalQuantity": "8.000",
                      "shipeedQuantity": "8.000",
                      "unitPrice": null,
                      "countryOfOrigin": null,
                      "unitWeight": "45.000",
                      "uom": "PC",
                      "opT1": "000010",
                      "opT2": null,
                "handlingUnitID":"HU9002"
                  },
              {
                      "itemId": "EWMS5-13",
                      "itemDescription": "Mobile",
                      "totalQuantity": "8.000",
                      "shipeedQuantity": "8.000",
                      "unitPrice": null,
                      "countryOfOrigin": null,
                      "unitWeight": "45.000",
                      "uom": "PC",
                      "opT1": "000010",
                      "opT2": null,
                  }
              ],
            "handlingUnits": [
                  {
                      "handlingUnitID": "HU9001",
                      "weight": "15.3",
                      "dimensions": "10X12X13",
                      "trackingNumber": ""       
                  },
              {
                      "handlingUnitID": "HU9002",
                      "weight": "12",
                      "dimensions": "10X12X13",
                      "trackingNumber": ""       
                  }
              ],
              "internationalDetails": {
                  "incoterms": null,
                  "termsOfSale": null,
                  "dutiesPaymentType": null,
                  "dutiesAccountNumber": null,
                  "dutiesCountryCode": null,
                  "dutiesCountryZipCode": null
              }
          }
            if (data) {
              this.mapShipment(data)
            }
            else {
              this.warningPopup.showWarning('Request ID not found');
            }
          },
          (error) => {
            this.warningPopup.showWarning(error.error.Message);
          }
        );

      } else {
        this.filterShipment(searchTerm);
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
    const shipDate = new Date(shipment.details.HeaderInfo.ShipDate);
    const feederSystem = shipment.details.HeaderInfo.FeederSystem;
    // Log to ensure data is set
    const documentType = shipment.details.HeaderInfo.DocumentType;
    // const selectedFilter = this.filters.find(
    //   (filter) => filter.Name === documentType
    // );
    this.form.controls['selectedFilter'].setValue(documentType);
    this.HistoryService.setHistory(shipment);
    this.searchTerm = shipment.details.HeaderInfo.DocumentNumber;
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
    this.ngOnInit();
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

  getFormValues() {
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
    return constructPayload
  }
  initializeForm() {
    const currentDate = new Date();
    const nextWeekDate = new Date();
    nextWeekDate.setDate(currentDate.getDate() - 6);

    this.filterForm = this.fb.group({
      locationid: [''],  // Default to id '1' (Venkat Inc)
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

    // Map Items
    this.shipment.Items = data.items.filter(item=>!item?.handlingUnitID).map(item => ({
      LocationId: '',
      ItemNo: item.itemId,
      ProductNo: item.itemId,
      Description: item.itemDescription,
      Quantity: item.totalQuantity,
      UnitCost: item.unitPrice,
      UnitWeight: item.unitWeight,
      Dimension: '',
      HTSCode: '',
      epc: '',
      IsActive: true,
      id: ''
    }));
    this.shipment.ItemToBePack=[]
    data?.handlingUnits?.forEach((handlingUnit)=>{
      const handlingUnitItem=data?.items?.filter((item)=>
        handlingUnit?.handlingUnitID==item?.handlingUnitID
      ).map(item => ({
        LocationId: '',
        ItemNo: item.itemId,
        ProductNo: item.itemId,
        Description: item.itemDescription,
        Quantity: item.totalQuantity,
        UnitCost: item.unitPrice,
        UnitWeight: item.unitWeight,
        Dimension: item?.dimension || handlingUnit?.dimensions,
        HTSCode: '',
        epc: '',
        IsActive: true,
        id: '',
        handlingUnitID: handlingUnit?.handlingUnitID,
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
            HandlingUnitID: item.handlingUnitID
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

}
