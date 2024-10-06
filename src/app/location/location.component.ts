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
interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-location',
  templateUrl: './location.component.html',
  styleUrl: './location.component.scss'
})
export class LocationComponent {
  locationdata:any;
  ConfigKey='location'
  locationName: string = '';
  
  routingGuide: boolean = false;
  addressValidation: boolean = false;

  states = [{ label: 'CA', value: 'CA' }, { label: 'NY', value: 'NY' }];
  countries = [{ label: 'USA', value: 'USA' }, { label: 'Canada', value: 'Canada' }];
  weightUnits = [{ label: 'KGS', value: 'KGS' }, { label: 'LBS', value: 'LBS' }];
  currencies = [{ label: 'USD', value: 'USD' }, { label: 'EUR', value: 'EUR' }];
  dimensionUnits = [{ label: 'CM', value: 'CM' }, { label: 'IN', value: 'IN' }];

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;


  first = 0;
  rows = 50;
  isDataLoaded: boolean = false;
  passingid: any = '';
  items: any[] = [];
  totalRecords = 0;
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
  addLocationFlag:boolean=false;

  columns = [
    {
      header: 'Location ID',
      fieldName: 'LocationId',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Location Name',
      fieldName: 'LocationName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Contact Name',
      fieldName: 'Contact',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Address Line 1',
      fieldName: 'AddressLine1',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Address Line 2',
      fieldName: 'AddressLine2',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Email',
      fieldName: 'Email',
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
      header: 'State',
      fieldName: 'State',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'City',
      fieldName: 'City',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Country',
      fieldName: 'Country',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    
    {
      header: 'ZipCode',
      fieldName: 'ZipCode',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, 
    {
      header: 'Currency',
      fieldName: 'Currency',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Dimension Units',
      fieldName: 'dimensionunit',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Weight Units',
      fieldName: 'weightunit',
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
    'Location ID',
    'Location Name',
    'Contact Name',
    'Email',
    'City',
    'State',
    'Country',
    'Status'
  ];
  cancelProgress: any;
  shippedProgress: any;
  openProgress: any;
  showSidebarOverlay: boolean = false;
  displayedLocation: any;
  filteredColumns: any;
  finalColumns: any;
  thumbnailDetails: any;
  isEditLocation: boolean;
  userContext: any;
  locationDataBackup: any;
  constructor(
    private xfservice: ERPSHIPService,
    private columnConfigService: ColumnConfigService,
    private zIndexService : ZIndexService,
    private userdata: UserDataService,


  ) {
    this.xfservice.getLocationMasterData().subscribe((data) => {

      this.countries = data.countrylist;});

  }
  
  
  delete(data) {
    debugger
    this.xfservice.deleteMasterLocation(this.ConfigKey,data.id).subscribe((data) => {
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

 
  countVisibleTrue: number = 0;
  locationData : any;
  openRecordsCount
  cancelledRecordsCount
  shippedRecordsCount
  documentCountList :any;
  ngOnInit(): void {
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.resetForm()
   // this.locationData = this.storageService.getItem('data');

    // Call the service method to post the column conf
    this.xfservice.getMasterLocation(this.ConfigKey).subscribe((data) => {
      this.locationDataBackup = data.map(item=> item.details)
      if(this.locationDataBackup != undefined)
        {
      
          this.locationDataBackup.forEach((item: any) => {
              item.buttonItem=this.generateItems(item)
          });
          const totalCount=this.locationDataBackup.length;
          const activeCount = this.locationDataBackup.filter(item => item.IsActive).length;
          const inactiveCount = this.locationDataBackup.filter(item => !item.IsActive).length;

          const documentCountList = {
            'totalLocation': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Total ship from Locations',
            buttonName:'Add Location',
            documentCountList:documentCountList,
            totalCountLabel: 'Locations'

          }
          this.isDataLoaded = true;
          this.locationData=this.locationDataBackup
        }
    });
  }

  statusProgressBarClick(){}
  locationSidebar(){
    this.resetForm()
    this.isEditLocation=false;
    this.zIndexService.setZIndex(true);
    this.addLocationFlag=true;
    this.showSidebarOverlay = true;
  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.zIndexService.setZIndex(false);
    this.addLocationFlag = false;
  }
  editLocationSidebar(data){
    this.locationSidebar()
    this.locationdata=data;
    this.isEditLocation=true;
  }
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  saveLocation(){
    if(this.validform()){
      this.xfservice.postMasterLocation(this.ConfigKey,this.locationdata).subscribe(
        (response) => {
          
          this.ngOnInit()
          this. handleSidebarHide()
        },
        (error) => {
  
        }
      );
    }
  
  }


  editLocation(){
    if(this.validform()){
      this.locationdata.UpdatedDate=new Date();
      this.locationdata.UpdatedUser=this.userContext.body.user_id;
      delete this.locationdata?.buttonItem;
      this.xfservice.putMasterLocation(this.ConfigKey,this.locationdata).subscribe(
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
this.locationdata={
  "id": "",
  "City": null,
  "Email": null,
  "Phone": null,
  "State": null,
  "Contact": null,
  "Country": null,
  "ZipCode": null,
  "IsActive": true,
  "LocationId": null,
  "weightunit": "LBS",
  "AddressLine1": null,
  "AddressLine2": null,
  "LocationName": null,
  "dimensionunit": "IN",
  "DeleteLocation": false,
  "shipFromTax":null,
  "mailRoomPhone":null,
  "mailRoomEmail":null,
  "mailRoomContact":null,
  "routingGudie":false,
  "addressValidation":false,
  "BPS":false,
  "CreatedUser":  this.userContext.body.user_id,
  "UpdatedUser":  this.userContext.body.user_id,
  "CreatedDate":new Date(),
  "UpdatedDate":new Date(),
}
}

validform(){
  if(!this.locationdata.LocationId){
    this.warningPopup.showWarning('Location Id is required');
    return false
  }
  else if(!this.locationdata.LocationName){
    this.warningPopup.showWarning('Location Name is required');
    return false
  }
  else if(!this.locationdata.Phone){
    this.warningPopup.showWarning('Phone is required');
    return false
  } else if(!this.locationdata.Email){
    this.warningPopup.showWarning('Email is required');
    return false

  }
  else if(!this.locationdata.Contact){
    this.warningPopup.showWarning('Contact Name is required');
    return false
  }
  else if(!this.locationdata.AddressLine1){
    this.warningPopup.showWarning('Address Line1 is required');
    return false
  }
  else if(!this.locationdata.AddressLine2){
    this.warningPopup.showWarning('Address Line2 is required');
    return false
  }
  else if(!this.locationdata.ZipCode){
    this.warningPopup.showWarning('Zip Code is required');
    return false
  }
  else if(!this.locationdata.City){
    this.warningPopup.showWarning('City is required');
    return false
  }
  else if(!this.locationdata.State){
    this.warningPopup.showWarning('State is required');
    return false
  }
  else if(!this.locationdata.Country){
    this.warningPopup.showWarning('Country is required');
    return false
  }
  else if(!this.locationdata.weightunit){
    this.warningPopup.showWarning('Weight Unit is required');
    return false
  }
  else if(!this.locationdata.dimensionunit){
    this.warningPopup.showWarning('Dimension Unit is required');
    return false
  }
   return true
}

filterByThumbnail(value){
  if(value=="totalLocation"){
    this.locationData=this.locationDataBackup;

  }else if(value=="totalActive"){
    this.locationData=this.locationDataBackup.filter(item => item.IsActive);

  }else if(value=="totalInactive"){
    this.locationData=this.locationDataBackup.filter(item => !item.IsActive);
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
  
}
