import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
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
    { label: 'Parcel', value: 'Parcel' }
    , { label: 'LTL', value: 'LTL' }
    , { label: 'TL', value: 'TL' }
    , { label: 'FTL', value: 'FTL' }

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
  ];

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;

  isDataLoaded: boolean = false;

  Carrier: any;
  user: any;
  scrollHeight = '400px';

  addcarriercatalogFlag:boolean=false;
  carriercatalogdata: FormGroup; // A single FormGroup for a carrier catalog
  columns = [
    {
      header: 'Carrier ID',
      fieldName: 'CarrierId',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Carrier Name',
      fieldName: 'CarrierName',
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
      header: 'Carrier Coverage',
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
    'Carrier ID',
    'Carrier Name',
    'Carrier Type',
    'Carrier Coverage',
    'Status'
  ];
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  thumbnailDetails: any;
  isEditcarriercatalog: boolean;
  userContext: any;
  carriercatalogDataBackup: any[] = []; // Holds the fetched carrier data
  constructor(
    private xfservice: ERPSHIPService,
    private zIndexService : ZIndexService,
    private userdata: UserDataService,
    private fb: FormBuilder
  ) {
    this.carriercatalogdata = this.fb.group({
      CarrierId: [''],
      CarrierName: [''],
      CarrierType: [''],
      CarrierCoverage: [''],
      IsActive: [false],
      carrierservices: this.fb.array([]) // Initialize carrierservices here
    });
  }
  
  addCarrierPopUp(): void {
    this.displayDialog = true;
   // this.addNewRow();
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
    this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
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
          this.carrierservices.push(group); // Push the new group to the FormArray
        });
        this.isDataLoaded = true; // Data has been loaded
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
  
  

  carriercatalogSidebar(data){
    console.log(data);
  
    if(data === "Import")
    {
      this.zIndexService.setZIndex(true);
    }
    else{
      this.resetForm()
      this.isEditcarriercatalog=false;
      this.zIndexService.setZIndex(true);
      this.addcarriercatalogFlag=true;
      this.showSidebarOverlay = true;
      console.log(data);
    }
  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.zIndexService.setZIndex(false);
    this.addcarriercatalogFlag = false;
  }
  editcarriercatalogSidebar(data){
    this.carriercatalogSidebar('Add')
    this.carriercatalogdata=data;
    this.isEditcarriercatalog=true;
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
  
        }
      );
    }
   
  }
  cancelSidebar(){
    this. handleSidebarHide()

  }

 
  
receiveData(data:any) {
  this.finalColumns = data;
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
  //   this.carriercatalogData=this.carriercatalogDataBackup;

  // }else if(value=="totalActive"){
  //   this.carriercatalogData=this.carriercatalogDataBackup.filter(item => item.IsActive);

  // }else if(value=="totalInactive"){
  //   this.carriercatalogData=this.carriercatalogDataBackup.filter(item => !item.IsActive);
  // }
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

}

userDetails : any;

finishImport()
{
  
}

deleteCarrier(carrierService: any): void {
  // Confirm before deleting (optional)

}
showSavedData : any;


saveCarrier() {
  const formData = this.carriercatalogdata.value;

  // Filter out services where all fields are empty
  const filteredServices = formData.carrierservices.filter(service => {
    return !(
      !service.ServiceName &&
      !service.ServiceCode &&
      !service.ServiceCoverage &&
      !service.ConnectionType
    );
  });

  // Validate each service - if any field is filled, all other fields must be filled
  const invalidServices = filteredServices.some(service => {
    const hasPartialData =
      (service.ServiceName && (!service.ServiceCode || !service.ServiceCoverage || !service.ConnectionType)) ||
      (service.ServiceCode && (!service.ServiceName || !service.ServiceCoverage || !service.ConnectionType)) ||
      (service.ServiceCoverage && (!service.ServiceName || !service.ServiceCode || !service.ConnectionType)) ||
      (service.ConnectionType && (!service.ServiceName || !service.ServiceCode || !service.ServiceCoverage));

    return hasPartialData;
  });

  if (invalidServices) {
    console.error('All fields must be filled for each service');
    // Show error toast or popup here
    return;
  }

  // Now you can log or save the valid form data
  const carrierDataToSave = {
    ...formData,
    carrierservices: filteredServices // Only save filtered valid services
  };

  this.xfservice.postMasters(this.ConfigKey, carrierDataToSave).subscribe(
    (saveResponse) => {
      console.log('Carrier Saved Successfully:', saveResponse);
      this.handleSidebarHide();  // Close the sidebar without reinitializing the component
      this.displayDialog = false;  // Close the dialog
      this.resetForm();  // Reset the form fields manually if needed
      this.ngOnInit();
    },
    (error) => {
      console.error('Error saving carrier:', error);
    }
  );
}

removeService(index: number): void {
  this.carrierservices.removeAt(index);
}
  
resetForm() {
  this.carriercatalogdata.reset();  // This resets the form fields without reinitializing the component
  this.carrierservices.clear();  // Clear any FormArray if you are using it
}
}
