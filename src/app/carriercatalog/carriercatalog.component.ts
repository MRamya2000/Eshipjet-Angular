import { Component, HostListener, NgZone, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ColumnConfigService } from '../services/column-config-service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { UserDataService } from '../services/user-data.service';
import { ERPSHIPService } from '../erpship.service';
import { ZIndexService } from '../services/zindex.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import { LoqateService } from '../loqate.service';
import * as XLSX from 'xlsx';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { Location } from '@angular/common';

interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-carriercatalog',
  templateUrl: './carriercatalog.component.html',
  styleUrl: './carriercatalog.component.scss'
})
export class CarrierCatalogComponent {
  ConfigKey='carriercatalog'
  carriercatalogName: string = '';
  displayDialog: boolean = false;
  displayDialogbox: boolean = false;
  carriertypes = [
      { label: 'FTL', value: 'FTL' }
    , { label: 'Generic', value: 'Generic' }
    , { label: 'LTL', value: 'LTL' }
    , { label: 'Parcel', value: 'Parcel' }
    , { label: 'TL', value: 'TL' }

  ];
  carriercoverages = [
    { label: 'Domestic', value: 'Domestic' }
    , { label: 'International', value: 'International' }
    , { label: 'Both', value: 'Both' }
  ];
  connectiontypes = [ 
      { label: 'API', value: 'API' }
    , { label: 'EDI', value: 'EDI' }
    , { label: 'FTP', value: 'FTP' }
    , { label: 'File', value: 'File' }
  ];
  servicecoverages = [ 
    { label: 'Domestic', value: 'Domestic' }
    , { label: 'International', value: 'International' }
    , { label: 'Both', value: 'Both' }
  ];

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;

  isDataLoaded: boolean = false;

  Carrier: any;
  user: any;
  scrollHeight = '400px';
  // carriercatalogdata : any;

  addcarriercatalogFlag:boolean=false;
  carriercatalogdata: FormGroup; // A single FormGroup for a carrier catalog
  columns = [
    {
      header: 'Ship Method ID',
      fieldName: 'CarrierId',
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
      header: 'Ship Method Type',
      fieldName: 'CarrierType',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship Method Coverage',
      fieldName: 'CarrierCoverage',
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
    'Ship Method ID',
    'Ship Method',
    'Ship Method Type',
    'Ship Method Coverage',
    'Status'
  ];
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  thumbnailDetails: any;
  isEditcarriercatalog: boolean;
  userContext: any;
  isEditFlag: boolean;
  carriercatalogDataBackup: any[] = []; // Holds the fetched carrier data
  carrierImport: boolean = false;
  costCenterDetails: any;
  xLocationId: any;
  masterEditAccessFlag: any;
  MasterButtonLabel = 'View';
  formSubmitLabel: string;
  constructor(
    private xfservice: ERPSHIPService,
    private zIndexService : ZIndexService,
    private userdata: UserDataService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private cookieService: CookieService,
    private masterAccessData: Location
  ) {}
  
  addCarrierPopUp(): void {
    this.displayDialog = true;
    this.addEmptyServiceRow(); // Ensure there's always one empty row when the dialog is opened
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
    this.carriercatalogdata = this.fb.group({
      CarrierId: [''],
      CarrierName: [''],
      CarrierType: [''],
      CarrierCoverage: [''],
      IsActive: [false],
      CompanyId: [ this.userContext?.CompanyId],
      carrierservices: this.fb.array([]) // Initialize carrierservices here
    });
    const navigation = this.masterAccessData.getState();
    if (navigation && navigation['roleData']) {
      this.masterEditAccessFlag = navigation['roleData'].writeAccess;
    }

    const payload = {
      filters: {
        "locationid": this.xLocationId,
        "companyid": this.userContext?.CompanyId,
        "rowstart": 0,
        "rowend": 50,
      },
    };
    this.xfservice.getMasters(this.ConfigKey, payload).subscribe((data) => {
      this.carriercatalogDataBackup = data.map((item) => item.details);
      if (this.carriercatalogDataBackup) {
        this.carrierservices.clear(); // Clear the FormArray before populating
        this.carriercatalogDataBackup.forEach((item) => {
          const group = this.fb.group({
            ServiceName: [item.ServiceName],
            ServiceCode: [item.ServiceCode],
            ServiceCoverage: [item.ServiceCoverage],
            ConnectionType: [item.ConnectionType],
            IsActive: [item.IsActive],
          });
          this.carriercatalogDataBackup.forEach((item: any) => {
            if(this.masterEditAccessFlag){
              item.buttonItem=this.generateItems(item);
              this.MasterButtonLabel='Edit';
            }
          });
          this.carrierservices.push(group); // Push the new group to the FormArray
          const totalCount=this.carriercatalogDataBackup.length;
          const activeCount = this.carriercatalogDataBackup.filter(item => item.IsActive).length;
          const inactiveCount = this.carriercatalogDataBackup.filter(item => !item.IsActive).length;

          const documentCountList = {
            'totalRecords': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Carrier Catalog',
            buttonName:'Add Carrier',
            splitbuttonName: "Import Carriers",
            documentCountList:documentCountList,
            totalCountLabel: 'Total Carriers',
            splitBtnOptions: [{
              label: 'Import Carrier',
              command: () => {
                this.displayDialog;
              },
            }]
          }
          
        });
        this.isDataLoaded = true; // Data has been loaded
        this.addNewRow();


        // Mark for check after setting isDataLoaded
        this.cdr.detectChanges(); // Manually trigger change detection
      }
    });

  }
  
  // Getter to access carrierservices FormArray
  get carrierservices(): FormArray {
    const services = this.carriercatalogdata.get('carrierservices');
    if (!services) {
      console.error('carrierservices is undefined');
      return this.fb.array([]); // Return an empty FormArray if not found
    }
    return services as FormArray;
  }
  
  
  carrierDetails : any;


  
  carriercatalogSidebar(data){
    console.log(data);
  
    if(data === "Import")
    {
      this.zIndexService.setZIndex(true);
      this.carrierImport = true;
    }
    else{
      this.resetForm()
      this.isEditFlag = false
    this.carriercatalogdata.get('CarrierId').enable();
      this.isEditcarriercatalog=false;
      this.zIndexService.setZIndex(true);
      this.addcarriercatalogFlag=true;
      this.formSubmitLabel = 'Save';
      this.showSidebarOverlay = true;
      console.log(data);
      this.addEmptyServiceRow(); 
    }
  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.zIndexService.setZIndex(false);
    this.addcarriercatalogFlag = false;
  }
  editcarriercatalogSidebar(shipRequest: any) {
    console.log('Edit requested for:', shipRequest);
    this.isEditFlag = true
    this.carriercatalogdata.get('CarrierId').disable();
     this.carrierId = shipRequest.id;
     console.log(this.carrierId);
    // Populate the form with the shipRequest data
    this.carriercatalogdata.patchValue({
      CarrierId: shipRequest.CarrierId,
      CarrierName: shipRequest.CarrierName,
      CarrierType: shipRequest.CarrierType,
      CarrierCoverage: shipRequest.CarrierCoverage,
      IsActive: shipRequest.IsActive,
    });

    // Clear the current services and set the new ones
    const servicesArray = this.carriercatalogdata.get('carrierservices') as FormArray;
    servicesArray.clear();

    shipRequest.carrierservices.forEach(service => {
      servicesArray.push(this.fb.group({
        ServiceName: [service.ServiceName],
        ServiceCode: [service.ServiceCode],
        ServiceCoverage: [service.ServiceCoverage],
        ConnectionType: [service.ConnectionType],
        IsActive: [service.IsActive],
      }));
    });

    // Open the dialog
    this.formSubmitLabel = 'Update'
    this.addcarriercatalogFlag = true;
  }
  
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }
  savecarriercatalog() {
    if (this.validform()) {
     
      this.xfservice.postMasters(this.ConfigKey, this.carriercatalogdata).subscribe(
        (saveResponse) => {
          console.log('Carrier Saved Successfully:', saveResponse);
          this.ngOnInit();
          this.handleSidebarHide();
        },
        (error) => {
          console.error('Error saving carrier:', error);
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      ); 
    }
  }

  editcarriercatalog(){
    if(this.validform()){
      // this.carriercatalogdata.UpdatedDate=new Date();
      // this.carriercatalogdata.UpdatedUser=this.userContext.body.user_id;
      // delete this.carriercatalogdata?.buttonItem;
      this.xfservice.putMasters(this.ConfigKey,this.carriercatalogdata).subscribe(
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
    this.handleSidebarHide()
  }

 
  
receiveData(data:any) {
  this.finalColumns = structuredClone(data);
}


validform(){
 
   return true
}
onRowClick(rowIndex: number): void {
  if (rowIndex === this.carrierservices.length - 1 && this.carrierservices[rowIndex].product) {
    // If it's the last row, add a new row
    this.addNewRow();
  }
}
addNewRow(): void {
  const serviceGroup = this.fb.group({
    ServiceName: [''],
    ServiceCode: [''],
    ServiceCoverage: [''],
    ConnectionType: [''],
    IsActive: [false]
  });
  this.carrierservices.push(serviceGroup);
}
manageRows(index: number): void {
  const product = this.carrierservices.at(index) as FormGroup; // Ensure correct type here
  const ServiceName = product.get('ServiceName')?.value; // Access the product name
  const ServiceCode = product.get('ServiceCode')?.value; // Access the description

  // Check if the row is not empty
  if (ServiceName || ServiceCode) {
    // If the last row is being edited, add a new empty row
    if (index === this.carrierservices.length - 1) {
      this.addServiceRow();
    }
  } else if (index < this.carrierservices.length - 1) {
    // Remove the row if it's empty and not the last one
    this.carrierservices.removeAt(index);
  }
}

setFocus(i) {

}
addServiceRow(): void {
  const serviceGroup = this.fb.group({
    ServiceName: ['', Validators.required],
    ServiceCode: ['', Validators.required],
    ServiceCoverage: ['', Validators.required],
    ConnectionType: ['', Validators.required],
    IsActive: [true]
  });
  this.carrierservices.push(serviceGroup);
}

filterByThumbnail(value){
  // if(value=='totalRecords'){
  //   this.carriercatalogdata=this.carriercatalogDataBackup;

  // }else if(value=="totalActive"){
  //   this.carriercatalogData=this.carriercatalogDataBackup.filter(item => item.IsActive);

  // }else if(value=="totalInactive"){
  //   this.carriercatalogData=this.carriercatalogDataBackup.filter(item => !item.IsActive);
  // }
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
  // this.zIndexService.setZIndex(false);
  setTimeout(() => {
    this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
}, 1500); // 1500 milliseconds = 1.5 seconds
this.carrierImport = false;
}

userDetails : any;

finishImport()
{
  
}

deleteCarrier(carrierService: any): void {
  // Confirm before deleting (optional)

}
showSavedData : any;

carrierId:number;
saveCarrier() {
  const formData = this.carriercatalogdata.value;
  console.log(this.carriercatalogdata.value);
  formData.CarrierId = this.carriercatalogdata.get('CarrierId').value;
// // Filter out services where all fields are empty
const filteredServices = formData.carrierservices
// .filter(service => {
//   return !(
//     !service.ServiceName &&
//     !service.ServiceCode &&
//     !service.ServiceCoverage &&
//     !service.ConnectionType
//   );
// });
if(!this.validateCarrierForm(formData)){
  return
}

// console.log('Filtered Services:', filteredServices);

// // Check if any services are filtered out
// // if (filteredServices.length === 0) {
// //   // this.ngZone.run(() => {
// //   //   this.warningPopup.showWarning('Please enter the Ship Method ID');
// //   // });
// //   if (filteredServices.CarrierId === null) {
// //     this.ngZone.run(() => {
// //       this.warningPopup.showWarning('Please enter the Carrier ID.');
// //     });
// //     return;
// //   }
  
// //   if (!filteredServices.CarrierName) {
// //     this.ngZone.run(() => {
// //       this.warningPopup.showWarning('Please enter the Carrier Name.');
// //     });
// //     return;
// //   }
  
// //   if (!filteredServices.CarrierType) {
// //     this.ngZone.run(() => {
// //       this.warningPopup.showWarning('Please select the Carrier Type.');
// //     });
// //     return;
// //   }
  
// //   if (!filteredServices.CarrierCoverage) {
// //     this.ngZone.run(() => {
// //       this.warningPopup.showWarning('Please select the Carrier Coverage.');
// //     });
// //     return;
// //   }
  
// //   if (filteredServices.carrierservices.length === 0 || 
// //       !filteredServices.carrierservices.some(service => service.IsActive)) {
// //     this.ngZone.run(() => {
// //       this.warningPopup.showWarning('Please add at least one active Carrier Service.');
// //     });
// //     return;
// //   }
  
// //   return;
// // }

// // Initialize an array to hold invalid services
// const invalidServices = [];

// // Check each filtered service
// filteredServices.forEach(service => {
//   console.log('Checking service:', service);
  
//   // Check if the service is completely empty
//   const isCompletelyEmpty = 
//       (!service.ServiceName || service.ServiceName.trim() === "") &&
//       (!service.ServiceCode || service.ServiceCode.trim() === "") &&
//       (service.ServiceCoverage === null || service.ServiceCoverage === "") && 
//       (service.ConnectionType === null || service.ConnectionType === "");

//   // Check for partial data where at least one required field is filled but not all required fields are filled
//   const hasPartialData = 
//       (service.ServiceName && service.ServiceName.trim() !== "" && 
//         (!service.ServiceCode || service.ServiceCode.trim() === "") || 
//         !service.ServiceCoverage || 
//         !service.ConnectionType) ||
      
//       (service.ServiceCode && service.ServiceCode.trim() !== "" && 
//         (!service.ServiceName || 
//         !service.ServiceCoverage || 
//         !service.ConnectionType)) ||
      
//       (service.ServiceCoverage && 
//         (!service.ServiceName || !service.ServiceCode || 
//         !service.ConnectionType)) ||
      
//       (service.ConnectionType && 
//         (!service.ServiceName || !service.ServiceCode || 
//         !service.ServiceCoverage));

//   console.log('Is service completely empty?', isCompletelyEmpty);
//   console.log('Does service have partial data?', hasPartialData);

//   // If the service is either completely empty or has partial data, add it to the invalid services list
//   if (isCompletelyEmpty || hasPartialData) {
//       invalidServices.push(service);
//   }
// });

// // Determine if there are any invalid services
// const hasInvalidServices = invalidServices.length > 0;

// // Log the result
// console.log('Invalid services found:', hasInvalidServices);
// console.log('List of invalid services:', invalidServices);

// // Combine results
// if (invalidServices.length > 0 || hasInvalidServices) {
//   this.warningPopup.showWarning('Please fill the details');
//   return;
//   console.error('Validation Error: Invalid data found.', {
   
//   });
// }
  // Prepare the data to save, appending the id for updates
  const carrierDataToSave = {
    ...formData,
    carrierservices: filteredServices, // Only save filtered valid services
    ...(formData.CarrierId && { id: this.carrierId }) // Add the id only if CarrierId exists
  };

  // Log the payload to check if it is correct
  console.log('Payload to save:', carrierDataToSave);

  // Determine whether to use POST or PUT based on the existence of CarrierId
 // const apiCall = formData.CarrierId ? this.xfservice.putMasters(this.ConfigKey, carrierDataToSave) : this.xfservice.postMasters(this.ConfigKey, carrierDataToSave);
 const apiCall = this.carrierId ? this.xfservice.putMasters(this.ConfigKey, carrierDataToSave) : this.xfservice.postMasters(this.ConfigKey, carrierDataToSave);
  // Post the data to the appropriate service
  apiCall.subscribe(
    (response) => {
      console.log('Carrier Saved Successfully:', response);
      this.handleSidebarHide();  // Close the sidebar without reinitializing the component
      this.displayDialog = false;  // Close the dialog
      this.resetForm();  // Reset the form fields manually if needed
      this.ngOnInit();  // Reinitialize data if needed
      this.carrierId = null;
      this.carrierservices.clear();
    
    },
    (error) => {
      console.error('Error saving carrier:', error);
      this.warningPopup.showWarning(error?.error?.message || error?.error);
      // Handle error, e.g., show a toast or popup
    }
  );
}

validateAndShowWarnings(filteredServices: any[]) {
  // Define required fields for the main object
  const mainObjectFields = [
    { field: 'CarrierId', label: 'Carrier ID' },
    { field: 'CarrierName', label: 'Carrier Name' },
    { field: 'CarrierType', label: 'Carrier Type' },
    { field: 'CarrierCoverage', label: 'Carrier Coverage' },
    { field: 'IsActive', label: 'Active Status' }
  ];

  // Validate main object fields
  // for (const { field, label } of mainObjectFields) {
  //   if (!this.mainObject[field]) { // assuming 'mainObject' is the object being validated
  //     this.showWarning(`${label} is required`);
  //     return;
  //   }
  // }

  // Validate each service in filteredServices array
  for (const service of filteredServices) {
    if (!service.ServiceName) {
      this.showWarning('Service Name is required');
      return;
    }
    if (!service.ServiceCode) {
      this.showWarning('Service Code is required');
      return;
    }
    if (service.ServiceCoverage === null) {
      this.showWarning('Service Coverage is required');
      return;
    }
    if (service.ConnectionType === null) {
      this.showWarning('Connection Type is required');
      return;
    }
  }
}

showWarning(message: string) {
  this.ngZone.run(() => {
    this.warningPopup.showWarning(message);
  });
}

removeService(index: number): void {
  // Ensure there is at least one empty row remaining
  this.confirmPopup.showConfirm(
    'Are you sure you want to delete this record?',
    ()=>{
      if (this.carrierservices.length > 1) {
        this.carrierservices.removeAt(index);
      } else {
        // If the last service is being removed, clear the fields to keep an empty row
        const emptyGroup = this.fb.group({
          ServiceName: [''],
          ServiceCode: [''],
          ServiceCoverage: [null],
          ConnectionType: [null],
          IsActive: [false],
        });
        this.carrierservices.setControl(index, emptyGroup); // Replace with empty group
      }
    },
    ()=>{

    }
  )
 
}


  
resetForm() {
  this.carriercatalogdata.reset();  // This resets the form fields without reinitializing the component
  this.carrierservices.clear();  // Clear any FormArray if you are using it
}

addEmptyServiceRow(): void {
  console.log("In Empty Row:", this.carriercatalogDataBackup);

  // Check if any row is empty
  const emptyRowExists = this.carrierservices.controls.some((control) => {
    const service = control.value;
    return !service.ServiceName && !service.ServiceCode && !service.ServiceCoverage && !service.ConnectionType;
  });

  console.log('Does an empty row exist?', emptyRowExists); // Log result of the check

  // Only add an empty row if none exist
  if (!emptyRowExists) {
    console.log('Adding empty service row');
    const emptyGroup = this.fb.group({
      ServiceName: [''],
      ServiceCode: [''],
      ServiceCoverage: [null],
      ConnectionType: [null],
      IsActive: [false],
    });
    
    // Add the empty group to the FormArray
    this.carrierservices.push(emptyGroup);

    // Filter the FormArray controls directly if needed
    const filterData = this.carrierservices.controls.filter(control => {
      const service = control.value;
      return service.ServiceName === ""; // Adjust based on your requirement
    });

    // Clear the FormArray if you need to keep only the filtered services
    this.carrierservices.clear(); // Clear existing controls
    filterData.forEach(control => this.carrierservices.push(control)); // Add filtered controls back if needed
  } else {
    // Filter the FormArray controls directly if needed
    const filterData = this.carrierservices.controls.filter(control => {
      const service = control.value;
      return service.ServiceName === ""; // Adjust based on your requirement
    });

    // Clear the FormArray if you need to keep only the filtered services
    this.carrierservices.clear(); // Clear existing controls
    filterData.forEach(control => this.carrierservices.push(control)); // Add filtered controls back if needed
  }
}

closeDialog(){
  this.zIndexService.setZIndex(false);
  this.addcarriercatalogFlag = false;
  this.showSidebarOverlay = false;
  this.carrierservices.controls=[];
  this.carrierId = null;
  this.addNewRow();
}

validateCarrierForm(formData){
  if (!formData.CarrierId) {
    this.warningPopup.showWarning('Ship Method Id is required');
    return false
  }
  else if (!formData.CarrierName) {
    this.warningPopup.showWarning('Ship Method is required');
    return false
  }
  else if (!formData.CarrierType) {
    this.warningPopup.showWarning('Ship Method Type is required');
    return false
  }
  else if (!formData.CarrierCoverage) {
    this.warningPopup.showWarning('Ship Method Coverage is required');
    return false
  }
  return true
}

}
