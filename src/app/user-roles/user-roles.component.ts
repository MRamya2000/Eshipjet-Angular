import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ColumnConfigService } from '../services/column-config-service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { UserDataService } from '../services/user-data.service';
import { ERPSHIPService } from '../erpship.service';
import { masterList, moduleList } from './masterList';
import { ZIndexService } from '../services/zindex.service';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import * as XLSX from 'xlsx';
import { CookieService } from 'ngx-cookie-service';
import { Location } from '@angular/common';


// Define the AccessControlItem interface
interface AccessControlItem {
  name: string;
  selected: boolean;
  viewAccess: boolean;
  writeaccess: boolean;
  orderFlow: number | null;
  children?: AccessControlItem[]; // Allow nested items
}

interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-user-roles',
  templateUrl: './user-roles.component.html',
  styleUrl: './user-roles.component.scss'
})
export class UserRolesComponent implements OnInit {
  toggleAllModules() {
    throw new Error('Method not implemented.');
  }
  toggleModule(_t232: AccessControlItem) {
    throw new Error('Method not implemented.');
  }
  roleFormData: any;
  ConfigKey = 'roles'
  locationName: string = '';

  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(WarningPopupComponent) outerWaringPopup: WarningPopupComponent;
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;

  isDataLoaded: boolean = false;
  shipToDate: any;
  shipFromDate: any;

  Carrier: any;
  costCenter: any;
  user: any;
  Status: any;
  feederSystemOptions = [];
  scrollHeight = '400px';

  addRoleFlag: boolean = false;

  columns = [
    {
      header: 'Role ID',
      fieldName: 'code',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Role Name',
      fieldName: 'Name',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'IsActive',
      fieldType: 'inputSwitch',
      editable: false,
      visible: true,
      datatype: 'string',
    }
  ];

  mandatoryColumns = [
    'Role ID',
    'Role Name',
    'Status'
  ];
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  Original_LocationMasterData: any;
  locationMasterData: any;
  isEditFlag: boolean;
  userContext: any;
  roleDataBackup: any;
  thumbnailDetails: any;
  roleData: any;
  tabs: any;
  selectedMasters: any[];
  selecteModules: any[];
  masterList: any[];
  moduleList: any[];
  xLocationId: any;
  rolesRefreshFlag: boolean = false;
  masterEditAccessFlag: any = true;
  MasterButtonLabel = 'View';
  
  constructor(private xfservice: ERPSHIPService,
    private userdata: UserDataService,
    private zIndexService: ZIndexService,
    private cookieService: CookieService,
    private cdRef: ChangeDetectorRef,
    private masterAccessData: Location
  ) {
  }

  ngOnInit(): void {
    this.masterList = masterList;
    this.moduleList = moduleList;
    this.xLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    const navigation = this.masterAccessData.getState();
    if (navigation && navigation['roleData']) {
      this.masterEditAccessFlag = true; //navigation['roleData'].writeAccess;
    }
    const payload = {
      "locationid": this.xLocationId,
      "companyid": this.userContext?.CompanyId,
      "formname":"roles",
      "type":"masters",
      "defaultmodules": [
        "location",
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      this.locationMasterData = data;
      this.xLocationId = this.locationMasterData.xLocationId;
      this.loadData();
    });
  }

  loadData() {
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.resetForm()
    const payload = {
      filters: {
        "locationid": '',
        "rowstart": 0,
        "rowend": 50,
      },
    };
    this.xfservice.getMasters(this.ConfigKey, payload).subscribe((responseData) => {

      this.roleDataBackup =responseData.data.map(item => item.details)
      console.log(this.roleDataBackup)
      if (this.roleDataBackup != undefined) {

        this.roleDataBackup.forEach((item: any) => {
          item.buttonItem = this.generateItems(item);
          this.MasterButtonLabel='Edit';
        });
        const totalCount = this.roleDataBackup.length;
        const activeCount = this.roleDataBackup.filter(item => item.IsActive).length;
        const inactiveCount = this.roleDataBackup.filter(item => !item.IsActive).length;

        const documentCountList = {
          'totalRecords': totalCount || 0,
          'totalActive': activeCount || 0,
          'totalInactive': inactiveCount || 0,
        }
        this.thumbnailDetails = {
          Title: 'Roles',
          buttonName: 'Add Role',
          splitbuttonName: "Roles",
          documentCountList: documentCountList,
          totalCountLabel: 'Role'
        }
        this.isDataLoaded = true;
        this.roleData = this.roleDataBackup
      }
      this.cdRef.detectChanges();
    });

    this.tabs = [
      { title: 'Masters', content: 'Tab 1 Content' },
      { title: 'Modules', content: 'Tab 2 Content' },
      { title: 'Functions', content: 'Tab 3 Content' }
    ];
    this.selectedMasters = [];
    this.selecteModules = [];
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

  RoleSidebar(data) {
    if (data === "Import") {
      this.zIndexService.setZIndex(true);
      this.costCenterImport = true;
    }
    else {
      this.isEditFlag = false
      this.zIndexService.setZIndex(true);
      this.resetForm()
      this.rolesRefreshFlag= true;
      this.addRoleFlag = true;
      this.showSidebarOverlay = true;
    }


  }
  handleSidebarHide() {
    this.showSidebarOverlay = false;
    this.addRoleFlag = false;
    this.rolesRefreshFlag= false;
    this.zIndexService.setZIndex(false);
  }

  editRole(data) {
    this.isEditFlag = true
    this.zIndexService.setZIndex(true);
    this.rolesRefreshFlag= true;
    this.addRoleFlag = true;
    this.showSidebarOverlay = true;
    this.resetForm();
    var formData = this.fillMissingProperties(JSON.parse(JSON.stringify(data)),this.roleFormData )
    formData = this.cleanData(this.roleFormData, formData);
    this.roleFormData = formData;
  }

  async save() {

    if (this.validform()) {
      this.xfservice.postMasters(this.ConfigKey, this.roleFormData).subscribe(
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
      this.roleFormData.UpdatedDate = new Date();
      this.roleFormData.UpdatedUser = this.userContext.body.user_id;
      delete this.roleFormData?.buttonItem;
      this.xfservice.putMasters(this.ConfigKey, this.roleFormData).subscribe(
        (response) => {
          this.ngOnInit()
          this.handleSidebarHide()
          this.outerWaringPopup.showWarning('Roles have been updated. We are refreshing the screen to reflect the changes.', true);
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
    this.roleFormData = {
      "id": "",
      "code": "",
      "Name": "",
      "IsActive": true,
      "masters": {
          'location': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 1, 'headerName': 'Locations' },
          'addressbook': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 2, 'headerName': 'Address Book' },
          'users': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 3, 'headerName': 'Users' },
          'CarrierCatalog': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 4, 'headerName': 'Carrier Catalog' },
          'carrierconfiguration': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 5, 'headerName': 'Carrier Accounts' },
          'products': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 6, 'headerName': 'Products' },
          'dangerousgoods': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 6, 'headerName': 'Dangerous Goods' },
          'packagetypes': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 7, 'headerName': 'Package Types' },
          'ThirdParty': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 8, 'headerName': 'Third Party' },
          'CompanySettings': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 9, 'headerName': 'Company Settings' },
          'smtpconfiguration': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 10, 'headerName': 'SMTP Configuration' },
          'erp': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 11, 'headerName': 'ERP Configuration' },
          'countries': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 12, 'headerName': 'Countries' },
          'eucountrylist': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 13, 'headerName': 'EU Countries' },
          'trackingrange': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 14, 'headerName': 'Tracking Range' },
          'dimensions': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 15, 'headerName': 'Dimensions' },
          'paymenttypes': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 16, 'headerName': 'Payment Types' },
          'costcenter': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 17, 'headerName': 'Cost Center' },
          'shipmentstatuses': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 18, 'headerName': 'Shipment Status' },
          'incoterms': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 19, 'headerName': 'Incoterms' },
          'ordertypes': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 20, 'headerName': 'Order Types' },
          'ltlclass': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 21, 'headerName': 'LTL Classes' },
          'nmfc': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 22, 'headerName': 'NMFC' },
          'mot': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 23, 'headerName': 'MOT' },
          'defaultconfiguration': { 'viewAccess': false, 'writeAccess': false, 'orderFlow': 24, 'headerName': 'Default Configuration' }
        ,'allViewAccess': false, 'allWriteAccess': false
      },
      "modules": {
        "Copilot": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 1 , 'headerName': 'SAP Shipper Copilot'
        },
        "orders": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 2 , 'headerName': 'Orders'
        },
        "batchshipments": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 3 , 'headerName': 'Batch ship'
        },
        "quickship": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 4 , 'headerName': 'Quick Ship'
        },
        "shiprequest": {
          "International Shipments": {
            "viewAccess": false,
            "writeAccess": false, 'orderFlow': '', 'headerName': 'International Shipments'
          },
          "GetShipMethod": {
            "viewAccess": false,
            "writeAccess": false, 'orderFlow': '', 'headerName': 'Get Ship Method'
          },
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 5,
          'allViewAccess': false, 'allWriteAccess': false, 'headerName': 'Ship Request'
        },
        "shipments": {
          "Consolidation": {
            "viewAccess": false,
            "writeAccess": false, 'orderFlow': '', 'headerName': 'Consolidation'
          },
          "InternationalShipments": {
            "viewAccess": false,
            "writeAccess": false, 'orderFlow': '', 'headerName': 'International Shipments'
          },
          "GetShipMethod": {
            "viewAccess": false,
            "writeAccess": false, 'orderFlow': '', 'headerName': 'Get Ship Method'
          },
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 6
          , 'allViewAccess': false, 'allWriteAccess': false, 'headerName': 'Ship Now'
        },
        "quotenow": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 7, 'headerName': 'Quote Now'
        },
        "tracknow": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 8, 'headerName': 'Track Now' 
        },
        "manifest": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 9, 'headerName': 'Manifest'
        },
        "scanship": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 10, 'headerName': 'Scan & Ship'
        },
        "rfid": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 11, 'headerName': 'RFID Nexus'
        },
        "reports": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 12, 'headerName': 'Reports'
        },
        "returns": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 13, 'headerName': 'Returns'
        },
        "routingguide": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 14, 'headerName': 'Routing Guide'
        },
        "freightquotecarrier": {
          "viewAccess": false,
          "writeAccess": false, 'orderFlow': 15, 'headerName': 'Freight Quote Carrier '
        },
        
        'allViewAccess': false, 'allWriteAccess': false
      },
      "CreatedUser": this.userContext.body.user_id,
      "UpdatedUser": this.userContext.body.user_id,
      "CreatedDate": new Date(),
      "UpdatedDate": new Date(),
      "CompanyId": this.userContext?.CompanyId
    }
  }

  fillMissingProperties(incoming: any, expected: any): any {
    Object.keys(expected).forEach(key => {
      if (incoming[key] === undefined || incoming[key] === null) {
        incoming[key] = expected[key];
      } else if (typeof expected[key] === 'object' && !Array.isArray(expected[key])) {
        incoming[key] = this.fillMissingProperties(incoming[key], expected[key]);
      }
    });
    return incoming;
  }

  cleanData(target: any, source: any): any {
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      return source;
    }

    for (let key in source) {
      if (!target.hasOwnProperty(key)) {
        delete source[key]; 
      } else {
        if (typeof source[key] === 'object') {
          source[key] = this.cleanData(target[key], source[key]);
        }
      }
    }

    return source;
  }

  validform() {
    if (!this.roleFormData.code) {
      this.warningPopup.showWarning('Role Id is required');
      return false
    } else if (!this.roleFormData.Name) {
      this.warningPopup.showWarning('Role Description is required');
      return false
    }
    return true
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

  filterByThumbnail(value) {
    if (value == "totalRecords") {
      this.roleData = this.roleDataBackup;

    } else if (value == "totalActive") {
      this.roleData = this.roleDataBackup.filter(item => item.IsActive);

    } else if (value == "totalInactive") {
      this.roleData = this.roleDataBackup.filter(item => !item.IsActive);
    }
  }
  costCenterImport: boolean = false;

  closeSidebar() {
    this.costCenterImport = false;
    this.costCenterImport = false;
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
        this.costCenterDetails = payload;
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
    const carrier = this.costCenterDetails?.carrieraccounts.find(service => service.CarrierName === sourceData.CARRIER);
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

  costCenterDetails: any;
  userDetails: any;

  finishImport() {

  }

  toggleSection(list: string, accessType: string, array = null, isChecked: boolean) {
    // Handle the main list (Modules, Masters, Reports)
    if (list === 'modulesList') {
      for (const key in this.roleFormData.modules) {
        if (this.roleFormData.modules.hasOwnProperty(key) && this.checkExcludeKey(key)) {
          const module = this.roleFormData.modules[key];  // Access the inner object
          module.viewAccess = accessType === 'viewAccess' ? isChecked : module.viewAccess;
          module.writeAccess = accessType === 'writeAccess' ? isChecked : module.writeAccess;
        }
      }
    } else if (list === 'modulesChildList') {
      for (const key in array) {
        if (array.hasOwnProperty(key) && this.checkExcludeKey(key)) {
          const module = array[key];  // Access the inner object
          module.viewAccess = accessType === 'viewAccess' ? isChecked : module.viewAccess;
          module.writeAccess = accessType === 'writeAccess' ? isChecked : module.writeAccess;
        }
      }
    }
    else if (list === 'mastersList') {
      for (const key in this.roleFormData.masters) {
        if (this.roleFormData.masters.hasOwnProperty(key) && this.checkExcludeKey(key)) {
          const module = this.roleFormData.masters[key];  // Access the inner object
          module.viewAccess = accessType === 'viewAccess' ? isChecked : module.viewAccess;
          module.writeAccess = accessType === 'writeAccess' ? isChecked : module.writeAccess;
        }
      }

    } else if (list === 'reportsList') {
      for (const key in this.roleFormData.reports) {
        if (this.roleFormData.reports.hasOwnProperty(key) && this.checkExcludeKey(key)) {
          const module = this.roleFormData.reports[key];  // Access the inner object
          module.viewAccess = accessType === 'viewAccess' ? isChecked : module.viewAccess;
          module.writeAccess = accessType === 'writeAccess' ? isChecked : module.writeAccess;
        }
      }

    }
  }



  moduleViewAccessOnChange() {
    for (const key in this.roleFormData.modules) {
      if (this.roleFormData.modules.hasOwnProperty(key) && key != 'allViewAccess' && key != 'allWriteAccess') {
        const module = this.roleFormData.modules[key];  // Access the inner object
        if (!module.viewAccess) {
          this.roleFormData.modules.allViewAccess = false;
          return;
        } else {
          this.roleFormData.modules.allViewAccess = true;
        }
      }
    }
  }

  moduleWriteAccessOnChange() {
    for (const key in this.roleFormData.modules) {
      if (this.roleFormData.modules.hasOwnProperty(key) && key != 'allViewAccess' && key != 'allWriteAccess') {
        const module = this.roleFormData.modules[key];  // Access the inner object
        if (!module.writeAccess) {
          this.roleFormData.modules.allWriteAccess = false;
          return;
        } else {
          this.roleFormData.modules.allWriteAccess = true;
        }
      }
    }
  }

  masterViewAccessOnChange() {
    for (const key in this.roleFormData.masters) {
      if (this.roleFormData.masters.hasOwnProperty(key) && key != 'allViewAccess' && key != 'allWriteAccess') {
        const module = this.roleFormData.masters[key];  // Access the inner object
        if (!module.viewAccess) {
          this.roleFormData.masters.allViewAccess = false;
          return;
        } else {
          this.roleFormData.masters.allViewAccess = true;
        }
      }
    }
  }

  masterWriteAccessOnChange() {
    for (const key in this.roleFormData.masters) {
      if (this.roleFormData.masters.hasOwnProperty(key) && key != 'allViewAccess' && key != 'allWriteAccess') {
        const module = this.roleFormData.masters[key];  // Access the inner object
        if (!module.writeAccess) {
          this.roleFormData.masters.allWriteAccess = false;
          return;
        } else {
          this.roleFormData.masters.allWriteAccess = true;
        }
      }
    }
  }

  reportViewAccessOnChange() {
    for (const key in this.roleFormData.reports) {
      if (this.roleFormData.reports.hasOwnProperty(key) && key != 'allViewAccess' && key != 'allWriteAccess') {
        const module = this.roleFormData.reports[key];  // Access the inner object
        if (!module.viewAccess) {
          this.roleFormData.reports.allViewAccess = false;
          return;
        } else {
          this.roleFormData.reports.allViewAccess = true;
        }
      }
    }
  }

  reportWriteAccessOnChange() {
    for (const key in this.roleFormData.reports) {
      if (this.roleFormData.reports.hasOwnProperty(key) && key != 'allViewAccess' && key != 'allWriteAccess') {
        const module = this.roleFormData.reports[key];  // Access the inner object
        if (!module.writeAccess) {
          this.roleFormData.reports.allWriteAccess = false;
          return;
        } else {
          this.roleFormData.reports.allWriteAccess = true;
        }
      }
    }
  }

  hasChildren(data: any): boolean {
    if (Object.keys(data).length >= 2) {
      if (data[Object.keys(data)[0]]?.hasOwnProperty('viewAccess')) {
        return true;
      }
    }
    return false;
  }

  checkExcludeKey(Key: string): boolean {
    const excludedKeys = [
      'viewAccess',
      'writeAccess',
      'orderFlow',
      'allWriteAccess',
      'allViewAccess'
    ];
    return !excludedKeys.includes(Key);
  }

}
