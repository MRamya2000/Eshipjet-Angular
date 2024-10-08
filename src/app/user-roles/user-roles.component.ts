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
interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-user-roles',
  templateUrl: './user-roles.component.html',
  styleUrl: './user-roles.component.scss'
})
export class UserRolesComponent implements OnInit {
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

  addRoleFlag:boolean=false;

  columns = [
    {
      header: 'Location Id',
      fieldName: 'LocationId',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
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
      header: 'Role Code',
      fieldName: 'RoleName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Role Description',
      fieldName: 'RoleDescription',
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
    'Location Id',
    'Location Name',
    'Role Code',
    'Role Description',
    'Status'
  ];
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  Original_LocationMasterData: any;
  locationMasterData: any;
  locations: any;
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

  ) {

    this.masterList= masterList;
    this.moduleList= moduleList;
    this.xfservice.getLocationMasterData().subscribe((data) => {
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      this.locationMasterData = data;
      this.xLocationId=this.locationMasterData.xLocationId
      this.locations = Object.assign(this.locationMasterData['location']);
      this.onLocationChange(this.xLocationId)
    });
    
  }
   
  ngOnInit(): void {

    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.resetForm()

    this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
      
      this.roleDataBackup = data.map(item=> item.details)
      console.log(this.roleDataBackup)
      if(this.roleDataBackup != undefined)
        {
      
          this.roleDataBackup.forEach((item: any) => {
              item.buttonItem=this.generateItems(item)
          });
          const totalCount=this.roleDataBackup.length;
          const activeCount = this.roleDataBackup.filter(item => item.IsActive).length;
          const inactiveCount = this.roleDataBackup.filter(item => !item.IsActive).length;

          const documentCountList = {
            'totalLocation': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Total ship from Role',
            buttonName:'Add Role',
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

  RoleSidebar(){
    this.isEditFlag=false
    this.zIndexService.setZIndex(true);
    this.resetForm()
    this.addRoleFlag=true;
    this.showSidebarOverlay = true;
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
    this.roleFormData=data;
  }
  
  save(){
    console.log(this.roleFormData)
    if(this.validform()){
      this.xfservice.postMasters(this.ConfigKey,this.roleFormData).subscribe(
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
    this.finalColumns = data;
  }
  
  resetForm(){
    this.roleFormData={
      "LocationId": this.xLocationId,
      "LocationName": "",
      "RoleName": "",
      "RoleDescription": "",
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
    this.warningPopup.showWarning('Location Id is required');
    return false
  }
  else if(!this.roleFormData.LocationName){
    this.warningPopup.showWarning('Location Name is required');
    return false
  }
  else if(!this.roleFormData.RoleName){
    this.warningPopup.showWarning('Role Code is required');
    return false
  } else if(!this.roleFormData.RoleDescription){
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
  if(value=="totalLocation"){
    this.roleData=this.roleDataBackup;

  }else if(value=="totalActive"){
    this.roleData=this.roleDataBackup.filter(item => item.IsActive);

  }else if(value=="totalInactive"){
    this.roleData=this.roleDataBackup.filter(item => !item.IsActive);
  }
}

onLocationChange(value) {
  const selectedLocation = this.locations.find(location => location.LocationId === value);
  if (selectedLocation) {
    this.roleFormData.LocationName = selectedLocation.LocationName;
  } else {
    this.roleFormData.LocationName = null; 
  }
}


}
