import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';

import { OverlayPanel } from 'primeng/overlaypanel';
import * as pdfMake from 'pdfmake/build/pdfMake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { DatePipe } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { ERPSHIPService } from 'src/app/erpship.service';
import { UserDataService } from 'src/app/services/user-data.service';
import { ConfirmPopupComponent } from 'src/app/popup/confirm-popup/confirm-popup.component';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { SafeResourceUrl } from '@angular/platform-browser';
import { ZIndexService } from 'src/app/services/zindex.service';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';


(pdfMake as any).vfs = pdfFonts.pdfMake?.vfs;
interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-freight-quote-order',
  templateUrl: './freight-quote-order.component.html',
  styleUrl: './freight-quote-order.component.scss'
})
export class FreightQuoteOrderComponent implements OnInit {
  @ViewChild('ot') overlayPanel: OverlayPanel;
    @ViewChild('filterOverlay') filterOverlay: OverlayPanel;
    @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
    @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
  
    isDataLoaded: boolean = false;
    passingid: any = '';
    shipRequests: any[] = [];
    selectedShipRequest: any[] = [];
    items: any[] = [];
    totalRecords = 0;
  
    locationName: any;
    Carrier: any;
    shipFromDate: any;
    shipToDate: any;
    costCenter: any;
    deliveryno: any;
    Status: any;
    feederSystemOptions = [];
    displayedShipRequests: any[] = []; // Data to display in the table
    page: number = 0; // Current page index
    displayDialog: boolean = false;
    searchQuery: string = '';
    selectedColumns: any[] = [];
    scrollHeight = '400px';
  
    displayColumnPopup: boolean = false;
    filterShipment: any;
    filterEventData: any;
    //status sidebar
    displaySidebar: boolean = false;
    shippingStatusData: any = [];
    travelHistory: any;
    selectedShippingStatusData: any;
    selectedCarrierType: string;
  
    lastDate: string | null = null;
    useAlternateColor: boolean = false;
    colorCache: { [key: string]: string } = {};
    footerlenght: any = '';
    pdfserviceName: any = '';
    returnLableSidebar: boolean = false;
    isImageDialogVisible : boolean = false;
    previewUrl :any;
    refreshFlag = false;
    safePdfUrl: SafeResourceUrl | null = null; 
    freightPopupFlag: boolean = false;
    columns = [
      {
        header: 'Company Name',
        fieldName: 'ShipTo.COMPANY',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Freight Quote ID',
        fieldName: 'HeaderInfo.DocumentNumber',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'First Name',
        fieldName: 'ShipTo.CONTACT',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Last Name',
        fieldName: 'ShipTo.CONTACT',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Phone No.',
        fieldName: 'ShipTo.PHONE',
        fieldType: 'string',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Email',
        fieldName: 'ShipTo.EMAIL',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Quote Status',
        fieldName: 'HeaderInfo.QuoteStatus',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Status',
        fieldName: 'HeaderInfo.Status',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Tracking Number',
        fieldName: 'Packages[0].TrackingNumber',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Ship To Address Line 1',
        fieldName: 'ShipTo.ADDRESS_LINE1',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To State / Province',
        fieldName: 'ShipTo.STATE',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To City',
        fieldName: 'ShipTo.CITY',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Zip / Postal code',
        fieldName: 'ShipTo.ZIPCODE',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Country',
        fieldName: 'ShipTo.COUNTRY',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Email',
        fieldName: 'ShipTo.EMAIL',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Requester Name',
        fieldName: 'HeaderInfo.CreatedUser',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Connected To',
        fieldName: 'HeaderInfo.FeederSystem',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Order Type',
        fieldName: 'HeaderInfo.DocumentType',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'RFID',
        fieldName: 'HeaderInfo.Rfid',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Shipment Workflow',
        fieldName: 'Notes',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Shipment Workflow Conversation',
        fieldName: 'freightQuoteData',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      }
    ];
    isProgressDataAvl: boolean = false;
  
    postColumns: any[] = [];
    mandatoryColumns = [
      'Company Name',
      'Freight Quote ID',
      'First Name',
      'Last Name',
      'Phone No.',
      'Email',
      'Status',
      'Quote Status',
    ];
    finalColumns: any;
    ConfigKey = 'freightQuoteOrders';
    defaultLocationId: any;
    totalRecordsPaginator: any;
    thumbnailStatusOptions: any;
    loadAllDataFlag: boolean;
    shipToDateHeader: any;
    shipFromDateHeader: any;
    filterDays: number;
    start: number = 0;
    end: number = 50;
  
  
    userId: string;
    statusOptions: any;
    carrierOptions: any;
    locationOptions: any;
    selectedLocation: any;
    selectedStatus: any;
    selectedCountry: any;
    selectedCarrier: any;
    filters: any = {};
    selectedCostCenter: any;
    costCenterOptions: any;
    showSidebarOverlay: boolean;
  
    trackingSteps = [
      { status: 'Cancelled', image: 'assets/images/statusProgress.png' }, // Arrow images for each status
      { status: 'Delivered', image: 'assets/images/statusProgress.png' },
      { status: 'In-Transit', image: 'assets/images/statusProgress.png' },
      { status: 'Shipped', image: 'assets/images/statusProgress.png' },
    ];
    carrierServices:any=[];
    refreshpaginatorFlag: boolean = true;
    locationMasterData: any;
    locationData: any;
  FreightRequest: any;
  displaySidebarNotes: any;
  requestDetails: any;
  notesUniqueNames: any;
  currentNote: string;
  defualtCarrierName: any;
  filteredFreightQuoteData: any;
  conversationInput: string = '';
  conAttachedFile: any;
  
    constructor(
      private router: Router,
      private xfservice: ERPSHIPService,
      private userContext: UserDataService,
      private cd: ChangeDetectorRef,
      private cookieService: CookieService,
      private zIndexService : ZIndexService,
      private shipNowService: ShipNowService,
      private http : HttpClient,
    ) {}
  
    ngOnInit(): void {
      let data = this.userContext.getDecryptedCookie('usercontext');
      this.userId = data?.body.user_id;
      this.defualtCarrierName = data?.CarrierName
      this.xfservice.processAuth().subscribe(
        (data) => { },
        (error) => {
          console.log('No token found');
          this.router.navigate(['']);
        }
      );
      console.log(this.userId);
      this.defaultLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
      
  
      // this.locationData = this.storageService.getItem('data');
      // Call the service method to post the column conf
      const payload = {
        "locationid": this.defaultLocationId,
        "formname":"shiprequest",
        "type":"modules",
        "defaultmodules": [
          "location",
          "erp",
          "countrylist",
          "shipmentstatuses",
          "carrierconfiguration"
        ]
      }
      const requiredStatuses = [
        "Received",
        "Submitted",
        "Approved",
        "Rejected",
      ];
      this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
        this.updateFilterOptions(data);
        this.thumbnailStatusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
        this.thumbnailStatusOptions = [{ id: null, description: 'Select' }, ...this.thumbnailStatusOptions
          .filter(status =>
          requiredStatuses.includes(status.description)
        )
      ];
  
        this.isProgressDataAvl = true;
        this.locationData = data;
        this.locationMasterData?.carrierconfiguration.forEach(item=>
          {
            
              item.carrierServices.forEach(service=>{
                service.CarrierName=item?.CarrierName
              });
            this.carrierServices=[...this.carrierServices,...item.carrierServices.filter(service=>service.IsActive)]
          }
          )
        if (this.locationData != undefined) {
          this.resetFilter();
          this.applyFilter();
        }
      });
    }
  
    onImageDialogHide()
    {
      this.isImageDialogVisible = false;
      this.showSidebarOverlay = false;
    }
  
    
    updateFilterOptions = (data) => {
      this.locationMasterData = data;
      this.statusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
      const requiredStatuses = [
        "Received",
        "Submitted",
        "Approved",
        "Rejected",
      ];
      this.statusOptions = [{ id: null, description: 'Select' }, ...this.statusOptions.filter(status =>
        requiredStatuses.includes(status.description)
      )];
      this.carrierOptions = [{ id: null, CarrierName: 'Select' }, ...data?.carrierconfiguration];
      this.locationOptions = [{ id: null, LocationName: 'Select' }, ...data?.location];
      this.costCenterOptions = [{ label: "Select", value: null }, { label: 'Cost Center 1', value: 'costcenter1' }];
      this.selectedCostCenter = null;
      this.selectedLocation = data?.xLocationId;
      // Set the default date to be one week back from today
      const currentDate = new Date();
      const oneWeekBack = new Date();
      oneWeekBack.setDate(currentDate.getDate() - 6);
  
      this.filters['shipDateFrom'] = oneWeekBack;
      this.filters['shipDateTo'] = currentDate;
      this.selectedStatus = null;
      this.selectedCarrier = null;
    }
  
    updateCarrierOptions(locationId: number): void {
      // Filter the carrier options based on the selected location
      this.carrierOptions = [
        { id: null, CarrierName: 'Select' },
        ...this.locationMasterData?.carrierconfiguration.filter((item) => item.LocationId === locationId)
      ];
  
      // Clear the selected carrier
      this.selectedCarrier = null;
  
      if (locationId === null) {
        this.selectedLocation = null;
      }
    }
  
    onLocationChange(event: any): void {
      const selectedLocationId = event.value;
      this.updateCarrierOptions(selectedLocationId);
    }
  
    receiveData(data: any) {
      this.finalColumns = structuredClone(data);
    }
  
    applyFilter(defaultFlag:boolean = false) {
      if(defaultFlag){
        this.refreshpaginatorFlag = false;
        this.start = 0;
        this.end = 50;
        this.cd.detectChanges();
        this.refreshpaginatorFlag = true;
        this.cd.detectChanges();
      }
      const payload = {
        "carrierName": this.defualtCarrierName
      }
      this.xfservice
        .getShipRequestByCarrierName(payload)
        .subscribe((data: any) => {
          this.shipRequests = [];
          // data.data.sort((a, b) => b.id - a.id);
          const validData = data.filter((item: any) => {
            const details = item.details;
            return details && Object.keys(details).length > 1; // Ensures 'details' contains more than just 'id'
          });
          validData.forEach((item: any) => {
            const details = item.details;
            const locationDetails = this.locationData.location.find(location => location.LocationId === details?.HeaderInfo?.Location);
            details.HeaderInfo.LocationName = locationDetails?.LocationName || null;
          if (details.HeaderInfo.DocumentType === 'Freight Quote Order') { 
            if (details?.Packages && details?.Packages.length > 0) {
              // Loop through all packages to find the tracking number
              const trackingNumber = details.Packages.find(
                (pkg) => pkg.TrackingNumber
              )?.TrackingNumber;
              details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
            }
  
            if (details?.CarrierDetails) {
              // Assuming details contains a ServiceCode you want to match dynamically
              const carrier = this.locationData?.carrierconfiguration.find(item=>item.CarrierName==details?.CarrierDetails?.Carrier)
              const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
              // Find the matching service based on ServiceCode
              const matchedService = carrier?.carrierServices.find(
                (service) => service.ServiceCode === serviceCodeToMatch
              );
  
              if (matchedService) {
                const serviceName = matchedService.ServiceName;
                // Push the details with the matched service name
                this.shipRequests.push({
                  ...details,
                  TrackingNumber: details?.TrackingNumber,
                  ServiceName: serviceName, // push the dynamically found ServiceName
                });
              } else {
                this.shipRequests.push({
                  ...details,
                  TrackingNumber: details?.TrackingNumber,
                  ServiceName: details?.CarrierDetails.ServiceName, // push the dynamically found ServiceName
                });
              }
            }
            } 
          });
          this.shipToDateHeader = this.filters['shipDateTo'];
          this.shipFromDateHeader = this.filters['shipDateFrom'];
          const diffTime = Math.abs(this.filters['shipDateTo'].getTime() - this.filters['shipDateFrom'].getTime());
          this.filterDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
          const Received = this.thumbnailStatusOptions.find(item => item.description === 'Received')
          const Submitted = this.thumbnailStatusOptions.find(item => item.description === 'Submitted')
          const Approved = this.thumbnailStatusOptions.find(item => item.description === 'Approved')
          const Rejected = this.thumbnailStatusOptions.find(item => item.description === 'Rejected')
  
          const ReceivedDetails = validData.filter(item => item?.details?.HeaderInfo?.QuoteStatus === 'Received')
          const SubmittedDetails =  validData.filter(item => item?.details?.HeaderInfo?.QuoteStatus === 'Submitted')
          const ApprovedDetails =  validData.filter(item => item?.details?.HeaderInfo?.QuoteStatus === 'Approved')
          const RejectedDetails =  validData.filter(item => item?.details?.HeaderInfo?.QuoteStatus === 'Rejected')
  
          if (Received) {
            const borderColor = this.darkenColor(Received?.colorpicker, 30)
            document.documentElement.style.setProperty('--receivedProgress-border-color', borderColor);
          }
          if (Submitted) {
            const borderColor = this.darkenColor(Submitted?.colorpicker, 30)
            document.documentElement.style.setProperty('--SubmittedProgress-border-color', borderColor);
          }
          if (Approved) {
            const borderColor = this.darkenColor(Approved?.colorpicker, 30)
            document.documentElement.style.setProperty('--approvedProgress-border-color', borderColor);
          }
          if (Rejected) {
            const borderColor = this.darkenColor(Rejected?.colorpicker, 30)
            document.documentElement.style.setProperty('--rejectedProgress-border-color', borderColor);
          }
          const countsMap = {
            "Received": ReceivedDetails.length,
            "Submitted": SubmittedDetails.length,
            "Approved": ApprovedDetails.length,
            "Rejected": RejectedDetails.length,
          };
          this.thumbnailStatusOptions = this.thumbnailStatusOptions.map(status => {
            return {
              ...status,
              count: countsMap[status.description] || 0 // Add count if available, otherwise default to 0
            };
          });
          this.thumbnailStatusOptions.forEach(item => {
            item.active = '';
          });
          this.thumbnailStatusOptions = this.thumbnailStatusOptions.sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
          this.isDataLoaded = true;
          this.cd.detectChanges();
        });
      this.filterOverlay.hide();
    }
  
    darkenColor(color: string, percentage: number): string {
      let r: number, g: number, b: number;
      // Check if the color is a hex code
      if (color.startsWith('#')) {
        const hex = color.slice(1);
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
      } else {
        // Assume it's an RGB string
        const match = color.match(/rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/);
        if (!match) {
          throw new Error("Invalid color format");
        }
        r = parseInt(match[1], 10);
        g = parseInt(match[2], 10);
        b = parseInt(match[3], 10);
      }
  
      const darken = (value: number): number => {
        return Math.max(0, Math.min(255, Math.round(value * (1 - percentage / 100))));
      };
  
      const darkenedR = darken(r);
      const darkenedG = darken(g);
      const darkenedB = darken(b);
  
      // Convert back to hex
      return `#${((1 << 24) + (darkenedR << 16) + (darkenedG << 8) + darkenedB).toString(16).slice(1)}`;
    }
  
    changeStatus(status) {
      if (status) {
        this.thumbnailStatusOptions.forEach(item => {
          item.active = '';
        })
        status.active = 'active'
        // Implement your change status logic here
        this.selectedStatus = status.description;
        this.applyFilter(true);
        this.loadAllDataFlag = true;
      }
      else if (!status && this.loadAllDataFlag) {
        this.selectedStatus = null;
        this.applyFilter(true);
        this.loadAllDataFlag = false
  
      }
  
    }
  
    handlePageRangeChange(event: { start: number, end: number }) {
      this.start = event.start;
      this.end = event.end;
      this.applyFilter();
    }
  
    resetFilter() {
      this.selectedLocation = this.defaultLocationId;
      const currentDate = new Date();
      const oneWeekBack = new Date();
      oneWeekBack.setDate(currentDate.getDate() - 6);
  
      this.filters['shipDateFrom'] = oneWeekBack;
      this.filters['shipDateTo'] = currentDate;
      this.selectedStatus = 'Select';
      this.selectedCarrier = 'Select';
      this.deliveryno=null;
    }
  viewFreightQuote(request){
    this.freightPopupFlag = true;
    this.FreightRequest = request;
    this.zIndexService.setZIndex(true);
  }

  openFreightConversation(details){
    this.displaySidebarNotes = true;
    this.requestDetails = details;
    this.filteredFreightQuoteData = details.freightQuoteData.find(item=> item.CarrierName == this.defualtCarrierName)?.feedback;
    this.showSidebarOverlay = true;
    this.zIndexService.setZIndex(true);
  }
  closeSidebar()
  {
    this.displaySidebarNotes = false;
    this.zIndexService.setZIndex(false);
    this.showSidebarOverlay = false;
    this.conversationInput = '';
    this.conAttachedFile = '';
  }

  saveConversation() {
    if (this.conversationInput?.trim() || this.conAttachedFile ) {
      const newConversation = {
        timestamp: new Date().toISOString(),
        name: this.defualtCarrierName,
        message: this.conversationInput,
        attachments: this.conAttachedFile
      };
      this.requestDetails.freightQuoteData.forEach(item=>{
        if(item?.CarrierName == this.defualtCarrierName){
          if(item?.feedback?.conversation){
            item?.feedback?.conversation.push(newConversation);
          }
          else{
            item.feedback.conversation = [newConversation];
          }
        }
      });
      this.updateShipRequest(this.requestDetails)
      this.conversationInput = '';
      this.conAttachedFile = '';
    } else {
      // this.warningPopup.showWarning('Please enter a note');
    }
  }
  
  updateShipRequest(details) {
    this.xfservice.saveShipRequest(details).subscribe(
      {
        next: (response) => {
        },
        error: (err) => {
          this.requestDetails.Notes.pop();
          this.warningPopup.showWarning('Failed to save notes');
        },
      });
  }
  closeFreightPopup(){
    this.freightPopupFlag = false;
    this.zIndexService.setZIndex(false);
  }
  triggerFileInput(): void {
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    fileInput?.click();  // Trigger the file input click event
  }

  // Method to handle the selected file
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input?.files) {
      const file = input.files[0];
      console.log('Selected file:', file);  // Do something with the file
    }
  }

  onImageUpload(event: Event,): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('image', file);

      // Make the API call to upload the image
      this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
        next: (response: any) => {
          if (response?.message === "File uploaded successfully") {
            this.conAttachedFile = response.fileUrl; // Store the image URL
            this.saveConversation();
           //   alert('Image uploaded successfully!');
          }
        },
        error: (error) => {
          console.error('Image upload failed', error);
          alert('Image upload failed. Please try again.');
        },
      });
    }
  }
  popupOnSubmit(event){
    this.freightPopupFlag = false;
  }
}