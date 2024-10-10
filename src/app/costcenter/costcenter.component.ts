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
  page: number = 0; // Current page index
  displayDialog: boolean = false;
  searchQuery: string = '';
  selectedColumns: any[] = [];
  scrollHeight = '400px';

  displayColumnPopup: boolean = false;
  addCostCenterFlag:boolean=false;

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
      header: 'Phone',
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
    'Phone',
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
  locations: any;
  xLocationName: any;

  constructor(
    private xfservice: ERPSHIPService,
    private userdata: UserDataService,
    private zIndexService : ZIndexService,


  ) {

    this.xfservice.getLocationMasterData().subscribe((data) => {
      this.locationMasterData = data;
      this.xLocationId=this.locationMasterData.xLocationId
      this.locations = Object.assign(this.locationMasterData['location']);
      this.onLocationChange(this.xLocationId)
    });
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
   // this.locationData = this.storageService.getItem('data');

    // Call the service method to post the column conf
    this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
      this.costCenterDataBackup = data.map(item=> item.details)
      if(this.costCenterDataBackup != undefined)
        {
      
          this.costCenterDataBackup.forEach((item: any) => {
              item.buttonItem=this.generateItems(item)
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
            Title:'Cost Centers',
            buttonName:'Add Cost Center',
            documentCountList:documentCountList,
            totalCountLabel: 'Total Cost Centers'
          }
          this.isDataLoaded = true;
          this.costCenterData=this.costCenterDataBackup
        }
    });
  }
  costCenterSidebar(){
    this.isEditFlag=false
    this.zIndexService.setZIndex(true);
    this.resetForm()
    this.addCostCenterFlag=true;
    this.showSidebarOverlay = true;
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
    this.costCenterFormData=data;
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
this.costCenterFormData={
  "LocationId": this.xLocationId,
  "LocationName": this.xLocationName,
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
    this.warningPopup.showWarning('Cost Center Code is required');
    return false
  }
  else if(!this.costCenterFormData.description){
    this.warningPopup.showWarning('Cost Center Description is required');
    return false
  }
  else if(!this.costCenterFormData.CostCenterName){
    this.warningPopup.showWarning('Cost Center Name is required');
    return false
  } else if(!this.costCenterFormData.managername){
    this.warningPopup.showWarning('Manager Name is required');
    return false

  }  else if(!this.costCenterFormData.manageremail){
    this.warningPopup.showWarning('Manager Email is required');
    return false

  } else if(!this.costCenterFormData.Phone){
    this.warningPopup.showWarning('Phone is required');
    return false

  } else if(!this.costCenterFormData.AccountNo){
    this.warningPopup.showWarning('Account No is required');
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

onLocationChange(value) {
  const selectedLocation = this.locations.find(location => location.LocationId === value);
  if (selectedLocation) {
    this.costCenterFormData.LocationName = selectedLocation.LocationName;
    this.xLocationName = selectedLocation.LocationName;
  } else {
    this.costCenterFormData.LocationName = null; 
  }
}
  
}
