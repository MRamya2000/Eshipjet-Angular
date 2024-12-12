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
import { CookieService } from 'ngx-cookie-service';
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
  
  addressType = [{ label: 'Residential', value: 'Residential' }, { label: 'Commercial', value: 'Commercial' }];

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
  arrayData : any;

  columns = [
    {
      header: 'Contact Name',
      fieldName: 'CONTACT',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Company Name',
      fieldName: 'COMPANY',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    
    {
      header: 'Phone No',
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
      header: 'Address Line 1',
      fieldName: 'ADDRESS_LINE1',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Address Line 2',
      fieldName: 'ADDRESS_LINE2',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Address Line 3',
      fieldName: 'AddressLine3',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'State / Province',
      fieldName: 'STATE',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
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
      header: 'Zip / Postal Code',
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
      header: 'Locker No',
      fieldName: 'LockerNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Locker Access Code',
      fieldName: 'LockerAccessCode',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Building No',
      fieldName: 'BuildingNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Floor No',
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
      header: 'Status',
      fieldName: 'IsActive',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'RFID',
      fieldName: 'RFIDTag',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    }
  ];
  
  postColumns: any[] = [];
  mandatoryColumns = [
    "Contact Name",
    "Company Name",
    "Phone No",
    "Email",
    "Address Line 1",
    "State / Province",
    "City",
    "Zip / Postal Code",
    "Country",
    'Status'
  ];
 
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  thumbnailDetails: any;
  isEditFlag: boolean;
  userContext: any;
  dataBackup: any;
  costCenterOptions: any;
  xLocationId: any;
  constructor(
    private xfservice: ERPSHIPService,
    private zIndexService : ZIndexService,
    private userdata: UserDataService,
    private loqateService:LoqateService,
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
   // this.arrayData = this.storageService.getItem('data');


   const payload = {
    "locationid": this.xLocationId,
    "formname":"addressbook",
    "type":"masters",
    "defaultmodules": [
      "location",
      "countrylist",
      "costcenter"
    ]
  }
  this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
    this.countries = data.countrylist;
    this.costCenterOptions=data.costcenter;
    this.loadMaster();
  
  });

    // Call the service method to post the column conf
  
  }

  loadMaster(){
    const payload = {
      filters: {
        "locationid": '',
        "rowstart": 0,
        "rowend": 50,
      },
    };
    this.xfservice.getMasters(this.ConfigKey, payload).subscribe((data) => {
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
            'totalRecords': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Address Book',
            buttonName:'Add Address',
            splitbuttonName: "Add Addresses",
            documentCountList:documentCountList,
            totalCountLabel: 'Total Addresses'

          }
          this.isDataLoaded = true;
          this.arrayData=this.dataBackup
        }
    });
  }
  // AddSidebar(){
  //   this.resetForm()
  //   this.isEditFlag=false;
  //   this.zIndexService.setZIndex(true);
  //   this.addFlag=true;
  //   this.showSidebarOverlay = true;
  // }
  addressImport : boolean = false;
  addressDetails : any;
  AddSidebar(data){
    console.log(data);
    if(data === "Import")
    {
      this.zIndexService.setZIndex(true);
      this.addressImport = true;
    }
    else{
      this.resetForm()
      
      this.zIndexService.setZIndex(true);
      this.addFlag=true;
      this.showSidebarOverlay = true;
    }

  }
  handleSidebarHide(){
    this.isEditFlag=false;
    this.showSidebarOverlay = false;
    this.zIndexService.setZIndex(false);
    this.addFlag = false;
  }
  
  editSidebar(data){
    this.AddSidebar('Add')
    this.formData= JSON.parse(JSON.stringify(data));
    this.isEditFlag=true;
  }
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  closeSidebar()
  {
    this.zIndexService.setZIndex(false);
    this.addressImport = false;
  }

  save(){
    if (this.validform()) {
     
      //const addressQuery = `${this.locationdata.AddressLine1}, ${this.locationdata.City}, ${this.locationdata.State}, ${this.locationdata.ZipCode}, ${this.locationdata.Country}`;
      const addressData = [{
        AddressLine1: this.formData.ADDRESS_LINE1,
        AddressLine2 : this.formData.ADDRESS_LINE2,
        Locality: this.formData.CITY,
        State: this.formData.STATE,
        PostalCode : this.formData.ZIPCODE,
        Country: this.formData.COUNTRY,

        // You can add more fields if required
      }];

    this.xfservice.postMasters(this.ConfigKey, addressData).subscribe(
    (response) => {
      console.log('Cleanse Response:', response);

      // Check if there are matches for the input address
      if (response && response.length > 0) {
          // if (this.validateAddress(response[0])) {
            this.xfservice.postMasters(this.ConfigKey, this.formData).subscribe(
              (saveResponse) => {
                console.log('Location Saved Successfully:', saveResponse);
                this.ngOnInit();
                this.handleSidebarHide();
              },
              (error) => {
                console.error('Error saving location:', error);
                this.warningPopup.showWarning(error?.error?.message || error?.error);
              }
            );            // Proceed to save the location
          // } else {
          //   console.log("inside else");

          //   // Handle invalid address scenario
          // }
          
      } else {
        console.warn('No response from the address validation service.');
        // Handle no response scenario
      }
    },
    (error) => {
      console.error('Error validating addresses:', error);
      this.warningPopup.showWarning(error?.error?.message || error?.error);
      // Handle error from the service
    }
  );
    }
  
  }


  validateAddress(response: any): boolean {
    // Check AQI for validity
    const aqi = response.Matches?.[0].AQI;
    console.log(aqi);
  
    if (aqi === 'A' || aqi === 'B') {
      console.log('Address is valid:', response);
      return true; // Address is valid
    } else if (aqi === 'C') {
     // console.warn('Address is potentially valid but may need review.');
      this.warningPopup.showWarning('Address is potentially valid but may need review.');

      // You might allow saving but with a warning
      return true; // Optionally allow but warn
    } else {
      this.warningPopup.showWarning('Address is invalid:');
     // console.error('Address is invalid:', response);
      return false; // Address is not valid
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
			"AddressType": 'Residential',
			"CostCenter": null,
			"LockerNumber": null,
			"LockerLocation": null,
			"LockerAccessCode": null,
			"BuildingNumber": null,
			"FloorNumber": null,
			"MailStop": null,
			"RFIDTag": null,
      "CreatedUser":  this.userContext.body.user_id,
      "UpdatedUser":  this.userContext.body.user_id,
      "CreatedDate":new Date(),
      "UpdatedDate":new Date(),
    }
}

validform(){
  if(!this.formData.CONTACT){
    this.warningPopup.showWarning('Contact Name is required');
    return false
  }
  else if(!this.formData.COMPANY){
    this.warningPopup.showWarning('Company Name is required');
    return false
  }
  else if(!this.formData.PHONE){
    this.warningPopup.showWarning('Phone No is required');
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
  else if(!this.formData.STATE){
    this.warningPopup.showWarning('State / Province is required');
    return false
  }
  else if(!this.formData.CITY){
    this.warningPopup.showWarning('City is required');
    return false
  }
  else if(!this.formData.ZIPCODE){
    this.warningPopup.showWarning('Zip / Postal Code is required');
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
   return true
}

filterByThumbnail(value){
  if(value=='totalRecords'){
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

}
