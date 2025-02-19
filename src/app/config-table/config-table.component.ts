import { Component, HostListener, Input, SimpleChanges, ViewEncapsulation,EventEmitter,Output, ViewChild, ChangeDetectorRef } from '@angular/core';
import { ZIndexService } from '../services/zindex.service';
import { Router } from '@angular/router';
import { ThemeService } from '../theme.service';
import { UserDataService } from '../services/user-data.service';
import { ERPSHIPService } from '../erpship.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { ShipNowService } from '../services/ship-now/ship-now.service';
@Component({
  selector: 'app-config-table',
  templateUrl: './config-table.component.html',
  styleUrl: './config-table.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class ConfigTableComponent {
  userContext: any;
  @Output() rowClick = new EventEmitter<any>(); // EventEmitter to emit row data

  selectedRecordDetails: any;
  showSidebarOverlay: boolean;

onRowClick(rowData: any) {
  this.rowClick.emit(rowData); // Emit the selected row data
}
save() {
throw new Error('Method not implemented.');
}
  @Input() displayedData: any[] = [];
  @Input() columns: any[] = [];
  @Input() shipmentState:any;
  @Input() ConfigKey:any;
  @Input() MasterFlag:any = false;
  @Input() MasterButtonLabel:any = false;
  @Input() totalRecordsFilter:any;
  @Input() refreshPaginator: boolean = true;
  
  @Input() sharedViewFunction!: (data: any) => void;
  @Input() sharedImageViewFunction!: (data: any,type:any) => void;

  @Input() OpenStatusbar!:(shipRequest: any)=> void;
  @Input() freightNotesFunction!:(shipRequest: any)=> void;
  @Input() sharedShipFunction!: (data: any) => void;
  @Output() pageRangeChangeToParent = new EventEmitter<{ start: number; end: number }>();
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;

  page: number = 0; // Current page index
  rows = 50;
  displayedArray: any;
  totalRecords = 0;
 scrollHeight = '400px';
 displaySidebarNotes : boolean = false;
 isQuickShipPage: boolean = false;
 currentTheme : any;
 constructor(private zIndexService : ZIndexService,
  private router: Router,
  private themeService: ThemeService,
  private userdata: UserDataService, 
  private shipNowService: ShipNowService,
  private cdr: ChangeDetectorRef,
  private xfservice: ERPSHIPService){}
 isDarkTheme : boolean = false;
 ngOnInit(){

  this.userContext = this.userdata.getDecryptedCookie('usercontext');
  this.router.events.subscribe(() => {
    this.isQuickShipPage = this.router.url === '/home/quickShip';
  });
  // this.themeService.currentTheme$.subscribe((theme) => {
  //   this.currentTheme = theme;
  //   console.log("this.currentTheme",this.currentTheme);

  //   if(this.currentTheme === "dark")
  //   {
  //     this.isDarkTheme = true;
  //   }
  //   else
  //   {
  //     this.isDarkTheme = false;
  //   }
  //   document.body.classList.toggle('dark-theme', theme === 'dark');
  //   document.body.classList.toggle('light-theme', theme === 'light');
  //   console.log("this.isDarkTheme",this.isDarkTheme);

  // });
  // if(this.router.url === '/home/quickShip')
  // {
  //   console.log("came here");
  //   this.isQuickShipPage = true;
  //   this.themeService.setTheme("dark")
  // }
  // else if(this.router.url === '/home/quoteNow')
  // {
  //   this.isQuickShipPage = true;
  //   this.themeService.setTheme("dark")
  // }  
  // console.log(" this.this.router.url ", this.router.url);

 //this.setScrollHeight();
  // console.log(this.displayedArray);
 }

 ngOnChanges(changes: SimpleChanges): void {
  if (changes['displayedData'] && this.displayedData) {
    this.updateDisplayedData()
    // console.log(this.displayedData)
  }
  
}

viewNotes(rowData)
{
  this.showSidebarOverlay = true;
  this.zIndexService.setZIndex(true);
  this.displaySidebarNotes = true;
  this.selectedRecordDetails = rowData;
  if(!this.selectedRecordDetails?.Notes){
    this.selectedRecordDetails.Notes = [];
  }
  this.selectedRecordDetails?.Notes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

getValueFromPath(
  object: any,
  path: string,
  defaultValue: any = undefined
): any {
  
  try {
    const data = path
      .split('.')
      .reduce((o, i) => {
        if (o === undefined || o === null) {
          return defaultValue;
        }
        const match = i.match(/^(.+?)\[(\d+)\]$/); // Check if key is an array index
        if (match) {
          // If it's an array index
          const [_, arrayKey, index] = match;
          return o[arrayKey]?.[parseInt(index)] ?? defaultValue;
        }
        return o[i] !== undefined ? o[i] : defaultValue;
      }, object);
    return data;
  } catch (error) {
    console.error('Error accessing path:', path, 'Error:', error);
    return defaultValue;
  }
}

  
  getValueFromPathShipping(data: any) {
    // console.log(data);
    
    // Check if the data is an array
    if (Array.isArray(data)) {
        // Check if it contains a string (third type)
        if (data.length === 1 && typeof data[0] === 'string') {
            return data; // Return the third type data
        }
    }

    // For other cases (first or second type), return an empty array
    return [];
}

  // Update the displayed data based on the current page
  updateDisplayedData() {
    if(this.totalRecordsFilter){
      this.totalRecords=this.totalRecordsFilter;
      this.displayedArray=this.displayedData;
      console.log(" this.displayedArray", this.displayedArray);
    }else{
      const start = this.page * this.rows;
      const end = Math.min(this.displayedData.length, start + this.rows);
      this.displayedArray = this.displayedData.slice(start, end);
      console.log(" this.displayedArray", this.displayedArray);

      this.totalRecords=this.displayedData.length;
    }
    this.cdr.detectChanges();
  }

  
  // Handle page change event from paginator
  onPageChange(page: number) {
    this.page = page;
    this.updateDisplayedData();
  }
  // Handle page range change 
  onPageRangeChange(event: { start: number; end: number }) {
    this.pageRangeChangeToParent.emit(event);
  }
  callParentView(shipRequest: any, image?: any): void {
    console.log("columns",this.columns);

    if (this.sharedViewFunction) {
      this.sharedViewFunction(shipRequest);
    }
  }

  callImageView(shipRequest: any, image?: any): void {
    console.log("columns",this.columns);

    if (this.sharedImageViewFunction) {
      this.sharedImageViewFunction(shipRequest,image);
    }
  }
  callParentOpenStatusbar(data){
    if(data?.HeaderInfo?.Status=='Open'){
      return;
    }
    if (this.OpenStatusbar) {
      this.OpenStatusbar(data); 
    }

  }
  callParentFreightNotesFunction(data){
   
    if (this.freightNotesFunction) {
      this.freightNotesFunction(data); 
    }
  }
  callParentShip(data){
    console.log(data);
    if (this.sharedShipFunction) {
      this.sharedShipFunction(data); 
    }
    this.sharedShipFunction(data); 
  }
    
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.setScrollHeight();
  }

  setScrollHeight() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // if (width >= 1200 && height <= 800) {
    //   this.scrollHeight = '430px';
    // } else {
    //   this.scrollHeight = '580px';
    // }
  }

  customSort(event) {
    const field = event.field;
    const order = event.order;

    this.displayedArray.sort((data1, data2) => {
      const value1 = this.getValueFromPath(data1, field);
      const value2 = this.getValueFromPath(data2, field);

      // Sorting logic
      if (typeof value1 === 'string' && typeof value2 === 'string') {
        return (value1 < value2 ? -1 : 1) * order;
      } else if (typeof value1 === 'number' && typeof value2 === 'number') {
        return (value1 - value2) * order;
      }
      return 0;
    });
  }
  allChecked: boolean = false;
  shipRequests: any[] = [];  // Assuming this holds your row data.

  toggleAllCheckboxes(event: any) {
    // Toggle all checkboxes based on the header checkbox
    this.displayedData.forEach(request => {
      request.selected = this.allChecked;
    });
  }

  checkIfAllSelected() {
    // Check if all rows are selected
    const allSelected = this.displayedData.every(request => request.selected);
    this.allChecked = allSelected;
  }

  shippingChargesTooltip(rowData: any): string | null {
    const status = rowData.HeaderInfo?.Status;
    const shippingCharges = rowData.shippingCharges;
  
    // Check if status is 'Open' and shippingCharges exist
    if (status === 'Open' && shippingCharges?.length) {
      return shippingCharges[0];  // Display the first error message in the array
    }
    return null;  // No tooltip if no shipping charges or status is not 'Open'
  }
  isArray(value: any): boolean {
    return Array.isArray(value);
  }
  closeSidebar()
  {
    this.displaySidebarNotes = false;
    this.zIndexService.setZIndex(false);
    this.showSidebarOverlay = false;
    this.currentNote = ''; // Clear the current note input
    this.selectedNoteType = null; // Reset the note type selection
  }

  selectedNoteType: string | null = null; // Holds the selected note type
  noteTypes: any[] = []; // Dropdown options for note types
  currentNote: string = ''; // Holds the current note input
 // Initialize note types dropdown
 initializeNoteTypes() {
  this.noteTypes = [
    { label: 'Issue', value: 'Issue' },
    { label: 'Information', value: 'Information' }
  ];
}

// Function to close the sidebar

// Function to save current notes (could be connected to a service)
saveNotes() {
  if (this.currentNote.trim()) {
    const newNote = {
      date: new Date().toISOString(),
      name: this.userContext.body.user_id,
      notes: this.currentNote
    };
    this.selectedRecordDetails.Notes.unshift(newNote);
    this.updateShipRequest(this.selectedRecordDetails)
    this.closeSidebar();
  } else {
    this.warningPopup.showWarning('Please enter a note');
  }
}

// Function to cancel and reset the input fields
cancel() {
  this.currentNote = '';
  this.selectedNoteType = null;
}

updateShipRequest(details) {
  if (this.ConfigKey != 'orders') {
    this.xfservice.saveShipRequest(details).subscribe(
      {
        next: (response) => {
        },
        error: (err) => {
          this.selectedRecordDetails.Notes.shift();
          this.warningPopup.showWarning('Failed to save notes');
        },
      });
  }
  else if (this.ConfigKey == 'orders') {
    this.shipNowService.sendShipRequestCarrier(details).subscribe({
      next: (response) => {
      },
      error: (err) => {
        this.selectedRecordDetails.Notes.pop();
        this.warningPopup.showWarning('Failed to save notes');
      },
    });
  }
}

checkArrayValueFromPath(
  object: any,
  path: string,
  defaultValue: any = undefined
): any {

  try {
    const data = path
      .split('.')
      .reduce((o, i) => {
        if (o === undefined || o === null) {
          return defaultValue;
        }
        const match = i.match(/^(.+?)\[(\d+)\]$/); // Check if key is an array index
        if (match) {
          // If it's an array index
          const [_, arrayKey, index] = match;
          return o[arrayKey]?.[parseInt(index)] ?? defaultValue;
        }
        return o[i] !== undefined ? o[i] : defaultValue;
      }, object);
    if (data && data.length > 0) {
      return true;
    }
    else {
      return false;
    }
  } catch (error) {
    console.error('Error accessing path:', path, 'Error:', error);
    return false;
  }
}
statusColorMap: { [key: string]: { color: string; text: string } } = {
  "Open": { color: "rgb(176, 190, 197)", text: "Open" },
  "Pending": { color: "rgb(176, 190, 197)", text: "Pending" },
  "Submitted": { color: "rgb(33, 150, 243)", text: "Submitted" },
  "Received": { color: "rgb(102, 187, 106)", text: "Received" },
  "Sent for Customer Approval": { color: "rgb(66, 165, 245)", text: "Sent for Customer Approval" },
  "Sent for Shipper Approval": { color: "rgb(66, 165, 245)", text: "Sent for Shipper Approval" },
  "Approved": { color: "rgb(67, 160, 71)", text: "Approved" },
  "Rejected": { color: "rgb(239, 83, 80)", text: "Rejected" },
  "Sent for Clarifications": { color: "rgb(239, 83, 80)", text: "Sent for Clarifications"},
  "Clarification Provided to Carrier" :  { color: "rgb(33, 150, 243)", text: "Clarification Provided to Carrier" }

 
};
isSidebarVisible = false;
sidebarData: any = null;
freightQuoteData : any;
shipmentData : any = [];
showStatsData : any;
openSidebar(rowData: any): void {
  // Logic to open the sidebar
  
  this.zIndexService.setZIndex(true);
  this.freightQuoteData = rowData.freightQuoteData;
  this.showStatsData =  this.freightQuoteData.filter(x => x.quoteStatus === "Submitted" ||  x.quoteStatus === "Received" || x.quoteStatus === "Sent for Customer Approval" || x.quoteStatus === "Approved" || x.quoteStatus === "Sent for Shipper Approval");
  this.shipmentData = rowData;
  this.updateStatistics();
  this.sidebarData = rowData; // Pass relevant data to the sidebar
  this.isSidebarVisible = true; // Toggle sidebar visibility
  this.showSidebarOverlay = true;
}
totalCarriers: number = 0;
pendingEmails: number = 0;
quotesSubmitted: number = 0;
quotesRecieved: number = 0;
quotesOpen: number = 0;
statistics = [
  // { label: 'Total Carriers', value: this.totalCarriers, icon: 'pi pi-truck' },
  // { label: 'Pending Emails', value: this.pendingEmails, icon: 'pi pi-envelope' },
  { label: 'Quotes Open', value: this.quotesOpen, icon: 'pi pi-clock' },
  { label: 'Quotes Submitted', value: this.quotesSubmitted, icon: 'pi pi-check-circle' },
  { label: 'Quotes Recieved', value: this.quotesRecieved, icon: 'pi pi-check-envelope' },
];
quoteApproved : any;
updateStatistics(): void {
  // this.totalCarriers = this.freightQuoteData.length;
  // this.pendingEmails = this.freightQuoteData.filter(d => d.quoteStatus === 'Pending').length;
  this.quotesSubmitted = this.freightQuoteData.filter(d => d.quoteStatus === 'Submitted' || d.quoteStatus === 'Received' || d.quoteStatus === "Sent for Customer Approval" || d.quoteStatus ===  "Sent for Shipper Approval" || d.quoteStatus === 'Approved').length;
  this.quotesOpen = this.freightQuoteData.filter(d => d.quoteStatus === 'Open').length;
  this.quotesRecieved = this.freightQuoteData.filter(d => d.quoteStatus === 'Received'  || d.quoteStatus === "Sent for Customer Approval" || d.quoteStatus ===  "Sent for Shipper Approval" || d.quoteStatus === 'Approved').length;
  this.quoteApproved = this.freightQuoteData.filter(d => d.quoteStatus === 'Approved').length;

  // Update the statistics array with the new values
  this.statistics = [
    
    { label: 'Quotes Submitted', value: this.quotesSubmitted, icon: 'pi pi-check-circle' },
    { label: 'Quotes Recieved', value: this.quotesRecieved, icon: 'pi pi-check-circle' },
    { label: 'Quote Approved', value: this.quoteApproved, icon: 'pi pi-check-circle' },

  ];
}
statusClassMap: { [key: string]: string } = {
  "Open": "open-status",
  "Submitted": "submitted-status",
  "Received": "received-status",
  "Approved": "approved-status",
  "Rejected": "rejected-status",
  "Sent for Shipper Approval": "sent-for-manager-approval",
  "Sent for Customer Approval": "sent-for-customer-approval",
  "Clarification Provided to Carrier" : "sent-for-customer-approval",
  "Sent for Clarifications" : "sent-for-customer-approval"
};
  // Method to check if the value is an array
  getDisplayValue(pathValue: any): string {
    if (Array.isArray(pathValue)) {
      return pathValue.join(', ');  // Join array values into a single string
    }
    return pathValue;  // Return as is if it's not an array
  }

   // Define the statusIconMap to map status values to their respective icons
   statusIconMap: { [key: string]: string } = {
    'Pending': 'pi pi-exclamation-circle', // Example for Pending status
    'Success': 'pi pi-check-circle',      // Example for Success status
    'Error': 'pi pi-times-circle',        // Example for Error status
    // Add other statuses and their corresponding icons here
  };
}
