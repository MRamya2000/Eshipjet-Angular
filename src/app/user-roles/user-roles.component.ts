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

// Define the AccessControlItem interface
interface AccessControlItem {
  name: string;
  selected: boolean;
  viewAccess: boolean;
  readaccess: boolean;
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
  roleFormData:any;
  ConfigKey='roles'
  locationName: string = '';

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;

  isDataLoaded: boolean = false;
  shipToDate: any;
  shipFromDate:any;

  Carrier: any;
  costCenter: any;
  user: any;
  Status: any;
  feederSystemOptions = [];
  scrollHeight = '400px';
  locations:any=[];

  addRoleFlag:boolean=false;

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
    'Location Name',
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

  constructor(private xfservice: ERPSHIPService,
    private userdata: UserDataService,
    private zIndexService : ZIndexService,
    private cookieService: CookieService,
    private cdRef: ChangeDetectorRef

  ) {
  }
   
  ngOnInit(): void {
    this.masterList= masterList;
    this.moduleList= moduleList;
    this.xLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    const payload = {
    "locationid": this.xLocationId,
    "defaultmodules": [
      "location",
    ]
  }
  this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      this.locationMasterData = data;
      this.xLocationId=this.locationMasterData.xLocationId
      this.locations = Object.assign(this.locationMasterData['location']);
      this.loadData();
    });
   
  }

  loadData(){
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.resetForm()
    this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
      
      this.roleDataBackup = data.map(item=> item.details)
      console.log(this.roleDataBackup)
      if(this.roleDataBackup != undefined)
        {
      
          this.roleDataBackup.forEach((item: any) => {
              item.buttonItem=this.generateItems(item);
              const locationDetails= this.locations.find(location => location.LocationId === item.LocationId);
              item.LocationName=locationDetails?.LocationName||null;
          });
          const totalCount=this.roleDataBackup.length;
          const activeCount = this.roleDataBackup.filter(item => item.IsActive).length;
          const inactiveCount = this.roleDataBackup.filter(item => !item.IsActive).length;

          const documentCountList = {
            'totalRecords': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Roles',
            buttonName:'Add Role',
            splitbuttonName: "Roles",
            documentCountList:documentCountList,
            totalCountLabel: 'Role'
          }
          this.isDataLoaded = true;
          this.roleData=this.roleDataBackup
        }
    });
    
    this.tabs = [
      { title: 'Masters', content: 'Tab 1 Content' },
      { title: 'Modules', content: 'Tab 2 Content' },
      { title: 'Functions', content: 'Tab 3 Content' }
    ];
    this.selectedMasters= [];
    this.selecteModules= [];
  }

  delete(data) {
    this.xfservice.deleteMasters(this.ConfigKey,data.id).subscribe((data) => {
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

  RoleSidebar(data){
    if(data === "Import")
    {
      this.zIndexService.setZIndex(true);
      this.costCenterImport = true;
    }
    else{
      this.isEditFlag=false
      this.zIndexService.setZIndex(true);
      this.resetForm()
      this.addRoleFlag=true;
      this.showSidebarOverlay = true;
    }


  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.addRoleFlag = false;
    this.zIndexService.setZIndex(false);

  }
  editRole(data){
    this.isEditFlag=true
    this.zIndexService.setZIndex(true);
    this.addRoleFlag=true;
    this.showSidebarOverlay = true;
    this.roleFormData=JSON.parse(JSON.stringify(data));
  }
  
  async save(){
    let rolesPayload = await this.generatePayload();
    console.log(rolesPayload);
    console.log(this.roleFormData)
    if(this.validform()){
      this.xfservice.postMasters(this.ConfigKey,rolesPayload).subscribe(
        (response) => {
          
          this.ngOnInit()
          this. handleSidebarHide()
        },
        (error) => {
  
        }
      );
    }
  
  }


  edit(){
    if(this.validform()){
      this.roleFormData.UpdatedDate=new Date();
      this.roleFormData.UpdatedUser=this.userContext.body.user_id;
      delete this.roleFormData?.buttonItem;
      this.xfservice.putMasters(this.ConfigKey,this.roleFormData).subscribe(
        (response) => {
          
          this.ngOnInit()
          this. handleSidebarHide()
        },
        (error) => {
  
        }
      );
    }
   
  }

  cancelSidebar(){
    this. handleSidebarHide()

  }
  receiveData(data:any) {
    this.finalColumns = structuredClone(data);
  }
  
  resetForm(){
    this.roleFormData={
      "LocationId": this.xLocationId,
      "code": "",
      "Name": "",
      "IsActive": true,
      "masters":{
        'Locations': "",
        'AddressBook': "",
        'Carriers': "",
        'TrackingRange': "",
        'Dimensions': "",
        'PaymentTypes': "",
        'CostCenter': "",
        'ShipmentStatus': "",
        'ReturnAddresses': "",
        'Incoterms': "",
        'OrderTypes': "",
        'AdvancedRoutingGuide': "",
        'HandlingCharges': "",
        'ReasonsCodes': "",
        'LTLClasses': "",
        'NMFC': "",
        'TrackingURLS': "",
        'CommodityDescription': "",
        'Embargo': "",
        'MOT': "",
        'Surcharges': "",
        'DimensionFactor': "",
        'ACEAESDirect': "",
        'DGLicenseConfiguration': "",
        'Suppliers': "",
        'SupplierLocation': "",
        'SupplierUserRegistration': "",
        'SupplierAdvancedRoutingGuide': ""
      },
      "modules":{
        'Orders': "",
        'ShipRequest': "",
        'TrackNow': "",
        'ShipNow': "",
        'QuoteNow': "",
        'Manifest': "",
        'AESDirect': "",
        'Dashboard': "",
        'Reports': "",
        'Returns': "",
        'RoutingGuide': "",
        'QuickShip': "",
        'BatchShip': ""
      },
      "functions":{
        "AutoPack":"",
        "AutoScan":""
      },
      "CreatedUser":  this.userContext.body.user_id,
      "UpdatedUser":  this.userContext.body.user_id,
      "CreatedDate":new Date(),
      "UpdatedDate":new Date(),
    }
    }

    
validform(){
  if(!this.roleFormData.LocationId){
    this.warningPopup.showWarning('Location ID is required');
    return false
  }
  else if(!this.roleFormData.code){
    this.warningPopup.showWarning('Role Code is required');
    return false
  } else if(!this.roleFormData.Name){
    this.warningPopup.showWarning('Role Description is required');
    return false

  } 
   return true
}

    
ConfirmPopup = (data) => {
  this.confirmPopup.showConfirm(
    'Are you sure you want to delete this record?',
    ()=>{
      this.delete(data);
    },
    ()=>{

    }
  )
}

filterByThumbnail(value){
  if(value=="totalRecords"){
    this.roleData=this.roleDataBackup;

  }else if(value=="totalActive"){
    this.roleData=this.roleDataBackup.filter(item => item.IsActive);

  }else if(value=="totalInactive"){
    this.roleData=this.roleDataBackup.filter(item => !item.IsActive);
  }
}
costCenterImport : boolean = false;

closeSidebar()
{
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

ErrorfromExcel : boolean = false;
errorMessage : any;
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

costCenterDetails:any;
userDetails : any;

finishImport()
{
  
}

 // Updated modules list with nested structure for sub-parents
 modulesList: AccessControlItem[] = [
  { name: 'Orders', selected: false, viewAccess: false, readaccess: false, orderFlow: 1 },
  {
    name: 'Ship Request',
    selected: false,
    viewAccess: false,
    readaccess: false,
    orderFlow: 2,
    children: [
        { name: 'International Shipments', selected: false, viewAccess: false, readaccess: false, orderFlow: null },
        { name: 'Get Ship Method', selected: false, viewAccess: false, readaccess: false, orderFlow: null }
    ]
},
  {
      name: 'Ship',
      selected: false,
      viewAccess: false,
      readaccess: false,
      orderFlow: 3,
      children: [
          { name: 'Consolidation', selected: false, viewAccess: false, readaccess: false, orderFlow: null },
          { name: 'International Shipments', selected: false, viewAccess: false, readaccess: false, orderFlow: null },
          { name: 'Get Ship Method', selected: false, viewAccess: false, readaccess: false, orderFlow: null }
      ]
  },
  
  { name: 'Quote Now', selected: false, viewAccess: false, readaccess: false, orderFlow: 4 },
  { name: 'AES', selected: false, viewAccess: false, readaccess: false, orderFlow: 5 },
  { name: 'Batch Ship', selected: false, viewAccess: false, readaccess: false, orderFlow: 6 },
];

// Parent checkbox tracking
allModulesSelected = false;
// Masters list with all fields
mastersList: AccessControlItem[] = [
  { name: 'Locations', selected: false, viewAccess: false, readaccess: false, orderFlow: 1 },
  { name: 'Roles', selected: false, viewAccess: false, readaccess: false, orderFlow: 2 },
  { name: 'Users', selected: false, viewAccess: false, readaccess: false, orderFlow: 3 },
  { name: 'Address Book', selected: false, viewAccess: false, readaccess: false, orderFlow: 4 },
  { name: 'Carrier Accounts', selected: false, viewAccess: false, readaccess: false, orderFlow: 5 },
  { name: 'Products', selected: false, viewAccess: false, readaccess: false, orderFlow: 6 },
  { name: 'Dimensions', selected: false, viewAccess: false, readaccess: false, orderFlow: 7 },
  { name: 'Package Types', selected: false, viewAccess: false, readaccess: false, orderFlow: 8 },
  { name: 'Statuses', selected: false, viewAccess: false, readaccess: false, orderFlow: 9 },
  { name: 'Default Config', selected: false, viewAccess: false, readaccess: false, orderFlow: 10 },
  { name: 'Cost Center', selected: false, viewAccess: false, readaccess: false, orderFlow: 11 },
  { name: 'Third Party', selected: false, viewAccess: false, readaccess: false, orderFlow: 12 },
  { name: 'LTL Classes', selected: false, viewAccess: false, readaccess: false, orderFlow: 13 },
  { name: 'NMFC', selected: false, viewAccess: false, readaccess: false, orderFlow: 14 },
  { name: 'MOT', selected: false, viewAccess: false, readaccess: false, orderFlow: 15 },
  { name: 'Order Types', selected: false, viewAccess: false, readaccess: false, orderFlow: 16 },
  { name: 'SMTP Config', selected: false, viewAccess: false, readaccess: false, orderFlow: 17 },
  { name: 'ERP Config', selected: false, viewAccess: false, readaccess: false, orderFlow: 18 },
  { name: 'Routing Guide', selected: false, viewAccess: false, readaccess: false, orderFlow: 19 },
  { name: 'AES Config', selected: false, viewAccess: false, readaccess: false, orderFlow: 20 },
];

// Reports list with all fields
reportsList: AccessControlItem[] = [
  { name: 'Track Now', selected: false, viewAccess: false, readaccess: false, orderFlow: 1 },
  { name: 'Manifest', selected: false, viewAccess: false, readaccess: false, orderFlow: 2 },
  { name: 'Analytics', selected: false, viewAccess: false, readaccess: false, orderFlow: 3 }
];

// Parent checkboxes for each section
allMastersSelected = false;
allReportsSelected = false;

/**
* Toggles all checkboxes within a section based on the parent checkbox state.
* @param section - The section name ('modules', 'masters', 'reports').
* @param isSelected - Boolean indicating if the parent checkbox is selected.
*/
toggleAll(section: string, isSelected: boolean) {
  const list: AccessControlItem[] = this[`${section}List`];
  list.forEach(item => {
      item.selected = isSelected;
      item.viewAccess = isSelected;
      item.readaccess = isSelected;
  });
}

/**
* Checks the selection state of each child checkbox in a section and updates
* the parent checkbox state accordingly.
* @param section - The section name ('modules', 'masters', 'reports').
*/
checkParentSelection(section: string) {
  const list: AccessControlItem[] = this[`${section}List`];
  this[`all${section.charAt(0).toUpperCase() + section.slice(1)}Selected`] =
      list.every(item => item.selected && item.viewAccess && item.readaccess);
}

 // Checkbox states
 allModulesViewAccess = false;
 allModulesreadaccess = false;

 allMastersViewAccess = false;
 allMastersreadaccess = false;

 allReportsViewAccess = false;
 allReportsreadaccess = false;

 toggleAllViewAccess(isChecked: boolean) {
   this.modulesList.forEach(module => {
     module.viewAccess = isChecked;
     if (module.children) {
       module.children.forEach(child => {
         child.viewAccess = isChecked;
       });
     }
   });
 }

 toggleAllreadaccess(isChecked: boolean) {
   this.modulesList.forEach(module => {
     module.readaccess = isChecked;
     if (module.children) {
       module.children.forEach(child => {
         child.readaccess = isChecked;
       });
     }
   });
 }

 toggleAllMastersViewAccess(isChecked: boolean) {
   this.mastersList.forEach(master => {
     master.viewAccess = isChecked;
   });
 }

 toggleAllMastersreadaccess(isChecked: boolean) {
   this.mastersList.forEach(master => {
     master.readaccess = isChecked;
   });
 }

 toggleAllReportsViewAccess(isChecked: boolean) {
   this.reportsList.forEach(report => {
     report.viewAccess = isChecked;
   });
 }

 toggleAllReportsreadaccess(isChecked: boolean) {
   this.reportsList.forEach(report => {
     report.readaccess = isChecked;
   });
 }
 modulesViewSelected: boolean = false;
 modulesFullSelected: boolean = false;
 mastersViewSelected: boolean = false;
 mastersFullSelected: boolean = false;
 reportsViewSelected: boolean = false;
 reportsFullSelected: boolean = false;
 
 toggleSection(list: string, accessType: string, isChecked: boolean) {
  // Handle the main list (Modules, Masters, Reports)
  if (list === 'modulesList') {
    this.modulesList.forEach(module => {
      module.viewAccess = accessType === 'viewAccess' ? isChecked : module.viewAccess;
      module.readaccess = accessType === 'readaccess' ? isChecked : module.readaccess;
      
      // Check if the module has children
      if (module.children) {
        module.children.forEach(child => {
          child.viewAccess = accessType === 'viewAccess' ? isChecked : child.viewAccess;
          child.readaccess = accessType === 'readaccess' ? isChecked : child.readaccess;
        });
      }
    });
  } else if (list === 'mastersList') {
    // Similar logic for masters
    this.mastersList.forEach(master => {
      master.viewAccess = accessType === 'viewAccess' ? isChecked : master.viewAccess;
      master.readaccess = accessType === 'readaccess' ? isChecked : master.readaccess;
    });
  } else if (list === 'reportsList') {
    // Similar logic for reports
    this.reportsList.forEach(report => {
      report.viewAccess = accessType === 'viewAccess' ? isChecked : report.viewAccess;
      report.readaccess = accessType === 'readaccess' ? isChecked : report.readaccess;
    });
  }
}


//  // Payload properties
//  locationId = "1001"; // Example static value
//  code = "ADM"; // Example static value
//  name = "Admin"; // Example static value
//  IsActive = true; // Example static value
//  CreatedUser = "info@eshipjet.ai"; // Example static value
//  UpdatedUser = "info@eshipjet.ai"; // Example static value
//  CreatedDate = new Date().toISOString(); // Current date
//  UpdatedDate = new Date().toISOString(); // Current date
//  id = 1; // Example static value

 generatePayload() {
   // Create masters payload
   const masters = this.mastersList.reduce((acc, master) => {
     acc[master.name] = {
       viewaccess: master.viewAccess,
       readaccess: master.readaccess
     };
     return acc;
   }, {});

   // Create modules payload
   const modules = this.modulesList.reduce((acc, module) => {
     const childrenAccess = module.children ? module.children.reduce((childAcc, child) => {
       childAcc[child.name] = {
         viewaccess: child.viewAccess,
         readaccess: child.readaccess
       };
       return childAcc;
     }, {}) : {};

     acc[module.name] = {
       ...childrenAccess,
       viewaccess: module.viewAccess,
       readaccess: module.readaccess
     };
     return acc;
   }, {});

   // Create reports payload
   const reports = this.reportsList.reduce((acc, report) => {
     acc[report.name] = {
       viewaccess: report.viewAccess,
       readaccess: report.readaccess
     };
     return acc;
   }, {});

   // Construct the final payload
   const payload = {
     LocationId: this.xLocationId,
     code: this.roleFormData.code,
     Name:  this.roleFormData.Name,
     IsActive: true,
     masters: { location: masters },
     modules,
     reports,
     "CreatedUser":  this.userContext.body.user_id,
     "UpdatedUser":  this.userContext.body.user_id,
     "CreatedDate":new Date(),
     "UpdatedDate":new Date(),
   };

   console.log(payload);
   return payload;
 }
}
