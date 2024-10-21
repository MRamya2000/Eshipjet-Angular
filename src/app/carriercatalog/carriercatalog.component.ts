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

interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-carriercatalog',
  templateUrl: './carriercatalog.component.html',
  styleUrl: './carriercatalog.component.scss'
})
export class CarrierCatalogComponent {
  carriercatalogdata:any;
  ConfigKey='carriercatalog'
  carriercatalogName: string = '';
  displayDialog: boolean = false;
  displayDialogbox: boolean = false;
  carrierservices: any[] = [];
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
  carriercatalogData : any;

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
  carriercatalogDataBackup: any;
  constructor(
    private xfservice: ERPSHIPService,
    private zIndexService : ZIndexService,
    private userdata: UserDataService,
  ) {
    

  }
  
  addCarrierPopUp(): void {
    this.displayDialog = true;
    this.addNewRow();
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
    this.resetForm()
   // this.carriercatalogData = this.storageService.getItem('data');

    // Call the service method to post the column conf
    this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
      this.carriercatalogDataBackup = data.map(item=> item.details)
      if(this.carriercatalogDataBackup != undefined)
        {
      
          this.carriercatalogDataBackup.forEach((item: any) => {
              item.buttonItem=this.generateItems(item)
          });
          const totalCount=this.carriercatalogDataBackup.length;
          const activeCount = this.carriercatalogDataBackup.filter(item => item.IsActive).length;
          const inactiveCount = this.carriercatalogDataBackup.filter(item => !item.IsActive).length;

          const documentCountList = {
            'totalRecords': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Carrier Catalogs',
            buttonName:'Add Carrier',
            splitbuttonName: "Add Carrier",
            documentCountList:documentCountList,
            totalCountLabel: 'Total Carrier Catalogs'

          }
          this.isDataLoaded = true;
          this.carriercatalogData=this.carriercatalogDataBackup
        }
    });
  }

  carriercatalogSidebar(data){
  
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
      this.carriercatalogdata.UpdatedDate=new Date();
      this.carriercatalogdata.UpdatedUser=this.userContext.body.user_id;
      delete this.carriercatalogdata?.buttonItem;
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

resetForm(){
this.carriercatalogdata={
  "id": "",
  "CarrierId": null,
  "CarrierName": null,
  "CarrierType": null,
  "CarrierCoverage": null,
  "IsActive": true,
  "carrierservices":this.carrierservices,
  "CreatedUser":  this.userContext.body.user_id,
  "UpdatedUser":  this.userContext.body.user_id,
  "CreatedDate":new Date(),
  "UpdatedDate":new Date(),
}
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
  const newRow = {
    sno: this.carrierservices.length + 1, // Automatically increment S.No
    ServiceName: '',
    ServiceCode: '',
    ServiceCoverage: '',
    ConnectionType: '',
    IsActive: false
  };
  this.carrierservices.push(newRow);
}
manageRows(index: number): void {
  const product = this.carrierservices[index]; // Access the product object
  const ServiceName = product.ServiceName;  // Access the product name
  const ServiceCode = product.ServiceCode; // Access the description

  // Check if the row is not empty
  if (ServiceName || ServiceCode) {
    // If the last row is being edited, add a new empty row
    if (index === this.carrierservices.length - 1) {
      this.addServiceRow();
    }
  } else if (index < this.carrierservices.length - 1) {
    // Remove the row if it's empty and not the last one
    this.carrierservices.splice(index, 1);
  }

}
setFocus(i) {

}
addServiceRow(): void {
  const newService = {
    ServiceName: '',
    ServiceCode: '',
    ServiceCoverage: '',
    ConnectionType: '',
    isDG: false,
  };
  this.carrierservices.push(newService);
}

filterByThumbnail(value){
  if(value=='totalRecords'){
    this.carriercatalogData=this.carriercatalogDataBackup;

  }else if(value=="totalActive"){
    this.carriercatalogData=this.carriercatalogDataBackup.filter(item => item.IsActive);

  }else if(value=="totalInactive"){
    this.carriercatalogData=this.carriercatalogDataBackup.filter(item => !item.IsActive);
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
  // this.zIndexService.setZIndex(false);
  setTimeout(() => {
    this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
}, 1500); // 1500 milliseconds = 1.5 seconds

}

userDetails : any;

finishImport()
{
  
}
  
}
