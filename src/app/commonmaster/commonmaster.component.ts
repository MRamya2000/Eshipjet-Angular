import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Location } from '@angular/common';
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
import {userMaster} from '../masters-json-data/usersMaster';
import {orderTypes} from '../masters-json-data/orderTypesMaster';
import {erpMaster} from '../masters-json-data/erpMaster';
import {productsMaster} from '../masters-json-data/productsMaster';
import { shipmentStatusMaster } from '../masters-json-data/shipmentStatusMaster';
import { thirdPartyMaster } from '../masters-json-data/thirdPartyConfigration';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import * as XLSX from 'xlsx';
import {ltlMaster} from '../masters-json-data/ltlMaster';
import {nmfcMaster} from '../masters-json-data/nmfcMaster';
import {motMaster} from '../masters-json-data/motMaster';
import {packageTypesMaster} from '../masters-json-data/packageTypesMaster';
import {smtpConfigurationMaster} from '../masters-json-data/smtpConfigurationMaster';
import { CookieService } from 'ngx-cookie-service';
import { incotermsMaster } from '../masters-json-data/incotermsMaster';
import { dimensionsMaster } from '../masters-json-data/dimensionMaster';
import { paymentTypesMaster } from '../masters-json-data/paymentTypesMaster';
import {locationMaster} from '../masters-json-data/locationMaster';
import {countriesMaster} from '../masters-json-data/countriesMaster';
import {euCountriesMaster} from '../masters-json-data/euCountriesMaster';
import {costCenterMaster} from '../masters-json-data/costCenterMaster';
import {addressBookMaster} from '../masters-json-data/addressBookMaster';
import {trackingRangeMaster} from '../masters-json-data/trackingRangeMaster'
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { dangerousGoodsMaster } from '../masters-json-data/dangerousGoods';


interface ModuleConfig {  
  [key: string]: string[];
}

@Component({
  selector: 'app-commonmaster',
  templateUrl: './commonmaster.component.html',
  styleUrl: './commonmaster.component.scss'
})
export class CommonMasterComponent {
  masterFormData:any;
  costCenterImport : boolean = false;
  // add your master json data to multipleMasters object
  multipleMasters:any = {
    userMaster,
    orderTypes,
    erpMaster,
    shipmentStatusMaster,
    productsMaster,
    thirdPartyMaster,
    ltlMaster,
    nmfcMaster,
    motMaster,
    packageTypesMaster,
    smtpConfigurationMaster,
    incotermsMaster,
    dimensionsMaster,
    paymentTypesMaster,
    locationMaster,
    countriesMaster,
    euCountriesMaster,
    costCenterMaster,
    addressBookMaster,
    trackingRangeMaster,
    dangerousGoodsMaster
  };
  currentMaster:any = {}
  ConfigKey=this.currentMaster?.configKey;
  costCenterCode: string = ''; // for filter. todo

 @ViewChild('ot') overlayPanel: OverlayPanel;
 @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
 @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
 @ViewChild('filterOverlay') filterOverlay: OverlayPanel;


 columns:any;
 mandatoryColumns:any;
 pageTitle:any;
 formFieldSections:any;


  isDataLoaded: boolean = false;
  shipToDate: any;
  shipFromDate:any;

  Carrier: any;
  costCenter: any;
  user: any; // for filter. todo
  Status: any;
  SSL: any;
  feederSystemOptions = [];
  page: number = 0; // Current page index
  displayDialog: boolean = false;
  searchQuery: string = '';
  selectedColumns: any[] = [];
  scrollHeight = '400px';

  displayColumnPopup: boolean = false;
  addCostCenterFlag:boolean=false;

  
  
  postColumns: any[] = [];
  showSidebarOverlay: boolean = false;
  finalColumns: any;
  userContext: any;
  currentMasterDataBackup: any;
  thumbnailDetails: any;
  masterPageData: any;
  isEditFlag: boolean;
  sidebarTitle: string;
  dataFromRoute: any;
  countries: any;
  locationList:any;
  dropdownsData:any;
  locationMasterData:any = {};
  actionableDropdowns: any;
  booleanTypeFields:any = [];
  xLocationId: any;
  popupAddFormHeader: any;
  popupEditFormHeader: any;
  formValueLimitations: any;
  clickedSplitBtn: string = "";
  filteredLocationId: any;
  isFilterAvail: boolean;
  loadBasedOnLocation: any;
  masterEditAccessFlag: any;
  MasterButtonLabel = 'View';
  popupViewFormHeader: any;
  // Flag to track whether data is from the file or the API
  isFileData: boolean = false;
  filteredShipRequests: any[] = [];  // Data from the file upload
  start: number = 0;
  end: number = 50;
  refreshpaginatorFlag: boolean = true;
  currentPage: number = 1;
  totalRecords = 0;
  pageSize: any;
  totalPages: any;
  rows: number;
  totalRecordsPaginator: any;
  totalRecordsTile: any;
  hazmatProductData: any;
  displayDGDialog: boolean = false;
  dgProductDetails: any = null;
  productSearchFilter: any;

  dialogColumns = [
    {
      header: 'UN No',
      fieldName: 'UN No',
    },
    {
      header: 'Proper Shipping Name',
      fieldName: 'Proper Shipping Name',
    },
    {
      header: 'Max Quantity Per Inner Receptacle',
      fieldName: 'Max Quantity Per Inner Receptacle',
    },
    {
      header: 'Hazard ID',
      fieldName: 'Hazard ID',
    },
    {
      header: 'Unit of Measure',
      fieldName: 'Unit of Measure',
    },
    {
      header: 'ERG Guide Number',
      fieldName: 'ERG Guide Number',
    },
    {
      header: 'Hazard Class',
      fieldName: 'Hazard Class',
    },
    {
      header: 'Labels Required',
      fieldName: 'Labels Required',
    },
    {
      header: 'Additional Info',
      fieldName: 'Additional Info',
    },
    {
      header: 'Packing Group',
      fieldName: 'Packing Group',
    },
    {
      header: 'Passenger & Cargo Max Net Qty',
      fieldName: 'Passenger & Cargo Max Net Qty',
    },
  ];
  

  
  constructor(
    private xfservice: ERPSHIPService,
    private userdata: UserDataService,
    private zIndexService : ZIndexService,
    private route: ActivatedRoute,
    private cookieService: CookieService,
    private cdr: ChangeDetectorRef,
    private masterAccessData: Location,
    private http: HttpClient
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

  generateItemForTrackingRange = (record) => {
    return [
      {
        label: 'Delete',
        command: () => {
          this.ConfirmPopupTrackingRange(record);
        }
      }
    ]
  }

  ngOnDestroy() {
    this.dataFromRoute.unsubscribe();
  }
  uploadedImageUrls: { [key: string]: string } = {}; // Store uploaded image URLs

  ngOnInit(): void {
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.xLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    const navigation = this.masterAccessData.getState();
    if (navigation && navigation['roleData']) {
      this.masterEditAccessFlag = navigation['roleData'].writeAccess;
    }

    this.resetForm()
   // this.locationData = this.storageService.getItem('data');
   
    this.dataFromRoute = this.route.data.subscribe(({ masterName }) => {
      this.currentMaster = this.multipleMasters[masterName];
      this.ConfigKey = this.currentMaster?.configKey;
      this.isFilterAvail= this.currentMaster?.isFilterAvail;
      this.loadBasedOnLocation= this.currentMaster?.loadBasedOnLocation;
      this.columns = this.currentMaster?.columns;
      this.mandatoryColumns = this.currentMaster?.mandatoryColumns;
      this.popupAddFormHeader = this.currentMaster?.popupAddFormHeader;
      this.popupViewFormHeader = this.currentMaster?.popupViewFormHeader;
      this.popupEditFormHeader = this.currentMaster?.popupEditFormHeader;
      this.pageTitle = this.currentMaster?.pageTitle;
      this.formFieldSections = this.currentMaster?.formFieldSections;
      this.formValueLimitations = this.currentMaster?.limitValues;
    });
    // console.log(" this.dataFromRoute", this.formFieldSections);

    // Call the service method to post the column conf   masterPageData
    let actionableDropdowns = [];
    const payload = {
      "locationid": this.xLocationId,
      "companyid": this.userContext?.CompanyId,
      "formname": this.ConfigKey,
      "type":"masters",
      "defaultmodules": [
        "location",
        "countrylist",
        "carrierconfiguration",
        "roles",
        "costcenter",
        "eucountrylist"
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.locationMasterData = data;
      // console.log(" this.locationMasterData", this.locationMasterData);

      // console.log(" this.formFieldSections", this.formFieldSections);
      this.formFieldSections.forEach((section)=>{
        section?.masterFormFields?.forEach((field)=>{
          if(field.type == "dropdown" && data[field.mappedOptionList]){
            if(field?.isActionable){
              actionableDropdowns.push(field);
            }
            field.options = [...data[field.mappedOptionList]];
          }else if(field?.valueType == "boolean"){
          } else if (field?.valueType === "boolean") {
            this.booleanTypeFields.push(field);
          }
        })
      });
      
      this.actionableDropdowns = [...actionableDropdowns];
      this.applyFilter();
      this.resetFilter();
    });
  }
 
  masterSidebar(data,clickedBtn:any = {}){
    // this.isEditFlag=false
    this.clickedSplitBtn = clickedBtn?.label || "Import Users";
    // console.log(data);
    if(data === "Import")
    {
      this.zIndexService.setZIndex(true);
      this.costCenterImport = true;
    }
    else{
      this.zIndexService.setZIndex(true);
    // this.resetForm();
    this.addCostCenterFlag=true;
    this.showSidebarOverlay = true;
   if(data == "Add") 
    {this.actionableDropdowns.forEach(rec=>this.onDropdownChange(
      { value: this.locationMasterData.xLocationId },
      rec
    ))} else if(data == 'Edit') {
      this.actionableDropdowns.forEach(rec=>this.onDropdownChange(
        { value: this.masterFormData.LocationId },
        rec
      ))
    };
    this.booleanTypeFields.forEach(field=>{
      if(field?.valueType == 'boolean'){
        this.masterFormData[field?.name] = (field?.name?.toLowerCase() == this.currentMaster?.thumbNailFilter?.toLowerCase()) ? true : false;
      }
    });

    }
  }

  handleSidebarHide(){
    this.isEditFlag = false;
    this.showSidebarOverlay = false;
    this.addCostCenterFlag = false;
    this.zIndexService.setZIndex(false);
    this.resetForm();

  }

  editMasterPageData(data) {
    this.isEditFlag=true  
    this.masterFormData=JSON.parse(JSON.stringify(data));
    this.masterSidebar('Edit')
  }

  viewImageMasterPageData(data) {
    // console.log(data['Upload Image']);
    if (data['Upload Image'] || data['Upload Image'] === undefined) {
      if(data['Upload Image'] === undefined)
      {
        this.warningPopup.showWarning("Please upload image for the product to view the image.")
      }
      else{
        this.currentImageUrl = data['Upload Image'];
        // console.log(" this.currentImageUrl", this.currentImageUrl);
        this.isImageModalVisible = true;
      }
    }
    else {
      this.isEditFlag = true
      this.masterFormData = JSON.parse(JSON.stringify(data));
      this.masterSidebar('Edit')
    }
  }

  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  save(){
    const fromrange = this.masterFormData['fromrange'];
    const torange = this.masterFormData['torange'];

    if (torange <= fromrange) {
      this.warningPopup.showWarning('The "to range" value must be greater than the "from range" value.');
      return; 
    }

    if(this.validform()){
      // Check if configKey is 'dangerousgoods'
      if (this.ConfigKey === 'dangerousgoods') {

        const dangerousGoodsPayload = {
            CountryofOrigin: this.masterFormData['CountryofOrigin'],
            Currency: this.masterFormData['Currency'],
            Dimension: this.masterFormData['Dimension'],
            ECCN: this.masterFormData['ECCN'],
            HTSCode: this.masterFormData['HTSCode'],
            IsActive: this.masterFormData['IsActive'],
            ItemNo: this.masterFormData['ItemNo'],
            LocationId: this.xLocationId,
            ProductNo: this.masterFormData['ProductNo'],
            UnitCost: this.masterFormData['UnitCost'],
            UnitWeight: this.masterFormData['UnitWeight'],
            Quantity: this.masterFormData['Quantity'],
            UOM: this.masterFormData['UOM'],
            Carrier: this.masterFormData['Carrier'],
            TransportMode: this.masterFormData['TransportMode'],
            Destination: this.masterFormData['Destination'],
            CompanyId: this.userContext?.CompanyId,
            UN: this.masterFormData['UN'],
            Description: this.masterFormData['Description'],
            HazardId: this.masterFormData['HazardId'],
            ErgGuideNumber: this.masterFormData['ErgGuideNumber'],
            HazardClass: this.masterFormData['HazardClass'],
            LabelsRequired: this.masterFormData['LabelsRequired'],
            AdditionalInfo: this.masterFormData['AdditionalInfo'],
            PackingGroup: this.masterFormData['PackingGroup'],
            PassengerCargoMaxNetQty: this.masterFormData['PassengerCargoMaxNetQty'],
            CanadaPermitted: this.masterFormData["CanadaPermitted"],
            CargoAircraftOnlyQuantity: this.masterFormData["CargoAircraftOnlyQuantity"],
            CargoAircraftOnlyUnitOfMeasure: this.masterFormData["CargoAircraftOnlyUnitOfMeasure"],
            DoNotPrintPsnReferenceOnly: this.masterFormData["DoNotPrintPsnReferenceOnly"],
            ExceptedQuantityCode: this.masterFormData["ExceptedQuantityCode"],
            ExemptionRequired: this.masterFormData["ExemptionRequired"],
            Forbidden: this.masterFormData["Forbidden"],
            LtdQtyMaxNetQtyPerPackage: this.masterFormData["LtdQtyMaxNetQtyPerPackage"],
            LtdQtyPackingInstructions: this.masterFormData["LtdQtyPackingInstructions"],
            LtdQtyQuantity: this.masterFormData["LtdQtyQuantity"],
            LtdQtyUnitOfMeasure: this.masterFormData["LtdQtyUnitOfMeasure"],
            PackagingExceptions: this.masterFormData["PackagingExceptions"],
            PackagingNonBulk: this.masterFormData["PackagingNonBulk"],
            PassengerCargoAircraftPackingInstructions: this.masterFormData["PassengerCargoAircraftPackingInstructions"],
            PassengerCargoAircraftQuantity: this.masterFormData["PassengerCargoAircraftQuantity"],
            PassengerCargoAircraftUnitOfMeasure: this.masterFormData["PassengerCargoAircraftUnitOfMeasure"],
            TechInfoFlag: this.masterFormData["TechInfoFlag"],
            isDG: true
        };

        console.log("Dangerous Goods Payload:", dangerousGoodsPayload);
        // Return early to prevent API call (remove this line when ready)
        this.masterFormData = dangerousGoodsPayload;
      }

      if (this.ConfigKey === 'products') {
        this.masterFormData = this.masterFormData ? { ...this.masterFormData, isDG: false } : { isDG: false };
      }

      // if (!this.ConfigKey) {
      //   console.error("ConfigKey is undefined before making the API call");
      //   return;
      // }

      this.xfservice.postMasters(this.ConfigKey,this.masterFormData).subscribe(
        (response) => {
         
          console.log(response);
          if (response?.id) {
            if (this.ConfigKey === 'dangerousgoods') {
              setTimeout(() => {
                this.applyFilter();
              }, 100);
            } else {
              this.ngOnInit();
              this.applyFilter();
            }
          }
          this.handleSidebarHide()
            
        },
        (error) => {
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      );
    }
  
  }


  edit(){
    if(this.validform()){
      this.masterFormData.UpdatedDate=new Date();
      this.masterFormData.UpdatedUser=this.userContext.body.user_id;
      this.masterFormData.CompanyId=this.userContext?.CompanyId;
      delete this.masterFormData?.buttonItem;
      this.xfservice.putMasters(this.ConfigKey,this.masterFormData).subscribe(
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
  console.log(data);
  this.finalColumns = structuredClone(data);
}

resetForm(){
this.masterFormData={
  "CreatedUser":  this.userContext.body.user_id,
  "UpdatedUser":  this.userContext.body.user_id,
  "CreatedDate":new Date(),
  "UpdatedDate":new Date(),
  "emailPriority": "Low",
  "CompanyId": this.userContext?.CompanyId,
}
}

validform(){
  let warning = "",
      flag = true,
      reqData = this.currentMaster?.requiredMasterFormData || {};
  for(let fieldName in reqData){
    let isPropertyExists = this.masterFormData.hasOwnProperty(fieldName);
    if(!isPropertyExists ){
      flag = false;
      warning = reqData[fieldName]+ " is required"
      break;
    }
    if(typeof this.masterFormData?.[fieldName] !== 'boolean' && !this.masterFormData?.[fieldName] ){
      flag = false;
      warning = reqData[fieldName]+ " is required"
      break;
    }
  }
  warning && this.warningPopup.showWarning(warning);
  return flag;
}

filterByThumbnail(value){
  let filterStr = this.currentMaster?.thumbNailFilter;
  if(value== this.currentMaster.documentCountList?.total){
    this.masterPageData=this.currentMasterDataBackup;

  }else if(value== this.currentMaster.documentCountList?.active){
    this.masterPageData=this.currentMasterDataBackup.filter(item => {
      let filterConfig = item?.hasOwnProperty(filterStr);
      filterConfig = filterConfig ? filterStr : 'status';
      return item?.[filterConfig];
    });

  }else if(value==this.currentMaster.documentCountList?.inActive){
    this.masterPageData=this.currentMasterDataBackup.filter(item => {
      let filterConfig = item?.hasOwnProperty(filterStr);
      filterConfig = filterConfig ? filterStr : 'status';
      return !item?.[filterConfig];
    });
  }
}

onDropdownChange(event,data:any = {}){
  if(data?.isActionable){
    let dropDownValObj = {};
    let selectedOptData = data?.options?.find(rec=>event.value == rec[data.optionValue]) || {};
    
    if(data?.isOptionLabelMapToPayLoad){
      dropDownValObj[data?.optionValue]=event?.value;
      dropDownValObj[data?.optionLabel]=selectedOptData[data?.optionLabel];
    }else{
      dropDownValObj[data?.optionValue]=event?.value;
    }
    data?.bindField?.push(data?.optionValue)
    selectedOptData = data?.bindData ? this.mapObjectUsingFromFields(selectedOptData, data?.bindField) : {
                        ...dropDownValObj
                       };

    selectedOptData = selectedOptData || {};
    this.masterFormData = {
      ...this.masterFormData,
      ...selectedOptData
    }
    // console.log(this.masterFormData)
  }

  this.dropdownMapTrackingRange(event, data);
  
}

dropdownMapTrackingRange(event, data:any = {}) {

  if (
    this.ConfigKey === 'trackingrange' &&
    data.name === 'LocationId' &&
    data?.isActionable
  ) {
    const selectedOptData =
      data?.options?.find((rec) => event.value === rec[data.optionValue]) || {};

    const payload = {
      filters: {
        locationid: selectedOptData[data.optionValue], // Assuming the dropdown value maps to LocationId
        rowstart: 0,
        rowend: 50,
      },
    };

     this.xfservice.getMasters('carrierconfiguration', payload).subscribe(
    (response) => {
      // console.log('API Response:', response);

      const selectedLocationId = selectedOptData[data.optionValue];
      // console.log('Selected LocationId for Filtering:', selectedLocationId);

      const filteredCarriers = response
        .filter((item) => item.details?.LocationId === selectedLocationId)
        .map((item) => ({
          label: item.details.CarrierName,
          value: item.details.CarrierName,
        }));

      // console.log('Filtered Carriers by LocationId:', filteredCarriers);

      const defaultOption = { label: '', value: '' };
      const finalOptions = [defaultOption, ...filteredCarriers];
      // console.log('Final Options for Carrier Dropdown:', finalOptions);

      const carrierField = this.formFieldSections[0].masterFormFields.find(
        (field) => field.name === 'Carrier'
      );
      if (carrierField) {
        carrierField.options = finalOptions;
        // console.log('Updated Carrier Field Options:', carrierField.options);
      }
      this.cdr.detectChanges();
    },
    (error) => {
      // console.error('Error fetching carriers:', error);
    }
  );
  }
}

mapObjectUsingFromFields(data: any, fields: string[]): any {
  return Object.fromEntries(
    Object.entries(data).filter(([key]) => fields.includes(key))
  );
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

ConfirmPopupTrackingRange = (data) => {
    this.warningPopup.showWarning(
      "You cannot delete this record."
    )
}


closeSidebar()
{
  this.costCenterImport = false;
  this.costCenterImport = false;
  this.zIndexService.setZIndex(false);
//   setTimeout(() => {
//     this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
// }, 1500); // 1500 milliseconds = 1.5 seconds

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
  "LOCATIONNAME",
  "ITEMNO",
  "PRODUCTNO",
  "DESCRIPTION",
  "QUANTITY",
  "UNITCOST",
  "UNITWEIGHT",
  "DIMENSION",
  "HTSCODE",
  "ECCN",
  "UN",
  "CLASS",
  "NMFC",
  "COUNTRYOFORIGIN",
  "EPC",
  "CURRENCY",
  "LICENSENO",
  "UOM",
  "UPLOADIMAGE",
  "STATUS"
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
        // console.error('Header mismatch found!');
        if (missingHeaders.length > 0) {
          // console.error('Missing headers:', missingHeaders.join(', '));
          this.ErrorfromExcel = true;
        }
        if (extraHeaders.length > 0) {
          // console.error('Unexpected headers:', extraHeaders.join(', '));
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
      // console.log(this.userDetails);
      // console.log('Structured JSON Data:', structuredData);
      
      let payload = structuredData.map(element => {
        return this.formatJsonPayload(element); // Assuming formatJsonPayload returns a value
      });
      // console.log(payload);
      this.costCenterDetails = payload;
      this.ErrorfromExcel = false;
      this.filteredShipRequests = structuredData;   
    } else {
      // console.error('No data found in the Excel file.');
    }
  };

  reader.readAsBinaryString(file);
}

formatJsonPayload(sourceData: any): any {
  const currentDate = new Date();
  const formattedDate = currentDate.toISOString(); // Format to ISO string
  const carrier = this.costCenterDetails?.carrieraccounts.find(service => service.CarrierName === sourceData.CARRIER);
  // console.log(carrier);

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


finishImport() {
  // Check if filtered data is available and has been processed
  if (!this.filteredShipRequests || this.filteredShipRequests.length === 0) {
    // console.error('No data available to import.');
    return; // Early exit if there's no data
  }
  this.isFileData = true;  // Set flag to true when data comes from the file

  // Dynamically extract required fields and types
  const requiredMasterData = this.extractRequiredFields();

  const transformedMasterData = this.filteredShipRequests.map(request => {
    // console.log(request)
    return {
      details: {
        LocationId: this.xLocationId, 
        ItemNo: String(request.ITEMNO), 
        ProductNo: String(request.PRODUCTNO), 
        Description: request.DESCRIPTION, 
        Quantity: request.QUANTITY,
        UnitCost: request.UNITCOST,
        UnitWeight: request.UNITWEIGHT,
        Dimension: request.DIMENSION,
        HTSCode: String(request.HTSCODE),
        ECCN: String(request.ECCN),
        NMFC: String(request.NMFC),
        CountryofOrigin: request.COUNTRYOFORIGIN,
        Currency: request.CURRENCY,
        UOM: request.UOM,
        IsActive: (request.STATUS && request.STATUS.toLowerCase() === 'active') ? 'active' : 'inactive'
      }
    };
  });

  const payload = {
    entityType:  this.ConfigKey, 
    records: transformedMasterData, // The JSON data from the Excel file (formatted data)
    validationRules: requiredMasterData, // Dynamically extracted required master data columns with types
    // type: 'masters',  // Specify that this is master data
    // configKey: this.ConfigKey,  // Include the config key for the current master
    // userContext: this.userContext,  // Include user context if required
    // locationId: this.xLocationId,  // Add location ID from cookie
    // this.clickedSplitBtn
  };

  // Make the API call to finish the import
  this.xfservice.importMasterData(payload).subscribe(
    (importResponse) => {
       const successfulRecords = importResponse.successfulRecords.map((record) => {
        try {
          const displayRecord = JSON.parse(record);
          // console.log(displayRecord)
          return displayRecord; // Parse each record from string to JSON object  
        } catch (error) {
          // console.error('Error parsing record:', error);
          return null; // Handle invalid records
        }
      }).filter(record => record !== null);
      
      // Iterate over each successful record and update masterFormData
    // successfulRecords.forEach((displayRecord) => {
    //   // Assuming displayRecord contains an 'IsActive' field
    //   // Map each field to masterFormData dynamically
    //   // Replace 'IsActive' with the actual field name in the response
    //   if (displayRecord.details) {
    //     this.masterFormData['IsActive'] = displayRecord.details.IsActive;

    //     // You can loop through all fields of displayRecord.details and update masterFormData as needed
    //     Object.keys(displayRecord.details).forEach((key) => {
    //       // Ensure masterFormData has all the necessary fields dynamically
    //       if (displayRecord.details.hasOwnProperty(key)) {
    //         this.masterFormData[key] = displayRecord.details[key];
    //       }
    //     });
    //   }
    // });
      

      // After successful import, call postMasters to store data in the master
      // this.xfservice.postMasters(this.ConfigKey, successfulRecords).subscribe(
      //   (postResponse) => {
          this.applyFilter();
          // this.applyFilter();
        // },
        // (postError) => {
        //   console.error('Error posting data to master:', postError);
        //   this.warningPopup.showWarning(postError?.error?.message || postError?.error);
        // }
      // );
    },
    (importError) => {
      // console.error('Import failed:', importError);
      this.errorMessage = 'There was an issue importing the data. Please try again.';
      this.ErrorfromExcel = true;
    }
  );
  this.closeSidebar()
}

// loadData(){
//   const payload = {
//     filters: {
//       "locationid": this.loadBasedOnLocation ? this.xLocationId : '',
//       "rowstart": this.start,
//       "rowend": this.end
//     },
//   };
//   this.getMasterAPIService(payload);
//  this.resetFilter();
// }


// Method to dynamically extract required fields and their types from formFieldSections
extractRequiredFields() {
  const requiredFields = [];

  // Fields that need to be extracted
  const fieldsToExtract = [
    "Location ID",    
    "ItemNo", 
    "ProductNo", 
    "Description", 
    "Quantity", 
    "UnitCost", 
    "UnitWeight", 
    "Dimension", 
    "ECCN", 
    "HTSCode", 
    "NMFC", 
    "Currency", 
    "CountryofOrigin", 
    "UOM",
    "IsActive"
  ];

  // Loop through formFieldSections to extract field names and their data types
  this.formFieldSections.forEach(section => {
    section.masterFormFields.forEach(field => {
   
      // Skip "Upload Image" fields
      if (field.type === 'imageUpload') {
        return; // Skip this iteration
      }

      if (fieldsToExtract.includes(field.name)) {
        let datatype;

        // Handle different types of fields
        if (field.type === 'dropdown') {
          // For dropdown, check if the options are numbers or strings
          datatype = field.options.length > 0 && typeof field.options[0].value === 'number' ? 'number' : 'string';
        } else if (field.type === 'inputSwitch') {
          // For inputSwitch, datatype is always boolean
          datatype = 'Boolean';
        } else {
          // Default: If it's text or number, use the respective type
          datatype = field.type === 'text' ? 'string' : field.type;
        }
        // Include fields that are not disabled and are required (optional logic, can be adjusted)
        if (!field.editDisable) {
          requiredFields.push({
            name: field.name, // Field name (key)
            datatype: datatype,   // Field type (text, dropdown, etc.)
            // maxLength: field.maxLength || null,  // Optional: Include maxLength if needed
            // options: field.options || []         // Optional: Include options for dropdowns if any
          });
        }
      }
    });
  });

  return requiredFields;
}

valueLimitOnInputChange(field) {
  if(this.formValueLimitations.includes(field)){
    const value = this.masterFormData[field];
    if (value < 0 || value > 999) {
      this.masterFormData[field] = null
    }
  }
  
}

dimensionValidateInput(event: Event, fieldName) {
  const inputElement = event.target as HTMLInputElement;
  const inputValue = inputElement.value;
  const pattern = /^[0-9Xx]*$/;
  const filteredValue = inputValue.split('').filter(char => pattern.test(char)).join('');
  inputElement.value = filteredValue.toUpperCase(); 
  this.masterFormData[fieldName]=filteredValue.toUpperCase(); 
 
}


currencyValidateInput(event: Event, fieldName) {
  const inputElement = event.target as HTMLInputElement;
  const inputValue = inputElement.value;
  inputElement.value = inputValue.toUpperCase(); 
  this.masterFormData[fieldName]=inputValue.toUpperCase(); 
}

unitValidateInput(event: Event, fieldName: string) {
  const inputElement = event.target as HTMLInputElement;
  let inputValue = inputElement.value;

  // if (inputValue.startsWith(".")) {
  //   inputValue = "0" + inputValue;  
  // }

  const pattern = /^[0-9]+(\.[0-9]{0,5})?$/;

  if (pattern.test(inputValue)) {
    this.masterFormData[fieldName] = inputValue;
  } else {
    inputValue = inputValue.replace(/[^0-9.]/g, '');  
    // const decimalCount = (inputValue.match(/\./g) || []).length;

    // if (decimalCount > 1) {
    //   inputValue = inputValue.substring(0, inputValue.lastIndexOf('.'));  
    // }

    const decimalIndex = inputValue.indexOf('.');
    if (decimalIndex !== -1) {
      const decimalPart = inputValue.slice(decimalIndex + 1);
      if (decimalPart.length > 5) {
        inputValue = inputValue.slice(0, decimalIndex + 6);  // Keep only up to 5 decimal places
      }
    }

    inputElement.value = inputValue;
    this.masterFormData[fieldName] = inputValue;
  }
}


// quantityInputChange(event: Event, fieldName: string) {
//   const inputElement = event.target as HTMLInputElement;
//   const inputValue = inputElement.value;
  
//   const pattern = /^[0-9Xx]*$/;
 
//   if(pattern.test(inputValue)) {
//     this.masterFormData[fieldName] = inputValue;
//   }
// }


// validateQuantityInput(event: KeyboardEvent) {
//   const inputChar = String.fromCharCode(event.charCode);
//   if (!/^[0-9]*$/.test(inputChar)) {
//     event.preventDefault();
//   }
// }

dimensionsLWHInputChange(event: Event, fieldName: string) {
  const inputElement = event.target as HTMLInputElement;
  const inputValue = inputElement.value;

  const pattern = /^[1-9][0-9]*$/; 

  if (pattern.test(inputValue)) {
    const numericValue = parseInt(inputValue, 10);

    if (numericValue < 1 || numericValue > 999) {
      inputElement.value = ''; 
      this.masterFormData[fieldName] = null; 
    } else {
      this.masterFormData[fieldName] = inputValue; 
    }
  } else {
    inputElement.value = ''; 
    this.masterFormData[fieldName] = null; 
  }

  this.valueLWHLimitOnInputChange(fieldName);
} 
public onEventLog(event: string, data: any): void {
  // console.log(event, data);
}

validateDimensionLWHInput(event: KeyboardEvent) {
  const inputChar = String.fromCharCode(event.charCode);
  const inputField = event.target as HTMLInputElement;

  if (inputChar === '0' && (event.target as HTMLInputElement).value === '') {
    event.preventDefault(); 
  }

  if (!/^[0-9]$/.test(inputChar)) {
    event.preventDefault();  
  }

  if (inputChar === '0' && inputField.value !== '' && !/^[1-9]/.test(inputField.value[0])) {
    return; 
  }

}

valueLWHLimitOnInputChange(field: string) {
  const value = this.masterFormData[field];
  if (value < 1 || value > 999) {
    this.masterFormData[field] = null; // Reset the field if value is out of bounds
  }
}

fromToRangeValidation(event: Event, fieldName: string) {
  const target = event.target as HTMLInputElement;
  let value = target.value;


  const validWholeNumberPattern = /^[+]?\d+$/; 

  if (!validWholeNumberPattern.test(value)) {
    target.value = '';  
    return; 
  }

  if (value.length > 20) {
    target.value = value.slice(0, 20);  
  }
 
}

resetFilter(){
  this.filteredLocationId=this.xLocationId;
}

applyFilter(defaultFlag:boolean = false){
  if(defaultFlag){ 
    this.refreshpaginatorFlag = false;
    this.start = 0;
    this.end = 50;
    this.currentPage = 1; // Reset current page
    this.cdr.detectChanges();
    this.refreshpaginatorFlag = true;
    this.cdr.detectChanges();
  }
  const payload = {
    filters: {
      "locationid": this.loadBasedOnLocation ? this.xLocationId : '',
      "rowstart": this.start == 0 ? this.start : this.start - 1,
      "rowend": this.end
    },
  };
  if(this.ConfigKey) {
    this.getMasterAPIService(payload)
  }
//  this.filterOverlay.hide();
}

getMasterAPIService(payload){
  this.xfservice.getMasters(this.ConfigKey, payload).subscribe((responseData) => {
    // console.log(responseData)

       // Extract pagination details from the response
       this.totalRecordsPaginator = parseInt(responseData.totalRecords); // Ensure it's a number
       this.totalRecordsTile = this.totalRecordsPaginator;
       const pageSize = responseData.pageSize;
       const currentPage = responseData.currentPage;
       const totalPages = responseData.totalPages;
   
       // Update pagination state based on the response
      //  this.totalRecords = totalRecords;
       this.pageSize = pageSize;
       this.currentPage = currentPage;
       this.totalPages = totalPages;

       
    let requiredMasterData = responseData.data.map(item=> item.details);
    // console.log(requiredMasterData)
      this.currentMasterDataBackup = requiredMasterData;
      if(this.currentMasterDataBackup != undefined)
        {
      
          this.currentMasterDataBackup.forEach((item: any) => {
            if(this.masterEditAccessFlag){
              item.buttonItem=this.generateItems(item);
              this.MasterButtonLabel='Edit';
            }
            if(this.ConfigKey == 'trackingrange') {
              item.buttonItem= this.generateItemForTrackingRange(item);
            }
            const locationDetails= this.locationMasterData?.location?.find(location => location?.LocationId === item?.LocationId);
            item.LocationName=locationDetails?.LocationName||null;
            if(this.ConfigKey=='users'){
              const role= this.locationMasterData?.roles?.find(role => role?.code === item?.Role);
              item.Role=role?.Name||null;
            }
            
          });
          let filterStr = this.currentMaster?.thumbNailFilter; 
          const totalCount = this.totalRecordsPaginator; 
          const activeCount = parseInt(responseData.active, 10);
          const inactiveCount = parseInt(responseData.inActive, 10);
         
          // const activeCount = this.currentMasterDataBackup.filter(item => {
          //   let filterConfig = item?.hasOwnProperty(filterStr);
          //   filterConfig = filterConfig ? filterStr : 'status';
          //   return item?.[filterConfig];
          // }).length;

          // const inactiveCount = this.currentMasterDataBackup.filter(item => {
          //   let filterConfig = item?.hasOwnProperty(filterStr);
          //   filterConfig = filterConfig ? filterStr : 'status';
          //   return !item?.[filterConfig];
          // }).length;

          const documentCountList = {
            [this.currentMaster.documentCountList?.total]: totalCount|| 0,
            [this.currentMaster.documentCountList?.active] : activeCount|| 0,
            [this.currentMaster.documentCountList?.inActive] : inactiveCount|| 0,
          }

          // console.log(documentCountList)
          this.thumbnailDetails={
            ...this.currentMaster?.thumbnailDetails,
            documentCountList:documentCountList,
          }
          
          this.masterPageData=this.currentMasterDataBackup
          // console.log(this.masterPageData)
          this.isDataLoaded = true;   
          this.cdr.detectChanges();
        }
        
  });
}

  onKeyDownField(field:any = {}){
    if(field.type == 'text'){
      let fieldValue = this.masterFormData[field.name];
      fieldValue = fieldValue.replace(/\s+/g, ' ').trim();
      this.masterFormData[field.name] = fieldValue;
    }
  }
  isImageModalVisible = false; // Modal visibility state

  onImageUpload(event: Event, fieldName: string): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('image', file);

      // Make the API call to upload the image
      this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
        next: (response: any) => {
          if (response?.message === "File uploaded successfully") {
            this.uploadedImageUrls[fieldName] = response.fileUrl; // Store the image URL
            this.masterFormData[fieldName] = response.fileUrl; // Save to form data
            // console.log("this.masterFormData[fieldName]", this.masterFormData[fieldName]);
            // console.log("this.uploadedImageUrls[fieldName]",this.uploadedImageUrls[fieldName])

           //   alert('Image uploaded successfully!');
          }
        },
        error: (error) => {
          // console.error('Image upload failed', error);
          alert('Image upload failed. Please try again.');
        },
      });
    }
  }
  currentImageUrl: string | null = null; // URL of the current image to view

  openImageModal(imageUrl: string): void {
    this.currentImageUrl = imageUrl;
    this.isImageModalVisible = true;
  }

  handlePageRangeChange(event: { start: number, end: number }) {
    // console.log('Page range changed:', event);  // Debugging log 
    this.start = event.start;
    this.end = event.end;
    this.applyFilter();
  }

  searchHazmatProducts() {
    const hazmatPayload = {
      UNno: this.masterFormData['UN'],  // Ensure correct field names
      Carrier: this.masterFormData['Carrier'],
      Destination: this.masterFormData['Destination'],
      Mode: this.masterFormData['TransportMode']
    };
  
    this.xfservice.getHazmatProducts(hazmatPayload).subscribe(
      (response) => {
        console.log("Hazmat Product Data:", response);
  
        if (
          response?.productData?.["s:Envelope"]?.["s:Body"]?.["ProductDataResponse"]?.["a:ProductObject"]
        ) {
          const product = response.productData["s:Envelope"]["s:Body"]["ProductDataResponse"]["a:ProductObject"];
  
          // Define mappings between API response fields and UI table headers
          const fieldMappings = {
            "a:UnNumber": "UN No",
            "a:ProperShippingName": "Proper Shipping Name",
            "a:MaximumQuantityPerInnerReceptacle": "Max Quantity Per Inner Receptacle",
            "a:HazardId": "Hazard ID",
            "a:UOM": "Unit of Measure",
            "a:ErgGuideNumber": "ERG Guide Number",
            "a:HazardClass": "Hazard Class",
            "a:LabelsRequired": "Labels Required",
            "a:NonPrintableAdditionalInformation": "Additional Info",
            "a:PackingGroup": "Packing Group",
            "a:PassengerAndCargoAircraftMaxNetQtyPerPackage": "Passenger & Cargo Max Net Qty",
            "a:CanadaPermitted": "Canada Permitted",
            "a:CargoAircraftOnlyQuantity": "Cargo Aircraft Only Quantity",
            "a:CargoAircraftOnlyUnitOfMeasureId": "Cargo Aircraft Only Unit of Measure",
            "a:DoNotPrintPsnReferenceOnly": "Do Not Print PSN Reference Only",
            "a:ExceptedQuantityCode": "Excepted Quantity Code",
            "a:ExemptionRequired": "Exemption Required",
            "a:Forbidden": "Forbidden",
            "a:LtdQtyMaxNetQtyPerPackage": "Limited Quantity Max Net Qty Per Package",
            "a:LtdQtyPackingInstructions": "Limited Quantity Packing Instructions",
            "a:LtdQtyQuantity": "Limited Quantity",
            "a:LtdQtyUnitOfMeasureId": "Limited Quantity Unit of Measure",
            "a:PackagingExceptions": "Packaging Exceptions",
            "a:PackagingNonBulk": "Packaging Non-Bulk",
            "a:PassengerAndCargoAircraftPackingInstructions": "Passenger & Cargo Aircraft Packing Instructions",
            "a:PassengerAndCargoAircraftQuantity": "Passenger & Cargo Aircraft Quantity",
            "a:PassengerAndCargoAircraftUnitOfMeasureId": "Passenger & Cargo Aircraft Unit of Measure",
            "a:TechInfoFlag": "Technical Info Flag"
          };
  
          // Construct dgProductDetails object dynamically
          let productDetails = {};
          let columns = [];
  
          Object.entries(fieldMappings).forEach(([apiField, header]) => {
            const value = product[apiField]?.trim();
            if (value && value !== "N/A") {
              productDetails[header] = value; // Assign readable names to object
              columns.push({ header, fieldName: header }); // Use readable names in table columns
            }
          });
  
          this.dgProductDetails = [productDetails]; // Assign to table data
          this.dialogColumns = columns; // Assign to table column structure
        } else {
          console.warn("Invalid response format");
          this.dgProductDetails = [];
          this.dialogColumns = [];
        }
      },
      (error) => {
        console.error("Error fetching Hazmat Products:", error);
        this.dgProductDetails = [];
        this.dialogColumns = [];
        this.warningPopup.showWarning("Failed to fetch Hazmat products.");
      }
    );
    this.displayDGDialog = true;
  }


  selectProduct(product: any, i: number): void {
    console.log(product);
  
    const mappedProduct = {
      UN: product['UN No']?.trim() || '', // Map UN No
      Carrier: product['Carrier']?.trim() || '',
      TransportMode: product['TransportMode']?.trim() || '',
      Destination: product['Destination']?.trim() || '',
      Description: product['Proper Shipping Name']?.trim() || '', // Map Proper Shipping Name: '
      UnitWeight: product['Unit Weight']?.trim() || '',
      emailPriority: '',
      MaxQuantityPerInnerReceptacle: parseInt(product['Max Quantity Per Inner Receptacle'], 10) || 0, 
      // partialQuantity: 0, // Initialize partial quantity as 0
      HazardId: product['Hazard ID']?.trim() || '',
      ErgGuideNumber: product['ERG Guide Number']?.trim() || '',
      HazardClass: product['Hazard Class']?.trim() || '',
      LabelsRequired: product['Labels Required']?.trim() || '',
      AdditionalInfo: product['Additional Info']?.trim() || '',
      PackingGroup: product['Packing Group']?.trim() || '',
      PassengerCargoMaxNetQty: product['Passenger & Cargo Max Net Qty']?.trim() || '',
      CanadaPermitted: product["Canada Permitted"]?.trim() || "",
      CargoAircraftOnlyQuantity: product["Cargo Aircraft Only Quantity"]?.trim() || "",
      CargoAircraftOnlyUnitOfMeasure: product["Cargo Aircraft Only Unit of Measure"]?.trim() || "",
      DoNotPrintPsnReferenceOnly: product["Do Not Print PSN Reference Only"]?.trim() || "",
      ExceptedQuantityCode: product["Excepted Quantity Code"]?.trim() || "",
      ExemptionRequired: product["Exemption Required"]?.trim() || "",
      Forbidden: product["Forbidden"]?.trim() || "",
      LtdQtyMaxNetQtyPerPackage: product["Limited Quantity Max Net Qty Per Package"]?.trim() || "",
      LtdQtyPackingInstructions: product["Limited Quantity Packing Instructions"]?.trim() || "",
      LtdQtyQuantity: product["Limited Quantity"]?.trim() || "",
      LtdQtyUnitOfMeasure: product["Limited Quantity Unit of Measure"]?.trim() || "",
      PackagingExceptions: product["Packaging Exceptions"]?.trim() || "",
      PackagingNonBulk: product["Packaging Non-Bulk"]?.trim() || "",
      PassengerCargoAircraftPackingInstructions: product["Passenger & Cargo Aircraft Packing Instructions"]?.trim() || "",
      PassengerCargoAircraftQuantity: product["Passenger & Cargo Aircraft Quantity"]?.trim() || "",
      PassengerCargoAircraftUnitOfMeasure: product["Passenger & Cargo Aircraft Unit of Measure"]?.trim() || "",
      TechInfoFlag: product["Technical Info Flag"]?.trim() || "",
    };
  
    // Only update dangerousGoodsMaster in multipleMasters
    if (this.multipleMasters.dangerousGoodsMaster && Array.isArray(this.multipleMasters.dangerousGoodsMaster)) {
      // Push the mapped product into dangerousGoodsMaster
      this.multipleMasters.dangerousGoodsMaster.push(mappedProduct);
      this.dgProductDetails =  this.multipleMasters.dangerousGoodsMaster?.[0];
      console.log("this.masterPageData",this.masterPageData)
    } else {
      // If dangerousGoodsMaster is not an array, initialize it with the mapped product
      this.multipleMasters.dangerousGoodsMaster = [mappedProduct];
      this.dgProductDetails =  this.multipleMasters.dangerousGoodsMaster?.[0];
      console.log("this.masterPageData",this.masterPageData)
    }

    console.log('Updated dangerousGoodsMaster:', this.multipleMasters.dangerousGoodsMaster);
    console.log("this.masterPageData",this.masterPageData)
    let data = this.formFieldSections;
    console.log("data",data)

    // Assuming 'data' is the object you're working with that holds the values to update the form fields.
    
    // Now check and update specific fields based on their name
    if (this.masterFormData) {
      // this.masterFormData.forEach((formField) => {
        // Matching fields by name and updating their value from mappedProduct
          // this.masterFormData['UN'] = mappedProduct.UN;
          // this.masterFormData['Carrier'] = mappedProduct.Carrier;
          // this.masterFormData['TransportMode'] = mappedProduct.TransportMode;
          // this.masterFormData['Destination'] = mappedProduct.Destination;
          this.masterFormData['Description'] = mappedProduct.Description;
          this.masterFormData['HazardId'] = mappedProduct.HazardId;
          this.masterFormData['ErgGuideNumber'] = mappedProduct.ErgGuideNumber;
          this.masterFormData['HazardClass'] = mappedProduct.HazardClass;
          this.masterFormData['LabelsRequired'] = mappedProduct.LabelsRequired;
          this.masterFormData['AdditionalInfo'] = mappedProduct.AdditionalInfo;
          this.masterFormData['PackingGroup'] = mappedProduct.PackingGroup;
          this.masterFormData['MaxQuantityPerInnerReceptacle'] = mappedProduct.MaxQuantityPerInnerReceptacle;
          this.masterFormData['PassengerCargoMaxNetQty'] = mappedProduct.PassengerCargoMaxNetQty;
          this.masterFormData['CanadaPermitted'] = mappedProduct.CanadaPermitted;
          this.masterFormData['CargoAircraftOnlyQuantity'] = mappedProduct.CargoAircraftOnlyQuantity;
          this.masterFormData['CargoAircraftOnlyUnitOfMeasure'] = mappedProduct.CargoAircraftOnlyUnitOfMeasure;
          this.masterFormData['DoNotPrintPsnReferenceOnly'] = mappedProduct.DoNotPrintPsnReferenceOnly;
          this.masterFormData['ExceptedQuantityCode'] = mappedProduct.ExceptedQuantityCode;
          this.masterFormData['ExemptionRequired'] = mappedProduct.ExemptionRequired;
          this.masterFormData['Forbidden'] = mappedProduct.Forbidden;
          this.masterFormData['LtdQtyMaxNetQtyPerPackage'] = mappedProduct.LtdQtyMaxNetQtyPerPackage;
          this.masterFormData['LtdQtyPackingInstructions'] = mappedProduct.LtdQtyPackingInstructions;
          this.masterFormData['LtdQtyQuantity'] = mappedProduct.LtdQtyQuantity;
          this.masterFormData['LtdQtyUnitOfMeasure'] = mappedProduct.LtdQtyUnitOfMeasure;
          this.masterFormData['PackagingExceptions'] = mappedProduct.PackagingExceptions;
          this.masterFormData['PackagingNonBulk'] = mappedProduct.PackagingNonBulk;
          this.masterFormData['PassengerCargoAircraftPackingInstructions'] = mappedProduct.PassengerCargoAircraftPackingInstructions;
          this.masterFormData['PassengerCargoAircraftQuantity'] = mappedProduct.PassengerCargoAircraftQuantity;
          this.masterFormData['PassengerCargoAircraftUnitOfMeasure'] = mappedProduct.PassengerCargoAircraftUnitOfMeasure;
          this.masterFormData['TechInfoFlag'] = mappedProduct.TechInfoFlag;
    }
    // Close the dialog
    this.displayDGDialog = false;
  }
  


  onProductSearchChange(){
    if(this.productSearchFilter){
    //   this.productDetails = this.productDetails.filter(item=> (
    //   item?.ProductNo?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
    //   || (item?.Description?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
    //   || (item?.HTSCode?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
    //   || (item?.ECCN?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
    //   || (item?.ItemNo?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())      
    //   );
    // }
    // else{
    //   this.productDetails = this.productDetailsBackup;
    // }
  }
  }
  
}

