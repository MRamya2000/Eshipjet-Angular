import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { MessageService } from 'primeng/api';

import * as XLSX from 'xlsx';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { ConfirmPopupComponent } from 'src/app/popup/confirm-popup/confirm-popup.component';
import { ERPSHIPService } from 'src/app/erpship.service';
import { UserDataService } from 'src/app/services/user-data.service';
import { ZIndexService } from 'src/app/services/zindex.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-etrade-document',
  templateUrl: './etrade-document.component.html',
  styleUrl: './etrade-document.component.scss'
})
export class EtradeDocumentComponent {
  costCenterFormData:any;
  ConfigKey='etradedocument'
  costCenterCode: string = '';

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
 costCenterImport : boolean = false;

  isDataLoaded: boolean = false;
  shipToDate: any;
  shipFromDate:any;
  Carrier: any;
  costCenter: any;
  user: any;
  Status: any;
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
      fieldName: 'locationName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship From Country',
      fieldName: 'shipFromCountry',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship To Country',
      fieldName: 'shipToCountry',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Document Name',
      fieldName: 'DocumentName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'ETD Code',
      fieldName: 'ETDCode',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'EDOC',
      fieldName: 'EDoc',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'PDOC',
      fieldName: 'PDoc',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'status',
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
  countries : any;

  constructor(
    private xfservice: ERPSHIPService,
    private userdata: UserDataService,
    private zIndexService : ZIndexService,
  ) {
    this.xfservice.getLocationMasterData().subscribe((data) => {

      this.countries = data.countrylist;
      this.fromCountry = data.location[0].Country;
    });
     
      this.displayedDocuments = this.electronicDocuments;

  

  }
  
   
  isDisabled: boolean = true; // Set to true to disable the dropdown

  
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
  fromCountry :any;
  toCountry : any;
  ngOnInit(): void {
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.resetForm()
    // this.locationdata.ShipFromCountry = "USA";
    // this.locationdata.ShipToCountry = 'India';
   // this.locationData = this.storageService.getItem('data');

   this.xfservice.getLocationMasterData().subscribe((data) => {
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
          const activeCount = this.costCenterDataBackup.filter(item => item.status).length;
          const inactiveCount = this.costCenterDataBackup.filter(item => !item.status).length;

          const documentCountList = {
            'totalRecords': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Electronic Document Details',
            buttonName:'Add EDD',
            splitbuttonName: "EDD",
            documentCountList:documentCountList,
            totalCountLabel: 'Total Electronic Document Details'
          }
          this.isDataLoaded = true;
          this.costCenterData=this.costCenterDataBackup
        }
    });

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
    this.ngOnInit();

  }
  editCostCenter(data){
    this.isEditFlag=true
    this.zIndexService.setZIndex(true);
    this.addCostCenterFlag=true;
    this.showSidebarOverlay = true;
    this.costCenterFormData=data;
  }
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }
  save() {
    this.showSidebarOverlay = false;
    // Get checked electronic and paper documents
    const electronicDocuments: any = this.electronicDocuments
      .filter(doc => doc.isChecked);
  
    const paperDocuments: any = this.paperDocuments
      .filter(doc => doc.isChecked);
  
    // Initialize an empty array to hold the final data objects
    const finalDataArray = [];
  
    // Create JSON object for each selected electronic document
    electronicDocuments.forEach(doc => {
      const formData = {
        EDoc: "Yes",
        PDoc: 'No',
        Status: true,
        ETDCode: doc.code, // Ensure you have a unique code for each electronic document
        DocumentName: doc.name,
        locationName: "Eshipjet Software Inc.",
        shipToCountry: this.toCountry,
        shipFromCountry: this.fromCountry,
        "LocationId":this.xLocationId,
        "status": true,
        "CreatedUser":  this.userContext.body.user_id,
        "UpdatedUser":  this.userContext.body.user_id,
        "CreatedDate":new Date(),
        "UpdatedDate":new Date(),
      };
      finalDataArray.push(formData); // Add to the final array
    });
  
    // Create JSON object for each selected paper document
    paperDocuments.forEach(doc => {
      const formData = {
        EDoc: 'No',
        PDoc: 'Yes',
        Status: true,
        ETDCode: doc.code, // Ensure you have a unique code for each paper document
        DocumentName: doc.name,
        locationName: "Eshipjet Software Inc.",
        shipToCountry: this.toCountry,
        shipFromCountry: this.fromCountry,
        "LocationId":this.xLocationId,
        "status": true,
        "CreatedUser":  this.userContext.body.user_id,
        "UpdatedUser":  this.userContext.body.user_id,
        "CreatedDate":new Date(),
        "UpdatedDate":new Date(),

      };
      finalDataArray.push(formData); // Add to the final array
    });
    console.log('Formatted Data:', finalDataArray);
    
   // Loop through finalDataArray and send requests
   const apiCalls = finalDataArray.map(data => this.xfservice.postMasters(this.ConfigKey, data));

   forkJoin(apiCalls).subscribe(
     (responses) => {
       console.log('All API responses:', responses);
       this.addCostCenterFlag = false;
       this.ngOnInit();
       // All API calls have completed successfully.
       // You can handle further logic or actions here, e.g., refreshing data.
     },
     (error) => {
       console.error('Error in one or more API calls:', error);
     }
   );
 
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
  "name":"",
  "Phone":"",
  "AccountNo":"",
  "status": true,
  "CreatedUser":  this.userContext.body.user_id,
  "UpdatedUser":  this.userContext.body.user_id,
  "CreatedDate":new Date(),
  "UpdatedDate":new Date(),
}
}

validform(){
  if(!this.costCenterFormData.code){
    this.warningPopup.showWarning('Code is required');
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
    this.costCenterData=this.costCenterDataBackup.filter(item => item.status);

  }else if(value=="totalInactive"){
    this.costCenterData=this.costCenterDataBackup.filter(item => !item.status);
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
  this.showSidebarOverlay = false;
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
documentTypes:any = [
  { label: 'Electronic Document', value: 'electronic' },
  { label: 'Paper Document', value: 'paper' }
];

selectedDocumentType: string = ''; // Holds the currently selected document type


// Separate document lists for each type
electronicDocuments = [
  { name: 'Bill of Lading', isChecked: false, type :'electronic' , code : "ESJ_BOL"  },
  { name: 'Commercial Invoice',isChecked: false ,type :'electronic' , code : "ESJ_COI" },
  { name: 'Certificate of Origin',isChecked: false  ,type :'electronic'  , code : "ESJ_PL"},
  { name: 'Packing Slip', isChecked: false ,type :'electronic' , code : "ESJ_BOL" },
  { name: 'Export Packing List',isChecked: false  ,type :'electronic' , code : "ESJ_EPL"},
  { name: 'Proforma Invoice', isChecked: false ,type :'electronic' , code : "ESJ_PI" },
  { name: 'Airway Bill', isChecked: false ,type :'electronic' , code : "ESJ_AB" },
  { name: 'Shipper’s Letter of Instruction', isChecked: false ,type :'electronic' , code : "ESJ_LOI"  },
  { name: 'Letter of Credit',isChecked: false  ,type :'electronic', code : "ESJ_LOC" },
  { name: 'Insurance Certificate',isChecked: false ,type :'electronic' , code : "ESJ_IC" },
  { name: 'Export/Import License',isChecked: false ,type :'electronic' , code : "ESJ_EIL" },
  { name: 'Electronic Export Information',isChecked: false  ,type :'electronic' , code : "ESJ_EEI"},
  { name: 'Dangerous Goods Declaration', isChecked: false ,type :'electronic' , code : "ESJ_DGD" }
];

// paperDocuments = [
//   { name: 'Bill of Lading', isChecked: false  ,type :'paper' },
//   { name: 'Commercial Invoice',isChecked: false ,type :'paper' },
//   { name: 'Certificate of Origin',isChecked: false  ,type :'paper' },
//   { name: 'Packing Slip', isChecked: false  ,type :'paper'},
//   { name: 'Export Packing List',isChecked: false ,type :'paper' },
//   { name: 'Proforma Invoice', isChecked: false ,type :'paper' },
//   { name: 'Airway Bill', isChecked: false  ,type :'paper'},
//   { name: 'Shipper’s Letter of Instruction', isChecked: false  ,type :'paper' },
//   { name: 'Letter of Credit',isChecked: false  ,type :'paper'},
//   { name: 'Insurance Certificate',isChecked: false ,type :'paper' },
//   { name: 'Export/Import License',isChecked: false ,type :'paper' },
//   { name: 'Electronic Export Information',isChecked: false  ,type :'paper'},
//   { name: 'Dangerous Goods Declaration', isChecked: false  ,type :'paper'}
// ];

paperDocuments =[
  { name: 'Bill of Lading', isChecked: false, type :'paper' , code : "ESJ_BOL"  },
  { name: 'Commercial Invoice',isChecked: false ,type :'paper' , code : "ESJ_COI" },
  { name: 'Certificate of Origin',isChecked: false  ,type :'paper'  , code : "ESJ_PL"},
  { name: 'Packing Slip', isChecked: false ,type :'paper' , code : "ESJ_BOL" },
  { name: 'Export Packing List',isChecked: false  ,type :'paper' , code : "ESJ_EPL"},
  { name: 'Proforma Invoice', isChecked: false ,type :'paper' , code : "ESJ_PI" },
  { name: 'Airway Bill', isChecked: false ,type :'paper' , code : "ESJ_AB" },
  { name: 'Shipper’s Letter of Instruction', isChecked: false ,type :'electronic' , code : "ESJ_LOI"  },
  { name: 'Letter of Credit',isChecked: false  ,type :'paper', code : "ESJ_LOC" },
  { name: 'Insurance Certificate',isChecked: false ,type :'paper' , code : "ESJ_IC" },
  { name: 'Export/Import License',isChecked: false ,type :'paper' , code : "ESJ_EIL" },
  { name: 'Electronic Export Information',isChecked: false  ,type :'paper' , code : "ESJ_EEI"},
  { name: 'Dangerous Goods Declaration', isChecked: false ,type :'paper' , code : "ESJ_DGD" }
];

// This will hold the currently displayed documents based on the selection
displayedDocuments: any[] = [];
locationdata:any;


// Update displayedDocuments based on dropdown selection
onDocumentTypeChange(event: any) {
  this.selectedDocumentType = event.value;
  
  // Combine both document types and filter based on selected type
  this.displayedDocuments = [
    ...this.electronicDocuments,
    ...this.paperDocuments
  ].filter(doc => doc.type === this.selectedDocumentType);
}
}
