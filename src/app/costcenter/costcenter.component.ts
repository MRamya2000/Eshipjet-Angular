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

interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-costcenter',
  templateUrl: './costcenter.component.html',
  styleUrl: './costcenter.component.scss'
})
export class CostCenterComponent {
  costCenterFormData:any;
  ConfigKey='costcenter'
  costCenterCode: string = '';
  
  emailNotificationOptions = [{ label: 'Yes', value: 'Yes'}, { label: 'No', value: 'No'}];

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
 @ViewChild('filterOverlay') filterOverlay: OverlayPanel;

 costCenterImport : boolean = false;

  isDataLoaded: boolean = false;
  shipToDate: any;
  shipFromDate:any;

  Carrier: any;
  costCenter: any;
  user: any;
  IsActive: any;
  feederSystemOptions = [];
  page: number = 0; // Current page index
  displayDialog: boolean = false;
  searchQuery: string = '';
  selectedColumns: any[] = [];
  scrollHeight = '400px';

  displayColumnPopup: boolean = false;
  addCostCenterFlag:boolean=false;
  locations:any=[];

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
      header: 'Code',
      fieldName: 'code',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Description',
      fieldName: 'description',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Manager Name',
      fieldName: 'managername',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Manager Email',
      fieldName: 'manageremail',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Email Notification',
      fieldName: 'emailNotification',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Phone No',
      fieldName: 'Phone',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Account No',
      fieldName: 'AccountNo',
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
      visible: false,
      datatype: 'string',
    }
  ];
  
  postColumns: any[] = [];
  mandatoryColumns = [
    'Location Name',
    'Code',
    'Description',
    'Manager Name',
    'Manager Email',
    'Phone No',
    'Account No',
    'Status'
  ];
  
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  userContext: any;
  costCenterDataBackup: any;
  thumbnailDetails: any;
  costCenterData: any;
  isEditFlag: boolean;
  locationMasterData: any;
  xLocationId: any;
  xLocationName: any;
  filteredLocationId: any;

  constructor(
    private xfservice: ERPSHIPService,
    private userdata: UserDataService,
    private zIndexService : ZIndexService,
    private cookieService: CookieService,
  ) {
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

  ngOnInit(): void {
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.xLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;

    this.resetForm()
   // this.locationData = this.storageService.getItem('data');

   const payload = {
    "locationid": this.xLocationId,
    "formname": this.ConfigKey,
    "type":"masters",
    "defaultmodules": [
      "location",
    ]
  }
  this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
    this.locationMasterData = data;
    this.xLocationId=this.locationMasterData.xLocationId
    this.locations = Object.assign(this.locationMasterData['location']);
    this.loadcostCenter();
  });
   
  }

  loadcostCenter(){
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
  costCenterSidebar(data){
    console.log(data);
    if(data === "Import")
    {
      this.zIndexService.setZIndex(true);
      this.costCenterImport = true;
    }
    else{
      this.isEditFlag=false
      this.zIndexService.setZIndex(true);
      this.resetForm()
      this.addCostCenterFlag=true;
      this.showSidebarOverlay = true;
    }

  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.addCostCenterFlag = false;
    this.zIndexService.setZIndex(false);

  }
  editCostCenter(data){
    this.isEditFlag=true
    this.zIndexService.setZIndex(true);
    this.addCostCenterFlag=true;
    this.showSidebarOverlay = true;
    this.costCenterFormData=JSON.parse(JSON.stringify(data));
  }
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  save(){
    if(this.validform()){
      this.xfservice.postMasters(this.ConfigKey,this.costCenterFormData).subscribe(
        (response) => {
          
          this.ngOnInit()
          this. handleSidebarHide()
        },
        (error) => {
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      );
    }
  
  }


  edit(){
    if(this.validform()){
      this.costCenterFormData.UpdatedDate=new Date();
      this.costCenterFormData.UpdatedUser=this.userContext.body.user_id;
      delete this.costCenterFormData?.buttonItem;
      this.xfservice.putMasters(this.ConfigKey,this.costCenterFormData).subscribe(
        (response) => {
          
          this.ngOnInit()
          this. handleSidebarHide()
        },
        (error) => {
          this.warningPopup.showWarning(error?.error?.message || error?.error);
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
this.costCenterFormData={
  "LocationId": this.xLocationId,
  "description": "",
  "managername": "",
  "code": "",
  "manageremail": "",
  "emailNotification": 'No',
  "name":"",
  "Phone":"",
  "AccountNo":"",
  "IsActive": true,
  "CreatedUser":  this.userContext.body.user_id,
  "UpdatedUser":  this.userContext.body.user_id,
  "CreatedDate":new Date(),
  "UpdatedDate":new Date(),
}
}

validform(){
  if(!this.costCenterFormData.code){
    this.warningPopup.showWarning('Cost Center Code is required');
    return false
  }
  else if(!this.costCenterFormData.description){
    this.warningPopup.showWarning('Description is required');
    return false
  }
  else if(!this.costCenterFormData.name){
    this.warningPopup.showWarning('Name is required');
    return false
  }
   return true
}

filterByThumbnail(value){
  if(value=='totalRecords'){
    this.costCenterData=this.costCenterDataBackup;

  }else if(value=="totalActive"){
    this.costCenterData=this.costCenterDataBackup.filter(item => item.IsActive);

  }else if(value=="totalInactive"){
    this.costCenterData=this.costCenterDataBackup.filter(item => !item.IsActive);
  }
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
  this.xfservice.getMasters(this.ConfigKey, payload).subscribe((data) => {
    this.costCenterDataBackup = data.map(item=> item.details)
    if(this.costCenterDataBackup != undefined)
      {
        this.costCenterDataBackup.forEach((item: any) => {
            item.buttonItem=this.generateItems(item);
            const locationDetails= this.locations.find(location => location.LocationId === item.LocationId);
            item.LocationName=locationDetails?.LocationName||null;
        });
        const totalCount=this.costCenterDataBackup.length;
        const activeCount = this.costCenterDataBackup.filter(item => item.IsActive).length;
        const inactiveCount = this.costCenterDataBackup.filter(item => !item.IsActive).length;

        const documentCountList = {
          'totalRecords': totalCount|| 0,
          'totalActive' : activeCount|| 0,
          'totalInactive' : inactiveCount|| 0,
        }
        this.thumbnailDetails={
          Title:'Cost Centers',
          buttonName:'Add Cost Center',
          splitbuttonName: "Cost Centers",
          documentCountList:documentCountList,
          totalCountLabel: 'Total Cost Centers'
        }
        this.isDataLoaded = true;
        this.costCenterData=this.costCenterDataBackup
      }
  });
}
  
}
