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
import { v4 as uuidv4 } from 'uuid'; // If you want to use UUID
declare var Razorpay: any; // Declare Razorpay globally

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

  @ViewChild('dt1') dt: any;
  @ViewChild('dt2') addrdt: any;
  @ViewChild('fsdt') freightdt: any;
  @ViewChild('loc') loc: any;
  @ViewChild('requiredData') requiredData: any;
  @ViewChild('manifestdt') manifestdata: any;
  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(AddressBookPopupComponent) popup: AddressBookPopupComponent;
  @ViewChild('adddimension') dimensionOver: OverlayPanel;
  
  routingGuide={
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
  ShipFromAddressType='commercial'
  ShipToAddressType='commercial'
  addressTypes: Array<any> = [
    { label: 'Residential', value: 'residential' },
    { label: 'Commercial', value: 'commercial' },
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
  shipment: any = {}; //super master data
  Original_LocationMasterData: any;
  LocationMasterData: any;
  currentSelectedLocationid: any = {};
  dataSourceList: any[] = [];
  currentSelectedTableData = [];
  currentSelectedTable: any = '';

  currentSelectedBlock: any = [];
  currentSelected_Block_Field_Name: any;
  currentSelected_Block_Name: any;
  propertyFieldSelected: boolean = false;
  currentSelctedField: any = {};
  //filters
  history_filters: any = {};
  history_filter_xfields: any[] = [];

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

  parameterId = -1;
  saveButtontitle = 'Save';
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
  carrierServices : any = [];
  userContext: any;
  locationId: any;
  dimensionForm={"LocationId":"","Name":"","Length": null,"Width": null,"Height":null,"Volume":null,"dimensionvalue":"","IsActive":true,"id":null}
  dimensionNameFlag: boolean;
  selectedProductRow: any;
  closeShipScreen(): void {
    // this.location.back();
    this.router.navigate(['home/routingguide']);
  }
  activeTabIndex: number;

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
  }

  ngOnInit() {
    this.setScrollHeight();
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.rfIdShipFrom = true;
    this.rfIdShipTO = false;
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.activeTabIndex = 1;
    this.selectedFilter = this.filters[0];
    this.resetform();
    this.paymentTypes = [
      { label: 'Sender', value: 'Sender' },
      { label: 'Receipient', value: 'Receipient' },
      { label: 'Third Party', value: 'ThirdParty' },
      { label: 'Collect', value: 'Collect' },
    ];
    this.paymentTypes.sort((a, b) => a.label.localeCompare(b.label));

    this.openMasterProducts();
    this.ShipmentTypes = [
      { label: 'Business', value: 'Business' },
      { label: 'Personal', value: 'Personal' },
      { label: 'Inter Company', value: 'Inter Company' },
    ];
    this.xfservice.getLocationMasterData().subscribe((data) => {
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      this.carrierAccounts = this.Original_LocationMasterData?.carrieraccounts;
      this.carrierServices = this.Original_LocationMasterData?.carrierservices;
    });
    this.xfservice
      .getScreenTemplateByName('ShipMasterProductDialog')
      .subscribe((data) => {
        // Assuming the new field should be added to allColumns

        this.allColumns = data[0].details.filter(
          (col: any) => col.fieldName.toLowerCase() !== 'sno'
        );
      //   this.allColumns.push({
      //     "header": "epc",
      //     "fieldName": "epc",
      //     "fieldType": "Textbox",
      //     "editable": true,
      //     "visible": true,
      //     "datatype": "text"
      // });
// Find the index of the 'Description' column
const descriptionIndex = this.allColumns.findIndex(column => column.fieldName === 'Description');

// Insert the 'epc' column after the 'Description' column
if (descriptionIndex !== -1) {
    this.allColumns.splice(descriptionIndex + 1, 0, {
        "header": "EPC-RFID No",
        "fieldName": "epc",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "text"
    });
}
        for (let i = 0; i < this.allColumns.length; i++) {
          if (this.allColumns[i].fieldName == 'ProductNo') {
            this.allColumns[i].header = 'Product Code';
            
          } 
          if (this.allColumns[i].fieldName == 'Dimension') {
            this.allColumns[i].header = 'Dimensions';
            
          } 
          else if (this.allColumns[i].fieldName == 'epc') {
            this.allColumns[i].header = 'EPC-RFID No';
          }
          else if (this.allColumns[i].fieldName == 'Quantity') {
            this.allColumns[i].header = 'Qty';
          } 
         
        }
       
        console.log(this.allColumns)
        // Ensure mandatory columns are always selected
        this.selectedColumns = [...this.mandatoryColumns];
      });
    this.xfservice.getLocationMasterData().subscribe((data) => {
      data['paymentTypes'] = this.paymentTypes;

      this.LocationMasterData = data;
      this.costCenters = data.costcenter;
      this.initializeLocationMasterData(data);
      this.cdr.detectChanges();

      // alert(      this.shipment.HeaderInfo.ShipDate )
      const dtoken: any = JSON.stringify(
        JSON.parse(
          window.atob(window.sessionStorage.getItem('X-Token')!.split('.')[1])
        )
      );

      this.shipment.HeaderInfo['Location'] = JSON.parse(dtoken).LocationId;
      const currentDate = new Date();
      this.shipment.HeaderInfo.ShipDate = this.datePipe.transform(currentDate, 'MM/dd/yyyy') || '';
      this.updateShipFrom();

      var cchip = JSON.stringify(this.shipment);

      this.global_history_xcolumns = this.getKeys(this.shipment);
      console.log(this.global_history_xcolumns);

      this.clearShip = JSON.parse(cchip);
      this.currentSelctedField =
        this.LocationMasterData['FieldModel'][0].details;

      this.route.params.subscribe((params) => {
        this.parameterId = -2;
        this.parameterId = params['id'];

        if (this.parameterId == -2 || this.parameterId == undefined) {
          this.isDataLoaded = true;
        } else if (this.parameterId.toString().startsWith('View')) {
          this.parameterId = Number(this.parameterId.toString().split('-')[1]);
          this.isFooterButtonEnable = false;
          this.xfservice
            .getxFormRecordsByFromName('ShipRequest/' + this.parameterId)
            .subscribe((data) => {
              this.shipment = data[0].details;
              //this.shipment.HeaderInfo.ShipDate = '';
              this.products = [...this.shipment.Items, ...this.products];
              console.log('products', this.products);
              var cchip = JSON.stringify(this.shipment);
              this.clearShip = JSON.parse(cchip);

              this.processChange(
                'CarrierDetails',
                'Carrier',
                this.shipment.CarrierDetails['Carrier'],
                '',
                ''
              );
              this.isDataLoaded = true;
            });
        } else if (this.parameterId.toString().startsWith('COPY')) {
          this.saveButtontitle = 'Save & New';
          var prm = this.parameterId.toString().split('-');
          this.xfservice
            .getxFormRecordsByFromName('ShipRequest/' + prm[1])
            .subscribe((data) => {
              data[0].details.id = -1;
              this.shipment = data[0].details;
              //this.shipment.HeaderInfo.ShipDate = '';
              this.shipment.HeaderInfo.CreatedDate = new Date();
              this.shipment.Packages=[];
              this.products = [...this.shipment.Items, ...this.products];
              this.cdr.detectChanges();
              var cchip = JSON.stringify(this.shipment);
              this.clearShip = JSON.parse(cchip);
              this.processChange(
                'CarrierDetails',
                'Carrier',
                this.shipment.CarrierDetails['Carrier'],
                '',
                ''
              );
              this.isDataLoaded = true;
            });

          this.isDataLoaded = true;
        } else if (this.parameterId > -1) {
          this.saveButtontitle = 'Update';
          this.xfservice
            .getxFormRecordsByFromName('ShipRequest/' + this.parameterId)
            .subscribe((data) => {
              this.shipment = data[0].details;
              //this.shipment.HeaderInfo.ShipDate = '';
              this.products = [...this.shipment.Items, ...this.products];
              console.log('products', this.products);
              var cchip = JSON.stringify(this.shipment);
              this.clearShip = JSON.parse(cchip);

              this.processChange(
                'CarrierDetails',
                'Carrier',
                this.shipment.CarrierDetails['Carrier'],
                '',
                ''
              );
              this.isDataLoaded = true;
            });
        }

        //preparing history filter field data - start
        //--------------------------------------------
        this.history_filter_xfields =
          this.LocationMasterData.HistoryTable[0].details;

        this.history_filter_xfields.forEach((item) => {
          // console.log(JSON.stringify(item))
          item.fields.forEach((field: any) => {
            // this.xcolumns.push(item.fieldHeader +'.' +field.fieldName)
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
        //-------------------------------------------------
        //End history filed preparation

        this.xfservice.getxAllForms().subscribe((data) => {
          this.allForms = data;
        });
      });
    });
    
    // this.shipment.HeaderInfo.FeederSystem = this.ErpList[0].value;
    // this.shipment.HeaderInfo.DocumentType = this.OrderTypes[0].value;
    // this.shipment.HeaderInfo.ShipmentType = this.ShipmentTypes[0].value;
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

  async getShippingData() {
    try {
      this.shipNowService
        .getShippingData()
        .toPromise()
        .then((data) => {
          // this.connections = this.connections.concat(data.erp);
          this.orderTypeFilters = data.ordertypes;
          // this.carrierOptions = data.carriers;
          // this.statusOptions = data.shipmentstatuses;
        })
        .catch((error) => {
          console.error('Error fetching shipping data:', error);
        });
    } catch (error) {
      console.error('Unexpected error:', error);
    }
  }
  initializeLocationMasterData(data) {
    this.countries = this.LocationMasterData.countrylist.map((item: any) => ({
      label: item.name,
      value: item.code,
      currency: item.currency,
    }));
    const defaultCountry = {
      label: 'Select',
      value: 'Select',
      currency: 'Select',
    };
    // Add the default defaultCountry to the beginning of the list
    this.countries.unshift(defaultCountry);
    this.countries.sort((a, b) => a.label.localeCompare(b.label));
    this.carriers = this.LocationMasterData.carriers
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
    // Add the default carrier to the beginning of the list
    this.carriers.sort((a, b) => a.label.localeCompare(b.label));
    this.carriers.unshift(defaultCarrier);

    this.carrierservices = this.LocationMasterData.carrierservices.map(
      (item: any) => ({
        label: item.ServiceName,
        value: item.ServiceCode,
        CarrierName: item.CarrierName,
        LocationId: item.LocationId,
      })
    );
    const defaultcarrierservices = {
      label: 'Select',
      value: '',
      currency: '',
      CarrierName: '',
      LocationId: '',
    };
    // Add the default defaultCountry to the beginning of the list
    this.carrierservices.unshift(defaultcarrierservices);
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
      .map((item: any) => ({
        label: item.Name,
        value: item.Name,
      }));
    this.cdr.detectChanges();
    // console.log("Received Local Master Data & Location id is : " + this.currentSelectedLocationid)
    this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));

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
      this.Original_LocationMasterData.LocationTemplate[0].details.fields;
    this.xcolumns = [];
    this.xfields.forEach((item) => {
      this.xcolumns.push(item.fieldName);
    });

    //for historytemplates
    this.history_xfields = this.LocationMasterData['HistoryTable'][0].details;
    this.history_xfields.forEach((xitem) => {
      xitem.fields.forEach((field: any) => {
        this.history_xcolumns.push(xitem.fieldHeader + '.' + field.fieldName);
      });
    });
    //screen templates
    this.ShipScreen = this.LocationMasterData['ShipScreenTemplate'][0].details;
    this.package['ItemsInfo'] = [];
    this.package['SpecialServices'] = {};

    this.package['Weightunits'] = this.currentSelectedLocationid['weightunit'];
    this.package['DimensionUnits'] =
      this.currentSelectedLocationid['dimensionunit'];

    this.shipment = this.LocationMasterData['ShipModel'][0].details;

    // this.shipment.HeaderInfo.ShipDate = new Date();
    this.shipment.HeaderInfo.ShipmentType = 'Business';
    this.shipment.HeaderInfo.FeederSystem = 'Ship Request';
    this.shipment.HeaderInfo.DocumentType = 'Delivery Order';
    this.shipment.CarrierDetails.PaymentType = 'Sender';
    this.shipment.ShipFrom.COUNTRY = 'US';
    this.shipment.ShipTo.COUNTRY = 'US';
    //this.shipment.HeaderInfo.ShipDate = '';
    this.shipment.HeaderInfo.CreatedDate = new Date();

    this.cdr.detectChanges();
  }
  clear() {
    this.shipment = this.clearShip;
    //this.shipment.HeaderInfo.ShipDate = '';
    const currentDate = new Date();
    this.shipment.HeaderInfo.ShipDate = this.datePipe.transform(currentDate, 'MM/dd/yyyy') || '';
    this.shipment.HeaderInfo.CreatedDate = new Date();

    this.isdis = false;
  }
  
  updateShipFrom() {
    let rowdata = this.Original_LocationMasterData.location.filter(
      (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
    );
    //console.log('ROW DATA IS: ' + JSON.stringify(rowdata));
    this.currentSelectedLocationid = rowdata[0];
    //console.log('Selected Location Is : ' + JSON.stringify(this.currentSelectedLocationid) + ' ---------> ' + this.currentSelectedLocationid.weightunit)
    this.package['Weightunits'] = this.currentSelectedLocationid['weightunit'];
    this.package['DimensionUnits'] =
      this.currentSelectedLocationid['dimensionunit'];
    this.shipment.ShipFrom.COMPANY = rowdata[0].LocationName;
    this.shipment.ShipFrom.CONTACT = rowdata[0].Contact;
    this.shipment.ShipFrom.ADDRESS_LINE1 = rowdata[0].AddressLine1;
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

    this.LocationMasterData.carriers =
      this.Original_LocationMasterData.carriers.filter(
        (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
      );
    this.LocationMasterData.carrieraccounts =
      this.Original_LocationMasterData.carrieraccounts.filter(
        (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
      );
    this.LocationMasterData.carrierservices =
      this.Original_LocationMasterData.carrierservices.filter(
        (item: any) => item.LocationId == this.shipment.HeaderInfo.Location
      );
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
    console.log(event.value);
    //to get all countries
    this.xfservice
      .getMasterCountries("country_code='" + event.value + "'")
      .subscribe((data) => {
        this.Master_states = data;
        console.log(this.Master_countries);
      });
  }
  //COUNTRY CHANGE END

  specialServiceData: any = {};

  processChange(
    blockname: any,
    sourcefield: any,
    value: any,
    effectedfields: string,
    mappingfield: string
  ) {
    // code to get event releated to source field

    //alert(sourcefield);
    var Before_userExist_code = 'return true';
    var After_userExist_code = 'return true';
    var cfield = this.ShipScreen[blockname].fields.filter(
      (item: any) => item.fieldName == sourcefield
    )[0];

    if (cfield) {
      if (cfield['Before_event']) {
        Before_userExist_code = atob(cfield['Before_event']);
      }

      // Field based logic -> carrier field
      //-------------------------------------------------
      if (sourcefield == 'Carrier') {
        //console.log( 'Current selectttd Location is : ' +  JSON.stringify(this.currentSelectedLocationid ))
        this.shipment.CarrierDetails.PaymentType = 'Sender';
        this.LocationMasterData.carrieraccounts = [];
        if (this.shipment.CarrierDetails.Carrier) {
          this.LocationMasterData.carrieraccounts =
            this.Original_LocationMasterData.carrieraccounts.filter(
              (ca: any) =>
                ca.CarrierName == value &&
                ca.LocationId == this.currentSelectedLocationid['LocationId']
            );
          if (this.LocationMasterData.carrieraccounts.length > 0) {
            this.shipment.CarrierDetails.ShippingAccount =
              this.LocationMasterData.carrieraccounts[0].Account;
            this.shipment.CarrierDetails.UserId =
              this.LocationMasterData.carrieraccounts[0].UserId;
            this.shipment.CarrierDetails.Password =
              this.LocationMasterData.carrieraccounts[0].Password;
            this.shipment.CarrierDetails['AccessKey'] =
              this.LocationMasterData.carrieraccounts[0].AccessKey;
          }
        } else {
          this.LocationMasterData.carrieraccounts =
            this.Original_LocationMasterData.carrieraccounts.filter(
              (ca: any) =>
                ca.LocationId == this.currentSelectedLocationid['LocationId'] &&
                ca.IsActive == true
            );
        }

        this.ServiceList = this.carrierservices.filter(
          (s: any) =>
            s.CarrierName == value &&
            s.LocationId == this.currentSelectedLocationid['LocationId']
        );

        const defaultcarrierservices = {
          label: 'Select',
          value: '',
          currency: '',
          CarrierName: '',
          LocationId: '',
        };
        // Add the default defaultCountry to the beginning of the list
        this.ServiceList.unshift(defaultcarrierservices);
        this.ServiceList.sort((a, b) => a.label.localeCompare(b.label));
      }

      //-------------------------------------------------------------

      if (cfield['After_event']) {
        After_userExist_code = atob(cfield['After_event']);
      }

      // need to move on inital call @ location master data
      //-------------------------------------------------------------------
      //if (sourcefield == 'Carrier') {
      //  this.xfservice.getSpecialServicesByCarrier(value).subscribe((data: any) => {
      //    this.specialServiceData = data;
      //    this.isSSLoded = true;
      //    // console.log(this.specialServiceData)
      //  })
      //}
      //-------------------------------------------------------------------
    }

    //Get Special Servises for selected carrier

    //Default code condition to run standard functionality
    //var func = new Function("return " + "function ('template','org_masterdata','masterdata') { " + userExist_code + " }")();
    var func = new Function(
      'return ' +
        'function (messageProcess,template,value,model) { ' +
        Before_userExist_code +
        ' }'
    )();
    if (func(this.messageService, this.ShipScreen, value, this.shipment)) {
      // alert('After call: ' + JSON.stringify(this.ShipScreen['CarrierDetails'].fields))

      if (effectedfields) {
        var ef_fields = [];
        if (effectedfields.indexOf(',') > 0) {
          ef_fields = effectedfields.split(',');
        } else {
          ef_fields.push(effectedfields);
        }

        ef_fields.forEach((item) => {
          this.LocationMasterData[item] = this.Original_LocationMasterData[
            item
          ].filter((mf: any) => mf[mappingfield] === value);
        });
      }
    }

    //after User Exist
    if (After_userExist_code) {
      var after_func = new Function(
        'return ' +
          'function (messageProcess,template,value,model,orgMasterData,currentMasterData) { ' +
          After_userExist_code +
          ' }'
      )();
      after_func(
        this.messageService,
        this.ShipScreen,
        value,
        this.shipment,
        this.Original_LocationMasterData,
        this.LocationMasterData
      );
    }
  }

  //clear() {
  //  this.shipment = this.clearShip;
  //  this.shipment.HeaderInfo.ShipDate = new Date();
  //  this.isdis = false;
  //}
  //Save Ship Request Start
  validateFormshippingLabel() {
    if (!this.shipment.HeaderInfo.DocumentType) {
      this.showError('Order Type is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.COMPANY) {
      this.showError('Ship From Company Name is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.CONTACT) {
      this.showError('Ship From Contact Name is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.ADDRESS_LINE1) {
      this.showError('Ship From Address Line 1 is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.ADDRESS_LINE2) {
      this.showError('Ship From Address Line 2 is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.CITY) {
      this.showError('Ship From City is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.STATE) {
      this.showError('Ship From State is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.ZIPCODE) {
      this.showError('Ship From Zip Code is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.COUNTRY) {
      this.showError('Ship From Country is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.PHONE) {
      this.showError('Ship From Phone is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.EMAIL) {
      this.showError('Ship From Email is required.');
      return false;
    }
    if (!this.shipment.ShipTo.COMPANY) {
      this.showError('Ship To Company Name is required.');
      return false;
    }
    if (!this.shipment.ShipTo.CONTACT) {
      this.showError('Ship To Contact Name is required.');
      return false;
    }
    if (!this.shipment.ShipTo.ADDRESS_LINE1) {
      this.showError('Ship To Address Line 1 is required.');
      return false;
    }
    if (!this.shipment.ShipTo.ADDRESS_LINE2) {
      this.showError('Ship To Address Line 2 is required.');
      return false;
    }
    if (!this.shipment.ShipTo.CITY) {
      this.showError('Ship To City is required.');
      return false;
    }
    if (!this.shipment.ShipTo.STATE) {
      this.showError('Ship To State is required.');
      return false;
    }
    if (!this.shipment.ShipTo.ZIPCODE) {
      this.showError('Ship To Zip Code is required.');
      return false;
    }
    if (!this.shipment.ShipTo.COUNTRY) {
      this.showError('Ship To Country is required.');
      return false;
    }
    if (!this.shipment.ShipTo.PHONE) {
      this.showError('Ship To Phone is required.');
      return false;
    }
    if (!this.shipment.ShipTo.EMAIL) {
      this.showError('Ship To Email is required.');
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

  validateForm() {
    if (!this.shipment.HeaderInfo.DocumentType) {
      this.showError('Order Type is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.COMPANY) {
      this.showError('Ship From Company Name is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.CONTACT) {
      this.showError('Ship From Contact Name is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.ADDRESS_LINE1) {
      this.showError('Ship From Address Line 1 is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.ADDRESS_LINE2) {
      this.showError('Ship From Address Line 2 is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.CITY) {
      this.showError('Ship From City is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.STATE) {
      this.showError('Ship From State is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.ZIPCODE) {
      this.showError('Ship From Zip Code is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.COUNTRY) {
      this.showError('Ship From Country is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.PHONE) {
      this.showError('Ship From Phone is required.');
      return false;
    }
    if (!this.shipment.ShipFrom.EMAIL) {
      this.showError('Ship From Email is required.');
      return false;
    }
    if (!this.shipment.ShipTo.COMPANY) {
      this.showError('Ship To Company Name is required.');
      return false;
    }
    if (!this.shipment.ShipTo.CONTACT) {
      this.showError('Ship To Contact Name is required.');
      return false;
    }
    if (!this.shipment.ShipTo.ADDRESS_LINE1) {
      this.showError('Ship To Address Line 1 is required.');
      return false;
    }
    if (!this.shipment.ShipTo.ADDRESS_LINE2) {
      this.showError('Ship To Address Line 2 is required.');
      return false;
    }
    if (!this.shipment.ShipTo.CITY) {
      this.showError('Ship To City is required.');
      return false;
    }
    if (!this.shipment.ShipTo.STATE) {
      this.showError('Ship To State is required.');
      return false;
    }
    if (!this.shipment.ShipTo.ZIPCODE) {
      this.showError('Ship To Zip Code is required.');
      return false;
    }
    if (!this.shipment.ShipTo.COUNTRY) {
      this.showError('Ship To Country is required.');
      return false;
    }
    if (!this.shipment.ShipTo.PHONE) {
      this.showError('Ship To Phone is required.');
      return false;
    }
    if (!this.shipment.ShipTo.EMAIL) {
      this.showError('Ship To Email is required.');
      return false;
    }
    if (!this.shipment.CarrierDetails.Carrier) {
      this.showError('Ship Method is required.');
      return false;
    }
    if (!this.shipment.CarrierDetails.ServiceName) {
      this.showError('Service Type is required.');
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
      const isRowComplete =
        product.ProductNo && product.Quantity && product.UnitWeight;

      // If all fields are filled in this row, mark as having at least one complete row
      if (isRowComplete) {
        hasAtLeastOneCompleteRow = true;
      }

      // Check if the row has partial data (some fields are filled, but not all)
      const hasPartialData =
        product.ProductNo || product.Quantity || product.UnitWeight;

      // If there is partial data but the row isn't fully complete, return an error
      if (hasPartialData && !isRowComplete) {
        if (!product.ProductNo) {
          this.showError(`ProductNo is required at row ${index + 1}.`);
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
      this.showError(
        'At least one row must have all required fields (ProductNo, Quantity, Unit Weight).'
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
  displaybuyPopup :boolean = false;
  mailService = "USPS Media Mail";
  estimatedArrival = "Tuesday, September 24th, 2024";
  shippingRate = "$4.63";
  showDialog() {
    this.displaybuyPopup = true;
  }
  @ViewChild('sidebarContent', { static: false }) sidebarContent!: ElementRef;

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
            console.error('Failed to open print window');
        }
    } else {
        console.error('Sidebar content is not available');
    }
}

  // simulateSave()
  // {
  //   this.shipment ={
  //     "HeaderInfo": {
  //         "FeederSystem": "Ship Request",
  //         "DocumentNumber": "",
  //         "DocumentType": "Delivery Order",
  //         "ShipDate": "09/23/2024",
  //         "ShipmentType": "Business",
  //         "CreatedDate": "2024-09-23T13:31:11.657Z",
  //         "Location": "1001",
  //         "Status": "Open",
  //         "CreatedUser": "info@eshipjet.ai"
  //     },
  //     "Shipper": {
  //         "COMPANY": "Eshipjet Software Inc.",
  //         "CONTACT": "Steve Marsh",
  //         "ADDRESS_LINE1": "5717 Legacy",
  //         "ADDRESS_LINE2": "Suite 250",
  //         "ADDRESS_LINE3": "",
  //         "CITY": "Plano",
  //         "STATE": "TX",
  //         "ZIPCODE": "75024",
  //         "COUNTRY": "US",
  //         "PHONE": "(888) 464 2360",
  //         "EMAIL": "info@eshipjet.ai"
  //     },
  //     "ShipTo": {
  //         "COMPANY": "ATT",
  //         "CONTACT": "John Williams",
  //         "ADDRESS_LINE1": "2600 N Cernter Express pkwy",
  //         "ADDRESS_LINE2": "Suit 300",
  //         "CITY": "Richardson",
  //         "STATE": "TX",
  //         "ZIPCODE": "75090",
  //         "COUNTRY": "US",
  //         "PHONE": "8888888888",
  //         "EMAIL": "att@gmail.com",
  //         "IsActive": true,
  //         "id": 2
  //     },
  //     "ShipFrom": {
  //         "COMPANY": "Eshipjet Software Inc.",
  //         "CONTACT": "Steve Marsh",
  //         "ADDRESS_LINE1": "5717 Legacy",
  //         "ADDRESS_LINE2": "Suite 250",
  //         "ADDRESS_LINE3": "",
  //         "CITY": "Plano",
  //         "STATE": "TX",
  //         "ZIPCODE": "75024",
  //         "COUNTRY": "US",
  //         "PHONE": "(888) 464 2360",
  //         "EMAIL": "info@eshipjet.ai"
  //     },
  //     "SoldTo": {
  //         "COMPANY": "",
  //         "CONTACT": "",
  //         "ADDRESS_LINE1": "",
  //         "ADDRESS_LINE2": "",
  //         "ADDRESS_LINE3": "",
  //         "CITY": "",
  //         "STATE": "",
  //         "ZIPCODE": "",
  //         "COUNTRY": "",
  //         "PHONE": "",
  //         "EMAIL": ""
  //     },
  //     "CarrierDetails": {
  //         "Carrier": "FedEx",
  //         "ServiceName": "FEDEX_INTERNATIONAL_PRIORITY_EXPRESS",
  //         "PaymentType": "Sender",
  //         "ShippingAccount": "740561073",
  //         "BillingAccount": "",
  //         "BillingCountry": "",
  //         "BillingZipCode": "",
  //         "Reference1": "",
  //         "Reference2": "",
  //         "Reference3": "",
  //         "Reference4": "",
  //         "Note": "",
  //         "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
  //         "Password": "7f271bf486084e8f8073945bb7e6a020",
  //         "AccessKey": null,
  //         "CostCenter": "Packing"
  //     },
  //     "Items": [
  //         {
  //             "ProductNo": "PRD0002",
  //             "Description": "IT0002 DESCRIPTION",
  //             "epc": "E2004703EA906823802A0110",
  //             "Quantity": "4",
  //             "UnitWeight": "1.02",
  //             "Dimension": "10X5X5"
  //         }
  //     ],
  //     "Packages": [],
  //     "ShipmentLevelServices": {},
  //     "InternationalDetails": {}
  // }
  // this.displaybuyPopup = true;
  // }
  shippingRates()
  {
    if (this.validateFormshippingLabel()) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      console.log(this.shipment);
      this.packAllItems(this.shipment);
    }
  }
  idforHU :any;
  packAllItems(shipmentData): void {
      const validProducts = this.products
      .filter(product => 
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity >= 0
      )
      .map(product => {
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: product.balanceQuantity,
        };
      });
      // Convert weight to the common unit and calculate the total weight
      const totalWeight = this.products
      .filter(product => parseInt(product.Quantity) > 0) // Filter for items with a quantity greater than 0
      .reduce((sum, product) => {
        const unitWeight = parseFloat(product.UnitWeight || 0);
        
        // Log the details for debugging
        console.log(`Product: ${product.ProductNo}, UnitWeight: ${unitWeight}`);
        
        return sum + unitWeight; // Add only the unit weight to the sum
      }, 0);
    
     console.log(`Total Weight: ${totalWeight}`); // This will output the correct total weight
      // Prepare the payload
      const payload = {
        ItemsInfo: this.products.map(product => ({
          ...product,
          partialQuantity: product.balanceQuantity,
        })),
        SpecialServices: {},
        Weightunits: totalWeight, // Set the total weight, rounded to 2 decimal places // Use dimension units from the first product
        id: this.idforHU,
        IsInternal: true,
      };
      console.log(payload);
    this.shipNowService.packAllItems(payload).subscribe((response) => {
      console.log(response);
      let res = response;
      if (res && res.ItemsInfo) {
        // Mapping ItemsInfo from response to package structure
        const newPackages = res.ItemsInfo.map(item => ({
          ItemsInfo: [{
            ItemNo: '',  // Update with your logic
            ProductNo: item.product,
            Description: item.Description || '',  // Map Description if available
            IsDG: false,
            UnitCost: '',  // Map UnitCost if needed
            UnitWeight: item.UnitWeight,
            Dimension: item.Dimension || '10X10X10',  // Map Dimension if available
            HTSCode: '',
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
            id: 1,
            Sno: 1,
            Quantity: item.totalQuantity,
            Partial: item.partialQuantity,
            Balance: item.balanceQuantity
          }],
          SpecialServices: {},
          Weightunits: item.UnitWeight || '',
          DimensionUnits: res.DimensionUnits,
          Sno: 1,
          HU: res.HU,  // Example HU, map as needed
          Weight: totalWeight.toString(),
          Dimension: item.Dimension || '',  // Add dimension from response if available
          PackageSpecialServiceTyeps: []
        }));
    
        // Copying current shipment data
        console.log(shipmentData);
        // Append the new packages to the existing Packages
        shipmentData.Packages = [...shipmentData.Packages, ...newPackages];
    
        // Ensure Items (products) stay the same unless specifically updated
        delete shipmentData.Items;

        // Assign the updated shipmentData back to this.shipment
        this.shipment = shipmentData;
    
        console.log('Updated Shipment Data:', this.shipment);
        this.makeFreightShopAPICall();
           // Call BookShipment as before
       //  this.makeAPIcallFeight(this.shipment)
  
       console.log(this.shipment);
      }
      return;
      // Show success toast
    //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
    }, (error) => {
      // Show error toast
    });
    

  }
  Save(type:any): void {
    // const isValid = this.validateProducts();
    if (this.validateForm()) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      this.shipment.HeaderInfo.Status = 'Open';
      this.shipment.HeaderInfo.CreatedUser = this.userContext.body.user_id;
      if(type === 'save')
      {
        this.xfservice.saveShipRequest(this.shipment).subscribe((data) => {
          // this.messageService.add({
          //   key: 'tc',
          //   severity: 'success',
          //   summary: 'Ship Request',
          //   detail: 'ShipRequest Successfully saved',
          // });
          if (JSON.parse(data).id) {
            this.closeShipScreen();
          }
          this.warningPopup.showWarning('failed to save');
        });
        this.products = [{}];
        this.ngOnInit();
        this.activeTabIndex = 1;
      }
      else{
        console.log(this.shipment);
        this.displaybuyPopup = true;
      }

    }
  }
  confirmDelete(rowIndex: number) {
    this.confirmationService.confirm({
      icon: 'pi pi-info-circle',
      message: `
      <div>
        <p>Do you want to delete this record?</p>
        <hr />
      </div>`,
      header: 'Confirmation',
      acceptButtonStyleClass: 'p-button-danger p-button-text',
      rejectButtonStyleClass: 'p-button-text p-button-text',
      acceptIcon: 'none',
      rejectIcon: 'none',

      accept: () => {
        this.deleteProduct(rowIndex);
        // this.messageService.add({
        //   severity: 'info',
        //   summary: 'Confirmed',
        //   detail: 'Record deleted',
        // });
      },
    });
  }
  deleteProduct(rowIndex: number) {
    this.products.splice(rowIndex, 1);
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
    console.log('handleLocationChange', event);
  }

  handleDeliveryChange(event: any) {
    console.log('handleDeliveryChange', event);
  }
  displayColumnConfig: boolean = false;
  displayProductDialog: boolean = false;
  selectedProduct: any = null;
  selectedRowIndex: number = -1;
  // Data for the table
  products: any[] = [{}];
  allProducts: any[] = [];
  // All available columns
  allColumns: any[] = [];
  dimensionOptions: DropdownOption[] = [];
  mandatoryColumns = [
    'productno',
    'epc',
    'description',
    'quantity',
    'unitweight',
    'dimension',
    'insurance',
  ];
  // Columns selected by the user
  selectedColumns: string[] = [];
  numberOfFixedColumns = 4;
  defaultSelectedColumns: any[] = [];
  isColumnVisible(field: string): boolean {
    let fieldLowerCase = field.toLowerCase();
    return this.selectedColumns.includes(fieldLowerCase);
  }
  isColAvailable(val: any): boolean {
    const isAvailable = !this.selectedColumns.includes(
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
  }

  selectProduct(product: any): void {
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
        ProductNo: product.ProductNo,
        Description: product.Description,
        epc: product.epc,
        Quantity:
          product.Quantity || this.products[this.selectedRowIndex].Quantity, // Preserve if needed
        UnitWeight:
          product.UnitWeight || this.products[this.selectedRowIndex].UnitWeight, // Preserve if needed
        Dimension:
          product.Dimension || this.products[this.selectedRowIndex].Dimension, // Preserve if needed
      };
    } else {
      // If no empty row is found, add a new row
      const newRow = {
        ProductNo: product.ProductNo,
        Description: product.Description,
        epc: product.epc,
        Quantity: product.Quantity,
        UnitWeight: product.UnitWeight,
        Dimension: product.Dimension,
        Insurance: product.Insurance,
      };

      // Push the new row to the products array
      this.products.push(newRow);

      // Set the selectedRowIndex to the index of the newly added row
      this.selectedRowIndex = this.products.length - 1;

      // Optionally log the new row for debugging
      console.log('New row added:', newRow);
    }

    // Close the dialog after selection
    this.displayProductDialog = false;
  }
  openMasterProducts(): void {
    this.xfservice.getMasterDataByName('products').subscribe((data) => {
      // console.log("Products are 1:" + JSON.stringify(data))
      this.allProducts = data;
      var i = 1;
      this.allProducts.forEach((p: any) => {
        p['Sno'] = i++;
      });
    });
  }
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
  selectAll: boolean = false;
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
  selectHistory(shipment: any) {
    shipment.details.HeaderInfo.ShipDate = new Date(
      shipment.details.HeaderInfo.ShipDate
    );
    this.shipment = shipment.details;
    this.overlayPanel.hide();
  }

  getHeaderStyle(columnName: string): any {
    if (
      columnName == 'ProductNo' ||
      columnName == 'epc' ||
      columnName == 'UnitWeight' ||
      columnName == 'Quantity'
    ) {
      return { width: '150px' };
    } else if (columnName == 'Dimension') {
      return { width: '300px' };
    } else {
      return { width: 'auto' };
    }
  }

  getCellStyle(columnName: string): any {
    switch (columnName) {
      case 'Quantity':
      case 'UnitWeight':
        return { textAlign: 'right' }; // Align text to the right
      default:
        return { textAlign: 'left' }; // Default alignment
    }
  }
  // new save
  //Action from Table
  saveNew() {
    if (this.validateForm()) {
      this.shipment.Items = this.products.filter(
        (product) => product.ProductNo
      );
      this.shipment.HeaderInfo.Status = 'Open';
      this.shipment.HeaderInfo.CreatedUser = this.userContext.body.user_id;
      this.xfservice.saveShipRequest(this.shipment).subscribe((data) => {
        // this.messageService.add({
        //   key: 'tc',
        //   severity: 'success',
        //   summary: 'Ship Request',
        //   detail: 'ShipRequest Successfully saved',
        // });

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
    this.Save('save');
    this.closeShipScreen();
    // this.router.navigate(['/home/shiprequestmodal', 'COPY-' + shipRequest.id]);
  }

  ship(shipRequest) {
    // this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
    // this.rowDataService.setShipFromData(shipRequest);
    // this.router.navigate(['/home/shipnow'], {
    //   state: { data: JSON.stringify(shipRequest) },
    // });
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

  showPopup(type) {
    this.showOverlayPopup = true;
    this.popup.display = true;
    this.formType = type;
  }
  handlePopupClose() {
    this.showOverlayPopup = false;
  }

  handleAddressSelect(address: any) {
    if (this.formType == 'ShipTo') {
      this.shipment = {
        ...this.shipment,
        ShipTo: address,
      };
    } else if (this.formType == 'ShipFrom') {
      this.shipment = {
        ...this.shipment,
        ShipFrom: address,
      };
    }
    // this.showOverlay = false;
  } 
  scrollHeight ='180px'
  setScrollHeight() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (width >= 1200 && height <= 800) {
      this.scrollHeight = '100px';
    } else {
      this.scrollHeight = '180px';
    }

  }
  saveDimension(){
    this.dimensionNameFlag=false
    this.dimensionOptions.forEach((item)=>{
      if(item.label===this.dimensionForm.Name){
        this.dimensionForm.Name=null
        this.dimensionNameFlag=true
      }
    })
    if(!this.dimensionNameFlag){
      this.dimensionForm.LocationId=this.locationId
    const dimesionValue=this.dimensionForm.Length+'x'+this.dimensionForm.Width+'x'+this.dimensionForm.Height
    this.dimensionForm.dimensionvalue=dimesionValue
    this.xfservice.saveRecordData('dimensions',this.dimensionForm).subscribe(
      (response) => {
      this.refreshDimensionOptions();
      this.dimensionOver.hide();
      this.products[this.selectedProductRow]['Dimension']=this.dimensionForm.Name;

      })

    }
      }
  
  cancelDimension(){
    this.dimensionOver.hide()
  }
  validateInput(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.charCode);
    if (!/^[0-9]*$/.test(inputChar)) {
      event.preventDefault();
    }
  }

  onInputChange(field) {
    const value = this.dimensionForm[field];
    if (value < 0 || value > 999 ) {
      this.dimensionForm[field]=null
    }
    this.isdimensionFormValid();
   
  }
  restDimensionForm(){
    this.dimensionForm={"LocationId":"","Name":"","Length": null,"Width": null,"Height":null,"Volume":null,"dimensionvalue":"","IsActive":true,"id":null}

  }
  refreshDimensionOptions(){
    this.xfservice.getLocationMasterData().subscribe((data) => {
      this.dimensionOptions = data.dimensions
      .filter(
        (item: any) => data.xLocationId === item.LocationId
      )
      .map((item: any) => ({
        label: item.Name,
        value: item.Name,
      }));
  })
}
isdimensionFormValid(): boolean {
  return this.dimensionForm.Name && 
         this.dimensionForm.Length !== null && 
         this.dimensionForm.Width !== null && 
         this.dimensionForm.Height !== null;
}
addDimensionOpen(event: Event,i){
  if (this.dimensionOver) {
    this.dimensionOver.show(event);
    this.selectedProductRow=i
}
}
carrierAccounts: any[] = [];

makeFreightShopAPICall() {

  //const allData = this.dataService.getAllData();
  // Extract data from the service
  console.log("in Freight API", this.shipment);

  const todayDate = new Date().toISOString();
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
  this.carrierAccounts.forEach((xitem) => {
    if (xitem.CarrierName == 'FedEx Freight') {
      fedExAcc = xitem.Account;
    }
    if (xitem.CarrierName == 'FedEx') {
      fedExCarrierData = { ...xitem };
    }
  });
  this.carrierAccounts.forEach((xitem) => {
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
      FeederSystem: this.shipment.CarrierDetails?.FeederSystem ?? '',
      DocumentNumber: this.shipment.CarrierDetails?.DocumentNumber ?? '',
      DocumentType: this.shipment.CarrierDetails?.DocumentType ?? '',
      ShipDate: todayDate,
      CreatedDate: todayDate,
      ShipmentType: this.shipment.CarrierDetails?.ShipmentType ?? '',
      Location: this.shipment.CarrierDetails?.Location ?? '',
      ERP: this.shipment.CarrierDetails?.ERP ?? '',
      TotalWeight: this.shipment.CarrierDetails?.TotalWeight ?? '',
    },
    Shipper: {
      COMPANY: this.shipment?.ShipFrom?.COMPANY ?? null,
      CONTACT: this.shipment?.ShipFrom?.CONTACT ?? null,
      ADDRESS_LINE1: this.shipment?.ShipFrom?.ADDRESS_LINE1 ?? null,
      ADDRESS_LINE2: this.shipment?.ShipFrom?.ADDRESS_LINE2 ?? null,
      ADDRESS_LINE3: this.shipment?.ShipFrom?.ADDRESS_LINE3 ?? null,
      CITY: this.shipment?.ShipFrom?.CITY ?? null,
      STATE: this.shipment?.ShipFrom?.STATE ?? null,
      ZIPCODE: this.shipment?.ShipFrom?.ZIPCODE ?? null,
      COUNTRY: this.shipment?.ShipFrom?.COUNTRY ?? null,
      PHONE: this.shipment?.ShipFrom?.PHONE ?? null,
      EMAIL: this.shipment?.ShipFrom?.EMAIL ?? null,
    },
    ShipTo: {
      COMPANY: this.shipment?.ShipTo?.COMPANY ?? null,
      CONTACT: this.shipment?.ShipTo?.CONTACT ?? null,
      ADDRESS_LINE1: this.shipment?.ShipTo?.ADDRESS_LINE1 ?? null,
      ADDRESS_LINE2: this.shipment?.ShipTo?.ADDRESS_LINE2 ?? 'test',
      ADDRESS_LINE3: this.shipment?.ShipTo?.ADDRESS_LINE3 ?? null,
      CITY: this.shipment?.ShipTo?.CITY ?? null,
      STATE: this.shipment?.ShipTo?.STATE ?? null,
      ZIPCODE: this.shipment?.ShipTo?.ZIPCODE ?? null,
      COUNTRY: this.shipment?.ShipTo?.COUNTRY ?? null,
      PHONE: this.shipment?.ShipTo?.PHONE ?? null,
      EMAIL: this.shipment?.ShipTo?.EMAIL ?? null,
      TAXID: this.shipment?.ShipTo?.TAXID ?? null,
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
    Packages:
    this.shipment.Packages?.map((pkg) => ({
        ItemsInfo:
          pkg?.ItemsInfo?.map((item) => ({
            ItemNo: item?.ItemNo || item?.product || '',
            ProductNo: item?.product ?? '',
            Description: item?.description ?? '',
            IsDG: item?.isDG ?? null,
            UnitCost: item?.unitCost ?? '',
            UnitWeight: item?.unitWeight || pkg?.Weight || '',
            Dimension: pkg?.dimension ?? '',
            HTSCode: item?.HTSCode ?? '',
            ECCN: item?.ECCN ?? '',
            UN: item?.UN ?? '',
            Class: item?.class || 50,
            NMFC: item?.NMFC ?? '',
            Category: item?.Category ?? '',
            IsSerial: item?.IsSerial ?? null,
            IsBatch: item?.IsBatch ?? null,
            IsStackable: item?.IsStackable ?? null,
            IsActive: item?.IsActive ?? true,
            LocationId: item?.LocationId ?? '',
            id: item?.id ?? 1,
            Sno: item?.Sno ?? 1,
            Quantity: item?.totalQuantity ?? '',
            Partial: item?.partialQuantity ?? '',
            Balance: item?.balanceQuantity ?? '',
          })) ?? [],
        SpecialServices: pkg?.SpecialServices ?? {},
        Weightunits: pkg?.Weightunits || 'LBS' || '',
        DimensionUnits: pkg?.DimensionUnits || 'IN' || '',
        Sno: pkg?.Sno ?? 1,
        HU: pkg?.HU ?? null,
        Weight: pkg?.Weight ?? '',
        Dimension: pkg?.dimension ?? '',
        PackageSpecialServiceTyeps: pkg?.PackageSpecialServiceTyeps ?? [],
      })) ?? [],
    ShipmentLevelServices:  this.shipment.Packages?.ShipmentLevelServices ?? {},
    id:  this.shipment.Packages?.id ?? 86,
    items: [],
    ShipmentSpecialServiceTyeps:
    this.shipment.Packages?.ShipmentSpecialServiceTyeps ?? [],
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
          IsActive: true,
          LocationId: this.locationId,
          id: 1,
          Sno: 1,
          Quantity: null,
          Partial: 1,
          Balance: null,
          UOM: null,
        },
      ],
      termsofShipment: '',
      reasonforExport: '',
      customDecVal: '',
      documentsContentType: '',
      iNTDutiesTaxes: '',
      dutiesAccountnumber: '',
      bookingConfirmnumber: '',
      B13AFilingOption: '',
      Permitnumber: '',
      ITN: '',
      compliStatement: '',
      payorCountryCode: '',
    },
  };
  console.log(freightShopPayload);
  for (let i = 0; i < CarrierDetails.length; i++) {
    let ShipFrom = {
        COMPANY: this.shipment?.ShipFrom?.COMPANY ?? null,
        CONTACT: this.shipment?.ShipFrom?.CONTACT ?? null,
        ADDRESS_LINE1: this.shipment?.ShipFrom?.ADDRESS_LINE1 ?? null,
        ADDRESS_LINE2: this.shipment?.ShipFrom?.ADDRESS_LINE2 ?? 'test',
        ADDRESS_LINE3: this.shipment?.ShipFrom?.ADDRESS_LINE3 ?? null,
        CITY: this.shipment?.ShipFrom?.CITY ?? null,
        STATE: this.shipment?.ShipFrom?.STATE ?? null,
        ZIPCODE: this.shipment?.ShipFrom?.ZIPCODE ?? null,
        COUNTRY: this.shipment?.ShipFrom?.COUNTRY ?? null,
        PHONE: this.shipment?.ShipFrom?.PHONE ?? null,
        EMAIL: this.shipment?.ShipFrom?.EMAIL ?? null,
      },
      carrierName = CarrierDetails[i].Carrier;
    if (CarrierDetails[i].Carrier == 'FedEx Freight') {
      ShipFrom = { ...ShipFrom, ...shipFromAddr };
      carrierName = 'FedExFreight';
      CarrierDetails[i].BillingAccount = fedExAcc;
    }
    freightShopPayload = {
      ...freightShopPayload,
      CarrierDetails: CarrierDetails[i],
      ShipFrom,
    };
    if (this.shipment) {
    this.shipNowService
      .sendRateRequest(freightShopPayload, carrierName)
      .subscribe({
        next: (response) => {
          // Check if the status is 'Error'
          if (response.status === 'Error') {
            // If there is an error, display the error messages
            // const errorMessage = response.Errors
            //   ? response.Errors.join(', ')
            //   : 'Unknown error occurred.';
            //   this.warningPopup.showWarning(errorMessage);
            return; // Exit the function without making the second API call
          } else {
            response.forEach((rec) => this.FreightShopResult.push(rec));
            console.log(response);
            if (this.FreightShopResult.length && !this.FreightShop_dialog) {
              this.FreightShop_dialog = true;
            }
          }
        },
        error: (err) => {
          console.error('Error in UPS API call:', err);
          // this.warningPopup.showWarning('Error processing the request. Please try again.');
        },
      });
  }
}
}

validateData(data: any,checkServiceName = false): boolean {
  const errorMessages: string[] = [];

  // Validate ServiceName
  if (
    (Array.isArray(data.CarrierDetails) && data.CarrierDetails.length == 0) ||
    (!Array.isArray(data.CarrierDetails) && !(data.CarrierDetails.ServiceName || checkServiceName))
  ) {
    errorMessages.push(
      'Please select a service type from routing and billing details.'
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

validateRateShopCarrier(xitem: any, locationId?) {
  if (
    ((xitem.CarrierName == 'FedEx' || xitem.CarrierName == 'UPS') || (xitem.Carrier == 'FedEx' || xitem.Carrier == 'UPS')) &&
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
  };
}
selectedFreightDataShop : any;
assigneServiceFromFreightshop(data: any) {
  console.log(data);
  this.selectedFreightDataShop = data;
}
generateDocumentNumber(): string {
  return `DO-${uuidv4().split('-')[0]}`; // Generate a document number like DO-xxxxxxxx
}
pay() {
  let data = this.selectedFreightDataShop;
  console.log(data);
  console.log(Number(data.publishedFreight));

  const options: any = {
    key: 'rzp_test_8GRvPxkND9ILHI', // Enter the Key ID generated from the Dashboard
    amount: 30000, // Amount is in paise, so 50000 means ₹500
    currency: 'INR',
    name: 'EshipJet AI',
    description: data.serviceName,
    image: 'assets/images/company-logo.png',
    order_id: '', // You can create an order in your backend and get the order_id
    handler: (response: any) => {
      console.log(response);
      // Handle payment success
      this.FreightShop_dialog = false;
      this.shipment.CarrierDetails.Carrier = data.Carrier;
      this.shipment.CarrierDetails.ServiceName = data.serviceName; // Set according to your logic
  
      this.makeAPICall();
      
      //alert(`Payment successful: ${response.razorpay_payment_id}`);
      this.mailService = data.Carrier;
      this.estimatedArrival = data.expectedDeliveryDate;
      this.shippingRate = data.publishedFreight;

    },
    prefill: {
      name: 'Customer Name',
      email: 'customer@example.com',
      contact: '9999999999'
    },
    notes: {
      address: 'note value'
    },
    theme: {
      color: '#F37254'
    }
  };

  const razorpay = new Razorpay(options);
  razorpay.open();
  razorpay.on('payment.failed', (response: any) => {
    // Handle payment failure
    alert(`Payment failed: ${response.error.description}`);
  });
}

Userid:any;
Password : any;
shipFromAddr :any;
shipAcc = '';
makeAPICall() {
  let payload:any = this.shipment;
  let shipAcc = '';
  let accessKey = '';
  let billingAcc = '';
  let packageClass = '';
  // If both aut    console.log(this.autoPackEnabled);
  if (this.validateData(payload)) {
    // If autoScan is enabled, call autoScan()
    // Make the first API call based on Carrier
    let carrierName = payload.CarrierDetails.Carrier;
     this.shipFromAddr = {
      CITY: 'Harrison',
      STATE: 'AR',
      ZIPCODE: '72601',
    };
   
    if (payload.CarrierDetails.Carrier === 'FedEx Freight') {
      payload.ShipFrom = { ...payload.ShipFrom, ...this.shipFromAddr };
      carrierName = 'FedExFreight';
    }
    (this.Userid = 'l70c717f3eaf284dc9af42169e93874b6e'),
    (this.Password = '7f271bf486084e8f8073945bb7e6a020');
 
    this.carrierAccounts.forEach((xitem) => {
      if(xitem.CarrierName == 'FedEx'){
        shipAcc = xitem.Account;
        this.Userid = xitem.UserId;
        this.Password = xitem.Password;
      }
      if(xitem.CarrierName == this.shipment?.CarrierDetails?.Carrier?.CarrierName){
        this.Userid = xitem.UserId || this.Userid;
        this.Password = xitem.Password || this.Password;
        accessKey = (xitem.CarrierName == 'RL') ? xitem.AccessKey :'';
        billingAcc = (xitem.CarrierName == 'FedEx Freight') ? xitem.Account : "";
      }
    });
  if (this.shipment?.CarrierDetails?.Carrier?.CarrierName == 'ABF' || this.shipment?.CarrierDetails?.Carrier?.CarrierName == 'RL') {
    packageClass = '50';
  }
  this.shipNowService.sendCarrierRequest(payload, carrierName).subscribe({
  next: (response) => {
    console.log(response);
    // Check if the status is 'Error'
    if (response.status === 'Error') {
      const errorMessage = response.Errors
        ? response.Errors.join(', ')
        : 'Unknown error occurred.';
 
      // Wrap changes in ngZone.run
      this.ngZone.run(() => {
       
        this.warningPopup.showWarning(errorMessage);
      });

      return; // Exit the function without making the second API call
    }

    // If no error, proceed to update the status and make the second API call
    this.prepareAndSendShipRequest(response);
  },
  error: (err) => {
    console.error('Error in FedEx API call:', err);
    this.ngZone.run(() => {
      this.warningPopup.showWarning(`Error processing ${carrierName} request. Please try again.`);
    });
  },
});

  }
}

// Helper function to prepare response and send the second API request
prepareAndSendShipRequest(response: any, givenStatus = '') {
  console.log(response);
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
    next: (shipRequestResponse) => {
      this.warningPopup.showWarning('Shipment processed successfully!');
      this.FreightShop_dialog = false;
      this.displaybuyPopup = true;
    },
    error: (err) => {
      console.error('Error in Ship Request API call:', err);
      this.warningPopup.showWarning('Error processing ship request. Please try again.');
    },
  });
}
resetform(){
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

}
