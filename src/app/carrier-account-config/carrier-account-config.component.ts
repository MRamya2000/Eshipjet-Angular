import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ColumnConfigService } from '../services/column-config-service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { UserDataService } from '../services/user-data.service';
import { ERPSHIPService } from '../erpship.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { ZIndexService } from '../services/zindex.service';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import * as XLSX from 'xlsx';
import { CookieService } from 'ngx-cookie-service';
import _ from 'lodash';
import { Location } from '@angular/common';
import { ShipToComponent } from '../popup/ship-to/ship-to.component';

@Component({
  selector: 'app-carrier-account-config',
  templateUrl: './carrier-account-config.component.html',
  styleUrl: './carrier-account-config.component.scss'
})
export class CarrierAccountConfigComponent {

  carrierAccountsFormData: any;
  ConfigKey = 'carrierconfiguration'
  carrierAccountCode: string = '';

  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
  @ViewChild('filterOverlay') filterOverlay: OverlayPanel;
    @ViewChild(ShipToComponent) shipToPopup: ShipToComponent;
  

  carrierAccountImport: boolean = false;

  isDataLoaded: boolean = false;
  shipToDate: any;
  shipFromDate: any;

  Carrier: any;
  carrierAccount: any;
  user: any;
  IsActive: any;
  feederSystemOptions = [];
  page: number = 0; // Current page index
  displayDialog: boolean = false;
  selectCarrierFlag: boolean = false;
  searchQuery: string = '';
  selectedColumns: any[] = [];
  scrollHeight = '350px';
  label: string;

  carrierServices:any;

  displayColumnPopup: boolean = false;
  addcarrierAccountFlag: boolean = false;
  locationOptions: any = [];
  RateShop: boolean = false;
  EDOC: boolean = true;
  ManualRates: boolean = true;

  environmentOptions=[
    {label:'Test', value:'Test'},
    {label:'Production', value:'Production'}
  ]
  serviceCoverageOptions=[
    {label:'Domestic', value:'Domestic'},
    {label:'International', value:'International'}
    ,{label:'Both', value:'Both'}
  ]
  connectiontypes = [ 
      { label: 'API', value: 'API' }
    , { label: 'EDI', value: 'EDI' }
    , { label: 'FTP', value: 'FTP' }
    , { label: 'File', value: 'File' }
  ];
  carriertypes = [
    { label: 'FTL', value: 'FTL' }
  , { label: 'Generic', value: 'Generic' }
  , { label: 'LTL', value: 'LTL' }
  , { label: 'Parcel', value: 'Parcel' }
  , { label: 'TL', value: 'TL' }
  , { label: 'Other', value: 'Other' }
];
labelTypeOptions=[
  {label:'ZPLII', value:'ZPLII'},
  {label:'EPL2', value:'EPL2'},
  {label:'PDF', value:'PDF'},
  {label:'PNG', value:'PNG'}
]
ApproveFreightOptions=[
  {label:'Yes', value:'Yes'},
  {label:'No', value:'No'}
]
formTabs= [{name:'CarrierInfo', header: 'Carrier Info'},
          {name:'AdditionalInfo', header: 'Additional Info'}]
  columns = [
    {
      header: 'Location Name',
      fieldName: 'LocationName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship Method',
      fieldName: 'CarrierName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Cost Center',
      fieldName: 'CostCenterName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship From Country',
      fieldName: 'ShipfromCountry',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship To Country',
      fieldName: 'ShipfromCountry',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
   
    {
      header: 'Ship URL',
      fieldName: 'ShipURL',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    }, {
      header: 'Void URL',
      fieldName: 'VoidURL',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    }, {
      header: 'Rate URL',
      fieldName: 'RateURL',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    }, {
      header: 'Track URL',
      fieldName: 'TrackURL',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    }, 
    {
      header: 'Environment',
      fieldName: 'Environment',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Carrier Type',
      fieldName: 'CarrierType',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Freight Quote',
      fieldName: 'IsFreightApproval',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'IsActive',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'ERP Carrier ID',
      fieldName: 'ERPCarrierID',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Rate Shop',
      fieldName: 'RateShop',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'EDOC',
      fieldName: 'EDOC',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Manual Rates',
      fieldName: 'ManualRates',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Contact',
      fieldName: 'Address.Contact',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Company',
      fieldName: 'Address.Company',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Phone',
      fieldName: 'Address.Phone',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Address Line 1',
      fieldName: 'Address.AddressLine1',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Address Line 2',
      fieldName: 'Address.AddressLine2',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'City',
      fieldName: 'Address.City',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'State',
      fieldName: 'Address.State',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'ZipCode',
      fieldName: 'Address.ZipCode',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Country',
      fieldName: 'Address.Country',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    }
  ];

  postColumns: any[] = [];
  mandatoryColumns = [
    'Location Name',
    'Ship Method',
    'Cost Center',
    'Ship From Country',
    'Ship To Country',
    'Environment',
    'Carrier Type',
    'Status'
  ];

  showSidebarOverlay: boolean = false;
  finalColumns: any;
  userContext: any;
  carrierAccountDataBackup: any;
  thumbnailDetails: any;
  carrierAccountData: any;
  isEditFlag: boolean;
  locationMasterData: any;
  xLocationId: any;
  xLocationName: any;
  countryOptions: any;
  carrierAccountOptions: any;
  carriersOptions: any;
  carrierCatalogOptions: any;
  costCenterOptions: any;
  costCenter:any;
  costCenterCode:any;
  filteredLocationId: string;
  masterEditAccessFlag: any;
  MasterButtonLabel = 'View';
  AddressPopupVisible: boolean;
  showSidebarDialogOverlay: boolean;

  constructor(
    private xfservice: ERPSHIPService,
    private userdata: UserDataService,
    private zIndexService: ZIndexService,
    private cookieService: CookieService,
    private masterAccessData: Location

  ) {
  }


  delete(data) {
    this.xfservice.deleteMasters(this.ConfigKey, data.id).subscribe((data) => {
      this.ngOnInit()
    });
  }


  generateItems = (record) => {
    // this.cdr.detectChanges();
    return [
      {
        label: 'Delete',
        command: () => {
          this.ConfirmPopup(record);
        },
      }
    ];
  };

  ngOnInit(): void {
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.xLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    const navigation = this.masterAccessData.getState();
    if (navigation && navigation['roleData']) {
      this.masterEditAccessFlag = navigation['roleData'].writeAccess;
    }
    this.resetForm();
    // this.locationData = this.storageService.getItem('data');

    const payload = {
      "locationid": this.xLocationId,
      "companyid":  this.userContext?.CompanyId,
      "formname": this.ConfigKey,
      "type":"masters",
      "defaultmodules": [
        "carriercatalog",
        "location",
        "countrylist",
        "costcenter",
        'carriers',
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.locationMasterData = data;
      this.xLocationId = this.locationMasterData.xLocationId
      this.locationOptions= Object.assign(this.locationMasterData['location']);
      this.countryOptions = Object.assign(this.locationMasterData['countrylist']);
      this.costCenterOptions = Object.assign(this.locationMasterData['costcenter']);
      this.carriersOptions = Object.assign(this.locationMasterData['carriers']);
      this.carrierCatalogOptions = Object.assign(this.locationMasterData['carriercatalog']);

      this.loadcarrierAccount();
    });


  }

  loadcarrierAccount() {
    const payload = {
      filters: {
        "locationid": this.xLocationId,
        "rowstart": 0,
        "rowend": 50,
      },
    };
   this.getMasterAPIService(payload);
   this.resetFilter();
  }
  carrierAccountSidebar(data) {
    console.log(data);
    if (data === "Import") {
      this.zIndexService.setZIndex(true);
      this.carrierAccountImport = true;
    }
    else {
      this.isEditFlag = false
      this.zIndexService.setZIndex(true);
      this.resetForm()
      this.addcarrierAccountFlag = true;
      this.showSidebarOverlay = true;
    }

  }
  handleSidebarHide() {
    if(this.carrierAccountsFormData?.IsupdatedFlag){
      this.warningPopup.showWarning('Carrier catatlog service has been updated, please update the carrier account to reflect the changes');
    }else{
      this.showSidebarOverlay = false;
      this.addcarrierAccountFlag = false;
      this.zIndexService.setZIndex(false);
  
    }
   
  }
  editcarrierAccount(data) {
    this.isEditFlag = true
    this.zIndexService.setZIndex(true);
    this.addcarrierAccountFlag = true;
    this.showSidebarOverlay = true;
    this.carrierAccountsFormData = JSON.parse(JSON.stringify(data));
    if(!this.carrierAccountsFormData?.Address){
      this.carrierAccountsFormData.Address={
        "Contact": '',
        "Company": '',
        "Phone": '',
        "AddressLine1": '',
        "AddressLine2": '',
        "City": '',
        "State": '',
        "ZipCode": '',
        "Country": '',
      }
    }
  }
  
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  save() {
    if (this.validform()) {
      this.xfservice.postMasters(this.ConfigKey, this.carrierAccountsFormData).subscribe(
        (response) => {

          this.ngOnInit()
          this.handleSidebarHide()
        },
        (error) => {
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      );
    }

  }


  edit() {
    if (this.validform()) {
      this.carrierAccountsFormData.UpdatedDate = new Date();
      this.carrierAccountsFormData.UpdatedUser = this.userContext.body.user_id;
      this.carrierAccountsFormData.CompanyId=this.userContext?.CompanyId;
      delete this.carrierAccountsFormData?.buttonItem;
      delete this.carrierAccountsFormData?.IsupdatedFlag;
      this.xfservice.putMasters(this.ConfigKey, this.carrierAccountsFormData).subscribe(
        (response) => {

          this.ngOnInit()
          this.handleSidebarHide()
        },
        (error) => {
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      );
    }

  }
  cancelSidebar() {
    this.handleSidebarHide()

  }

  receiveData(data: any) {
    this.finalColumns = structuredClone(data);
  }

  resetForm() {

    this.carrierAccountsFormData = {
      "LocationId": this.xLocationId,
      'CostCenterName': '',
      'ShipfromCountry': '',
      'ShipToCountry': '',
      'CarrierName': '',
      'ShipURL': '',
      'VoidURL': '',
      'RateURL': '',
      'TrackURL': '',
      'Environment': 'Test',
      'CarrierType':'',
      'Account':'',
      'UserId':'',
      'Password':'',
      'AccessKey':'',
      'MeterId':'',
      'HubId':'',
      'FuelCharges':'',
      'LabelType':'',
      'ConnectionType':'',
      "carrierServices":  [{
        'ServiceName':'',
        'ERPServiceID': '',
        'ServiceCode':'',
        'ServiceCoverage':'Domestic',
        'IsActive':true,
      }],
      "Address":{
        "Contact": '',
        "Company": '',
        "Phone": '',
        "AddressLine1": '',
        "AddressLine2": '',
        "City": '',
        "State": '',
        "ZipCode": '',
        "Country": '',
      },
      "ApproveFreight": '',
      "FreightThresoldValue":'',
      "IsActive": true,
      "CreatedUser": this.userContext.body.user_id,
      "UpdatedUser": this.userContext.body.user_id,
      "CreatedDate": new Date(),
      "UpdatedDate": new Date(),
      "RateShop": true,
      'EDOC': false,
      "ManualRates": false,
      "ERPCarrierID": '',
      "CompanyId": this.userContext?.CompanyId
    }
  }

  validform() {
    if (!this.carrierAccountsFormData.LocationId) {
      this.warningPopup.showWarning('Location Name is required');
      return false
    }
    else if (!this.carrierAccountsFormData.CarrierName) {
      this.warningPopup.showWarning('Ship Method is required');
      return false
    }
    return true
  }

  filterByThumbnail(value) {
    if (value == 'totalRecords') {
      this.carrierAccountData = this.carrierAccountDataBackup;

    } else if (value == "totalActive") {
      this.carrierAccountData = this.carrierAccountDataBackup.filter(item => item.IsActive);

    } else if (value == "totalInactive") {
      this.carrierAccountData = this.carrierAccountDataBackup.filter(item => !item.IsActive);
    }
  }

  ConfirmPopup = (data) => {
    this.confirmPopup.showConfirm(
      'Are you sure you want to delete this record?',
      () => {
        this.delete(data);
      },
      () => {

      }
    )
  }

  closeSidebar() {
    this.carrierAccountImport = false;
    this.carrierAccountImport = false;
    // this.zIndexService.setZIndex(false);
    setTimeout(() => {
      this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
    }, 1500); // 1500 milliseconds = 1.5 seconds

  }

  onFileSelected(event: any) {
    const fileInput = event.target;
    let file = fileInput.files[0];

    if (file) {
      this.readExcelFile(file);
    }

    // Reset the file input to allow the same file to be selected again
    fileInput.value = '';
  }
  expectedHeaders = [
    "REQUESTNO",
    "SHIPDATE",
    "SHIPTOCOMPANY",
    "SHIPTOCONTACT",
    "SHIPTOADDRESSLINE1",
    "SHIPTOADDRESSLINE2",
    "SHIPTOCITY",
    "SHIPTOSTATE",
    "SHIPTOCOUNTRY",
    "SHIPTOZIPCODE",
    "SHIPTOPHONE",
    "SHIPTOEMAIL",
    "CARRIER",
    "SERVICE",
    "TOTALWEIGHT",
    "SHIPMENTTYPE",
    "DIMENSIONS",
    "MATERIALID",
    "HTSCODE",
    "DESCRIPTION",
    "COUNTRYOFORIGIN",
    "WEIGHT",
    "LTLCLASS",
    "NMFCNO",
    "NOOFBOXES",
    "WEIGHTUNIT",
    "QTY",
    "QTYUNIT",
    "UNITVALUE",
    "ECCN",
    "ITNNUMBER",
    "FREIGHTCURRENCY"
  ];

  ErrorfromExcel: boolean = false;
  errorMessage: any;
  readExcelFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const binaryStr = e.target.result;
      const workbook = XLSX.read(binaryStr, { type: 'binary' });

      // Assuming you want to read the first sheet
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      // Map the data to a structured JSON format
      if (jsonData.length > 0) {
        const headers: any = jsonData[0]; // The first row contains the headers

        // Compare headers with expected headers
        const missingHeaders = this.expectedHeaders.filter(expected => !headers.includes(expected));
        const extraHeaders = headers.filter(header => !this.expectedHeaders.includes(header));

        if (missingHeaders.length > 0 || extraHeaders.length > 0) {
          this.ErrorfromExcel = true;
          console.error('Header mismatch found!');
          if (missingHeaders.length > 0) {
            console.error('Missing headers:', missingHeaders.join(', '));
            this.ErrorfromExcel = true;
          }
          if (extraHeaders.length > 0) {
            console.error('Unexpected headers:', extraHeaders.join(', '));
          }
          this.errorMessage = `Header mismatch found! \n\n Missing headers: ${missingHeaders.join(', ')} \n\n Unexpected headers: ${extraHeaders.join(', ')}`
          throw new Error('Header mismatch found! Please make sure the Excel file contains the correct headers.');
        }

        const rows = jsonData.slice(1); // The rest are data rows

        const structuredData = rows.map(row => {
          const rowData: { [key: string]: any } = {};
          headers.forEach((header: string, index: number) => {
            rowData[header] = row[index]; // Map header to row value
          });
          return rowData;
        });

        this.userDetails = this.userdata.getDecryptedCookie('details');
        console.log(this.userDetails);
        console.log('Structured JSON Data:', structuredData);

        let payload = structuredData.map(element => {
          return this.formatJsonPayload(element); // Assuming formatJsonPayload returns a value
        });
        console.log(payload);
        this.carrierAccountDetails = payload;
        this.ErrorfromExcel = false;

      } else {
        console.error('No data found in the Excel file.');
      }
    };

    reader.readAsBinaryString(file);
  }

  formatJsonPayload(sourceData: any): any {
    const currentDate = new Date();
    const formattedDate = currentDate.toISOString(); // Format to ISO string
    const carrier = this.carrierAccountDetails?.carrieraccounts.find(service => service.CarrierName === sourceData.CARRIER);
    console.log(carrier);

    const payload = {
    };

    return payload;
  }


  downloadTemplate() {
    const link = document.createElement('a');
    link.href = 'assets/templates/BatchShipment.xlsx'; // Update the path to your template file
    link.download = 'BatchShipment.xlsx';
    link.click();
  }

  carrierAccountDetails: any;
  userDetails: any;

  finishImport() {

  }

  openSelectCarrierPopup(){
    this.selectCarrierFlag=true;
  }

  CloseSelectCarrierPopup(){
    this.selectCarrierFlag=false;

  }

  selectCarrierCatalog(data){
    this.carrierAccountsFormData.carrierServices=data.carrierservices;
    this.carrierAccountsFormData.CarrierName=data.CarrierName;
    this.carrierAccountsFormData.CarrierType=data.CarrierType;

    this.CloseSelectCarrierPopup();
  }

  resetFilter(){
    this.filteredLocationId=this.xLocationId;
  }

  applyFilter(){
    const payload = {
      filters: {
        "locationid": this.filteredLocationId,
        "rowstart": 0,
        "rowend": 50,
      },
    };
   this.getMasterAPIService(payload)
   this.filterOverlay.hide();

  }

  getMasterAPIService(payload){
    this.xfservice.getMasters(this.ConfigKey, payload).subscribe((responseData) => {
      this.carrierAccountDataBackup = responseData.data.map(item => item.details)
      if (this.carrierAccountDataBackup != undefined) {
        this.carrierAccountDataBackup.forEach((item: any) => {
          if(this.masterEditAccessFlag){
            item.buttonItem=this.generateItems(item);
            this.MasterButtonLabel='Edit';
          }
          const locationDetails = this.locationOptions.find(location => location.LocationId === item.LocationId);
          item.LocationName = locationDetails?.LocationName || null;
          const catalog_service=this.carrierCatalogOptions.find(catalog=>catalog.CarrierName==item.CarrierName)?.carrierservices||[]; 
          for(let i=0; i < catalog_service.length; i++){
            const filter= item.carrierServices.find(service=>
              service.ServiceCode==catalog_service[i]?.ServiceCode)
              
            if(!filter){
              item.carrierServices.push(catalog_service[i]);
              item.IsupdatedFlag=true;
            }else{
              if(filter.ServiceName!=catalog_service[i]?.ServiceName){
                filter.ServiceName=catalog_service[i]?.ServiceName;
                item.IsupdatedFlag=true;
              }
              if(filter.ServiceCoverage!=catalog_service[i]?.ServiceCoverage){
                filter.ServiceCoverage=catalog_service[i]?.ServiceCoverage;
                item.IsupdatedFlag=true;
              }
              if(filter.ServiceCode!=catalog_service[i]?.ServiceCode){
                filter.ServiceCode=catalog_service[i]?.ServiceCode;
                item.IsupdatedFlag=true;
              }if(filter.ConnectionType!=catalog_service[i]?.ConnectionType){
                filter.ConnectionType=catalog_service[i]?.ConnectionType;
                item.IsupdatedFlag=true;
              } if(filter.ERPCarrierID!=catalog_service[i]?.ERPCarrierID){
                filter.ERPCarrierID=catalog_service[i]?.ERPCarrierID;
                item.IsupdatedFlag=true;
              } 
            }
          }

          for (let i = item.carrierServices.length - 1; i >= 0; i--) {
            const serviceExists = catalog_service.some(catalogService => item.carrierServices[i].ServiceCode === catalogService.ServiceCode);
            if (!serviceExists) {
              item.carrierServices.splice(i, 1);
              item.IsupdatedFlag=true;
            }
          }
        });  
        const totalCount = this.carrierAccountDataBackup.length;
        const activeCount = this.carrierAccountDataBackup.filter(item => item.IsActive).length;
        const inactiveCount = this.carrierAccountDataBackup.filter(item => !item.IsActive).length;

        const documentCountList = {
          'totalRecords': totalCount || 0,
          'totalActive': activeCount || 0,
          'totalInactive': inactiveCount || 0,
        }
        this.thumbnailDetails = {
          Title: 'Carrier Account Configuration',
          buttonName: 'Add Carrier Account',
          splitbuttonName: "Carrier Accounts",
          documentCountList: documentCountList,
          totalCountLabel: 'Total Carrier Accounts'
        }
        this.isDataLoaded = true;
        this.carrierAccountData = this.carrierAccountDataBackup
      } 
    });
  }

  onAddressPopUpHide(event: any) {
    this.showSidebarDialogOverlay = false;
    this.AddressPopupVisible = false;
  }

  addAddress(){
    this.AddressPopupVisible = true;
    this.showSidebarDialogOverlay = true;
  }

  hasAddressData() {
    const address = this.carrierAccountsFormData?.Address;
    if(address){
      return Object?.values(address)?.some(field => {
        return typeof field === 'string' && field?.trim() !== '';
      });
    }
    return false;
  }
}
