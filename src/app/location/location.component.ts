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
  selector: 'app-location',
  templateUrl: './location.component.html',
  styleUrl: './location.component.scss'
})
export class LocationComponent {
  locationdata:any;
  ConfigKey='location'
  locationName: string = '';
  
  states = [{ label: 'CA', value: 'CA' }, { label: 'NY', value: 'NY' }];
  countries = [{ label: 'USA', value: 'USA' }, { label: 'Canada', value: 'Canada' }];
  weightUnits = [{ label: 'KGS', value: 'KGS' }, { label: 'LBS', value: 'LBS' }];
  currencies = [{ label: 'USD', value: 'USD' }, { label: 'EUR', value: 'EUR' }];
  dimensionUnits = [{ label: 'CM', value: 'CM' }, { label: 'IN', value: 'IN' }];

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

  addLocationFlag:boolean=false;
  locationData : any;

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
      header: 'Contact Name',
      fieldName: 'Contact',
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
      header: 'Email',
      fieldName: 'Email',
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
      header: 'State / Province',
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
      header: 'Zip / Postal Code',
      fieldName: 'ZipCode',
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
      header: 'Weight Units',
      fieldName: 'weightunit',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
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
      header: 'VAT',
      fieldName: 'VAT',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'EORI',
      fieldName: 'EORI',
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
    'Contact Name',
    'Phone No',
    'Email',
    'State / Province',
    'City',
    'Country',
    'Status'
  ];
        showSidebarOverlay: boolean = false;
  finalColumns: any;
  thumbnailDetails: any;
  isEditLocation: boolean;
  userContext: any;
  locationDataBackup: any;
  xLocationId: any;
  constructor(
    private xfservice: ERPSHIPService,
    private zIndexService : ZIndexService,
    private userdata: UserDataService,
    private loqateService: LoqateService,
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


    const payload = {
      "locationid": '',
      "formname": this.ConfigKey,
      "type":"masters",
      "defaultmodules": [
        "countrylist"
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {

      this.countries = data.countrylist;
      this.loadMaster();
    
    });
   // this.locationData = this.storageService.getItem('data');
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
            'totalRecords': totalCount|| 0,
            'totalActive' : activeCount|| 0,
            'totalInactive' : inactiveCount|| 0,
          }
          this.thumbnailDetails={
            Title:'Locations',
            buttonName:'Add Location',
            splitbuttonName: "Add Locations",
            documentCountList:documentCountList,
            totalCountLabel: 'Total Locations'

          }
          this.isDataLoaded = true;
          this.locationData=this.locationDataBackup
        }
    });
  }

  locationSidebar(data){
  
    if(data === "Import")
    {
      this.zIndexService.setZIndex(true);
      this.costCenterImport = true;
    }
    else{
      this.resetForm()
      this.isEditLocation=false;
      this.zIndexService.setZIndex(true);
      this.addLocationFlag=true;
      this.showSidebarOverlay = true;
      console.log(data);
    }
  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.zIndexService.setZIndex(false);
    this.addLocationFlag = false;
  }
  editLocationSidebar(data){
    this.locationSidebar('Add')
    this.locationdata=JSON.parse(JSON.stringify(data));
    this.isEditLocation=true;
  }
  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }
  costCenterImport : boolean = false;
  saveLocation() {
    if (this.validform()) {
     
      //const addressQuery = `${this.locationdata.AddressLine1}, ${this.locationdata.City}, ${this.locationdata.State}, ${this.locationdata.ZipCode}, ${this.locationdata.Country}`;
      const addressData = [{
        AddressLine1: this.locationdata.AddressLine1,
        Locality: this.locationdata.City,
        State: this.locationdata.State,
        PostalCode : this.locationdata.ZipCode,
        Country: this.locationdata.Country,
        // You can add more fields if required
      }];

    this.xfservice.postMasters(this.ConfigKey, addressData).subscribe(
    (response) => {
      console.log('Cleanse Response:', response);

      // Check if there are matches for the input address
      if (response && response.length > 0) {
          // if (this.validateAddress(response[0])) {
            this.xfservice.postMasters(this.ConfigKey, this.locationdata).subscribe(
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
  
  checkAddressChanges(validatedAddress: any, inputAddress: any): boolean {
    // Compare properties of validatedAddress and inputAddress
    // For simplicity, only checking relevant properties; expand as needed
    return validatedAddress.AddressLine1 !== inputAddress.AddressLine1 ||
           validatedAddress.City !== inputAddress.City ||
           validatedAddress.State !== inputAddress.State ||
           validatedAddress.ZipCode !== inputAddress.ZipCode ||
           validatedAddress.Country !== inputAddress.Country;
  }

  showAddressChanges(validatedAddress: any) {
    // You can implement a modal or alert to show changes
    const changes = `
      The validated address is different from what you entered:
      Address Line 1: ${validatedAddress.AddressLine1}
      City: ${validatedAddress.City}
      State: ${validatedAddress.State}
      Zip Code: ${validatedAddress.ZipCode}
      Country: ${validatedAddress.Country}
    `;
    alert(changes); // For demonstration; replace with a better UI dialog/modal
  }
  


  editLocation(){
    if(this.validform()){
      this.locationdata.UpdatedDate=new Date();
      this.locationdata.UpdatedUser=this.userContext.body.user_id;
      delete this.locationdata?.buttonItem;
      this.xfservice.putMasters(this.ConfigKey,this.locationdata).subscribe(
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
  "VAT":null,
  "EORI":null,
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
  else if(!this.locationdata.Contact){
    this.warningPopup.showWarning('Contact Name is required');
    return false
  }
  else if(!this.locationdata.Phone){
    this.warningPopup.showWarning('Phone No is required');
    return false
  } 
  else if(!this.locationdata.Email){
    this.warningPopup.showWarning('Email is required');
    return false
  }
 
  else if(!this.locationdata.AddressLine1){
    this.warningPopup.showWarning('Address Line1 is required');
    return false
  }
  else if(!this.locationdata.City){
    this.warningPopup.showWarning('City is required');
    return false
  }
  else if(!this.locationdata.State){
    this.warningPopup.showWarning('State / Province is required');
    return false
  }
  else if(!this.locationdata.ZipCode){
    this.warningPopup.showWarning('Zip / Postal Code is required');
    return false
  }
  else if(!this.locationdata.Country){
    this.warningPopup.showWarning('Country is required');
    return false
  }
 
   return true
}

filterByThumbnail(value){
  if(value=='totalRecords'){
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
  
}
