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
  selector: 'app-address-book',
  templateUrl: './address-book.component.html',
  styleUrl: './address-book.component.scss'
})
export class AddressBookComponent {

  formData:any;
  ConfigKey='addressbook'  
  routingGuide: boolean = false;
  addressValidation: boolean = false;

  countries: any;
  
  addressType = [{ label: 'Residencial', value: 'Residencial' }, { label: 'Commercial', value: 'Commercial' }];

  addressCategoryOptions = [{ label: 'Billing Address', value: 'Billing Address' },
    { label: 'Shipping Address', value: 'Shipping Address' },
    { label: 'Registered Address', value: 'Registered Address' },
    { label: 'Warehouse Address', value: 'Warehouse Address' },
    { label: 'Return Address', value: 'Return Address' },
    { label: 'Pickup Address', value: 'Pickup Address' },
    { label: 'Physical Address', value: 'Physical Address' },
    { label: 'Mailing Address', value: 'Mailing Address' },
    { label: 'Delivery Address', value: 'Delivery Address' },
    { label: 'Alternate Address', value: 'Alternate Address' },
    { label: 'Contact Address', value: 'Contact Address' },
    { label: 'Corporate Address', value: 'Corporate Address' },
    { label: 'Service Address', value: 'Service Address' },
    ];



  

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;

 locationName:any;
 
  isDataLoaded: boolean = false;
 
  shipToDate: any;
  shipFromDate:any;

  Carrier: any;
  costCenter: any;
  user: any;
  Status: any;
  feederSystemOptions = [];
 
  scrollHeight = '400px';

  displayColumnPopup: boolean = false;
  addFlag:boolean=false;

  columns = [
    {
      header: 'Company',
      fieldName: 'COMPANY',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Contact',
      fieldName: 'CONTACT',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Address Line1',
      fieldName: 'ADDRESS_LINE1',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Address Line2',
      fieldName: 'ADDRESS_LINE2',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Address Line3',
      fieldName: 'AddressLine3',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'City',
      fieldName: 'CITY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'State',
      fieldName: 'STATE',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'ZipCode',
      fieldName: 'ZIPCODE',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Country',
      fieldName: 'COUNTRY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Phone',
      fieldName: 'PHONE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Email',
      fieldName: 'EMAIL',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    
    {
      header: 'IsActive',
      fieldName: 'IsActive',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, 
    {
      header: 'Address Category',
      fieldName: 'AddressCategory',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Address Type',
      fieldName: 'AddressType',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Cost Center',
      fieldName: 'CostCenter',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Locker Number',
      fieldName: 'LockerNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }
    ,
    {
      header: 'Locker Access Code',
      fieldName: 'LockerAccessCode',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }
    ,
    {
      header: 'Building Number',
      fieldName: 'BuildingNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }
    ,
    {
      header: 'Floor Number',
      fieldName: 'FloorNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Mail Stop',
      fieldName: 'MailStop',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'RFID Tag',
      fieldName: 'RFIDTag',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Time Zone',
      fieldName: 'TimeZone',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'Status',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    }
  ];
  
  postColumns: any[] = [];
  mandatoryColumns = [
    "Company",
    "Contact",
    "Address Line1",
    "Address Line2",
    "Address Line3",
    "City",
    "State",
    "ZipCode",
    "Country",
    "Phone",
    "Email",
    "IsActive",
    "Address Category",
    "Address Type",
    "Cost Center",
    "Locker Number",
    "Locker Access Code",
    "Building Number",
    "Floor Number",
    "Mail Stop",
    "RFID Tag",
    "Time Zone",
    'Status'
  ];
 
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  thumbnailDetails: any;
  isEditFlag: boolean;
  userContext: any;
  dataBackup: any;
  costCenterOptions: any;
  constructor(
    private xfservice: ERPSHIPService,
    private zIndexService : ZIndexService,
    private userdata: UserDataService,


  ) {
    this.xfservice.getLocationMasterData().subscribe((data) => {
      this.countries = data.countrylist;
      this.costCenterOptions=data.costcenter;
    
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

 
  countVisibleTrue: number = 0;
  arrayData : any;
  openRecordsCount
  cancelledRecordsCount
  shippedRecordsCount
  documentCountList :any;
  ngOnInit(): void {
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.resetForm()
   // this.arrayData = this.storageService.getItem('data');

    // Call the service method to post the column conf
    this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
      this.dataBackup = data.map(item=> item.details)
      if(this.dataBackup != undefined)
        {
      
          this.dataBackup.forEach((item: any) => {
              item.buttonItem=this.generateItems(item)
          });
          const totalCount=this.dataBackup.length;
          const activeCount = this.dataBackup.filter(item => item.IsActive).length;
          const inactiveCount = this.dataBackup.filter(item => !item.IsActive).length;

          const documentCountList = {
            'totalLocation': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Total ship from Address Book',
            buttonName:'Add Address Book',
            documentCountList:documentCountList,
            totalCountLabel: 'Address Books'

          }
          this.isDataLoaded = true;
          this.arrayData=this.dataBackup
        }
    });
  }

  AddSidebar(){
    this.resetForm()
    this.isEditFlag=false;
    this.zIndexService.setZIndex(true);
    this.addFlag=true;
    this.showSidebarOverlay = true;
  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.zIndexService.setZIndex(false);
    this.addFlag = false;
  }
  editSidebar(data){
    this.AddSidebar()
    this.formData=data;
    this.isEditFlag=true;
  }
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  save(){
    if(this.validform()){
      this.xfservice.postMasters(this.ConfigKey,this.formData).subscribe(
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
      this.formData.UpdatedDate=new Date();
      this.formData.UpdatedUser=this.userContext.body.user_id;
      delete this.formData?.buttonItem;
      this.xfservice.putMasters(this.ConfigKey,this.formData).subscribe(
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
  this.formData=  {
      "COMPANY": null,
      "CONTACT": null,
      "ADDRESS_LINE1": null,
      "ADDRESS_LINE2": null,
      "CITY": null,
      "STATE": null,
      "ZIPCODE": null,
      "COUNTRY": null,
      "PHONE": null,
      "EMAIL": null,
      "IsActive": true,
      "AddressLine3": null,
			"AddressCategory": null,
			"AddressType": null,
			"CostCenter": null,
			"LockerNumber": null,
			"LockerLocation": null,
			"LockerAccessCode": null,
			"BuildingNumber": null,
			"FloorNumber": null,
			"MailStop": null,
			"RFIDTag": null,
			"TimeZone": null,
      "Status": true,
      "CreatedUser":  this.userContext.body.user_id,
      "UpdatedUser":  this.userContext.body.user_id,
      "CreatedDate":new Date(),
      "UpdatedDate":new Date(),
    }
}

validform(){
  if(!this.formData.COMPANY){
    this.warningPopup.showWarning('Company is required');
    return false
  }
  else if(!this.formData.CONTACT){
    this.warningPopup.showWarning('Contact is required');
    return false
  }
  else if(!this.formData.PHONE){
    this.warningPopup.showWarning('Phone is required');
    return false
  } else if(!this.formData.EMAIL){
    this.warningPopup.showWarning('Email is required');
    return false

  }
  else if(!this.formData.ADDRESS_LINE1){
    this.warningPopup.showWarning('Address Line1 is required');
    return false
  }
  else if(!this.formData.ADDRESS_LINE2){
    this.warningPopup.showWarning('Address Line2 is required');
    return false
  }
  else if(!this.formData.AddressLine3){
    this.warningPopup.showWarning('Address Line3 is required');
    return false
  }
  else if(!this.formData.CITY){
    this.warningPopup.showWarning('City is required');
    return false
  }
  else if(!this.formData.STATE){
    this.warningPopup.showWarning('State is required');
    return false
  }
  else if(!this.formData.ZIPCODE){
    this.warningPopup.showWarning('ZipCode is required');
    return false
  }
  else if(!this.formData.COUNTRY){
    this.warningPopup.showWarning('Country is required');
    return false
  }
  else if(!this.formData.AddressCategory){
    this.warningPopup.showWarning('Address Category is required');
    return false
  }
  else if(!this.formData.AddressType){
    this.warningPopup.showWarning('Address Type is required');
    return false
  }
  else if(!this.formData.CostCenter){
    this.warningPopup.showWarning('Cost Center is required');
    return false
  }
  else if(!this.formData.LockerNumber){
    this.warningPopup.showWarning('Locker Number is required');
    return false
  }
  else if(!this.formData.LockerLocation){
    this.warningPopup.showWarning('Locker Location is required');
    return false
  }
  else if(!this.formData.LockerAccessCode){
    this.warningPopup.showWarning('Locker Access Code is required');
    return false
  }
  else if(!this.formData.BuildingNumber){
    this.warningPopup.showWarning('Building Number is required');
    return false
  }
  else if(!this.formData.FloorNumber){
    this.warningPopup.showWarning('Floor Number is required');
    return false
  }
  else if(!this.formData.MailStop){
    this.warningPopup.showWarning('Mail Stop is required');
    return false
  }
  
   return true
}

filterByThumbnail(value){
  if(value=="totalLocation"){
    this.arrayData=this.dataBackup;

  }else if(value=="totalActive"){
    this.arrayData=this.dataBackup.filter(item => item.IsActive);

  }else if(value=="totalInactive"){
    this.arrayData=this.dataBackup.filter(item => !item.IsActive);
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
