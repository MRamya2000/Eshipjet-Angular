import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from 'ng2-charts';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ERPSHIPService } from 'src/app/erpship.service';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import { UserDataService } from 'src/app/services/user-data.service';
import { ZIndexService } from 'src/app/services/zindex.service';

@Component({
  selector: 'app-freight-quote-popup',
  templateUrl: './freight-quote-popup.component.html',
  styleUrls: ['./freight-quote-popup.component.scss'],
})
export class FreightQuotePopupComponent implements OnInit {
  isSelected: boolean = false;
  emailMessage: string = '';
  @Input() data: any[] = []; // Replace 'any' with the specific type if known
  @Input() specialInstructions : any = "";
  @Output() dataChange = new EventEmitter<any[]>(); // To send dynamic updates to the parent
  @ViewChild('columnConfig') overlayPanel: OverlayPanel;
  // @Input() columns: any[] = [];
  finalColumns: { header: string; fieldName: string; fieldType: string; editable: boolean; visible: boolean; datatype: string; }[];  postColumns: any[] = [];
  backupColumns: any[] = [];
 currentTheme : any;
 constructor(private zIndexService : ZIndexService,
  private router: Router,
  private themeService: ThemeService,
  private userdata: UserDataService, 
  private shipNowService: ShipNowService,
  private cdr: ChangeDetectorRef,
  private xfservice: ERPSHIPService){}
  columns = [
    {
      field: 'shipMethodId',
      header: 'Ship Method ID',
      sortable: true,
      editable: false,
      style: { textAlign: 'left', width: '150px' },
    },
    {
      field: 'CarrierName',
      header: 'Ship Method Description',
      sortable: true,
      editable: false,
      style: { textAlign: 'left', width: '200px' },
    },
    {
      field: 'carrierEmail',
      header: 'Carrier Email',
      sortable: true,
      editable: true,
      type: 'email',
      style: { textAlign: 'left', width: '200px' },
    },
    {
      field: 'carrierPhone',
      header: 'Carrier Phone',
      sortable: true,
      editable: true,
      type: 'text',
      style: { textAlign: 'center', width: '150px' },
    },
    {
      field: 'totalfreightcost',
      header: 'Total Freight Quote',
      sortable: true,
      editable: false,
      type: 'currency',
      style: { textAlign: 'left', width: '150px' },
    },
    {
      field: 'totalTransistDays',
      header: 'Transit Days',
      sortable: true,
      editable: false,
      type: 'text',
      style: { textAlign: 'left', width: '150px' },
    },
    {
      field: 'quoteStatus',
      header: 'Quote Status',
      sortable: true,
      editable: false,
      type: 'status',
      style: { textAlign: 'left', width: '150px' },
    },
    {
      field: 'message',
      header: 'Review',
      sortable: true,
      editable: false,
      type: 'status',
      style: { textAlign: 'left', width: '150px' },
    },
  ];
  tempColumns: any[] = [];
  selectedRows: any[] = [];
  selectAllChecked: boolean = false;
  ngOnInit() {
    this.tempColumns = this.filteredColumns;
    this.filterColumns();
    // Check if all rows are selected and update selectAllChecked flag
    this.selectAllChecked = this.data.every((row) => row.selected);
    console.log(this.specialInstructions);
    console.log(this.data);


    // Log to verify the selection state
    // console.log('selectAllChecked onInit:', this.selectAllChecked);
  }
  
// Update "Select All" checkbox state based on filtered columns
updateSelectAllState() {
  this.selectAll = this.filteredColumns.every(col => col.visible);
}

// Handle "Select All" checkbox click
toggleSelectAll(isChecked: boolean) {
  this.filteredColumns.forEach(col => col.visible = isChecked);
}

  formatCarrierName(carrierName: string): string {
    if (!carrierName) return '';
  
    // Generate abbreviation
    const abbreviation = carrierName
      .split(' ') // Split into words
      .map(word => word.charAt(0)) // Take the first letter of each word
      .join(''); // Join them together
  
    return `${abbreviation}`;
  }
  
  onFieldUpdate(rowData: any, field: string): void {
    console.log(`Updated ${field}:`, rowData[field]);
    // Perform any additional operations, such as API calls to save data.
  }
  
  // Handles individual row checkbox changes
  onRowCheckboxChange(rowData: any, isChecked: boolean): void {
    rowData.selected = isChecked;

    if (isChecked) {
      this.selectedRows.push(rowData);
    } else {
      this.selectedRows = this.selectedRows.filter(
        (row) => row.shipMethodId !== rowData.shipMethodId
      );
    }

    this.updateSelectAllState();
    this.updateSelectedRows();
  }
  minPublishedFreight : any;
  // Updates the `selectedRows` array
  updateSelectedRows(): void {
    this.selectedRows = this.data.filter((row) => row.selected);
    this.emitSelectedRows();
  }
  getQuoteStatusColor(quoteStatus: string): string {
    switch (quoteStatus) {
      case 'Open':
        return '#FF6347';  // Lighter red (Tomato)
      case 'Submitted':
        return 'orange';  // Submitted in orange
      case 'Received':
        return 'green';  // Received in green
      case 'Approved':
        return 'blue'; 
      case 'Rejected':
        return '#FF6F61';  // Lighter red (Coral)
        case 'Manager Approval Pending':
          return 'blue';  // Default color if no match
      default:
        return '#5A5C68'; 

    }
  }
  statusClassMap: { [key: string]: string } = {
    "Open": "open-status",
    "Submitted": "submitted-status",
    "Received": "received-status",
    "Approved": "approved-status",
    "Rejected": "rejected-status",
    "Sent for Shipper Approval": "sent-for-manager-approval",
    "Sent for Customer Approval": "sent-for-customer-approval",
    "Sent for Clarifications" :  "Sent-for-Clarifications"
  };
  
  
  // Updates the "Select All" checkbox state

  // Emits the updated selected rows to the parent
  emitSelectedRows(): void {
    this.dataChange.emit(this.data);
  }

  onSend() {
    if (this.isSelected) {
      // console.log('Email sent to the provider with message:', this.emailMessage);
    }
  }
  @Output() specialInstructionsChange = new EventEmitter<string>();

  onSpecialInstructionsChange(value: string): void {
    this.specialInstructionsChange.emit(value);
  }

  onCancel() {
    this.isSelected = false;
    this.emailMessage = '';
    // console.log('Popup canceled');
  }

  mandatoryColumns = ['Ship Method ID', 'Ship Method Description', 'Carrier Email', 'Carrier Phone', 'Total Freight Quote', 'Quote Status']

  selectAll: boolean = false;
  searchQuery: string = '';
  filteredColumns:any = [
    { header: 'Ship Method ID', label: 'Ship Method ID', content: 'shipMethodId', visible: true, default: true },
    { header: 'Ship Method Description', label: 'Ship Method Description', content: 'shipMethodDescription', visible: true, default: true },
    { header: 'Carrier Email', label: 'Carrier Email', content: 'carrierEmail', visible: true, default: true },
    { header: 'Carrier Phone', label: 'Carrier Phone', content: 'carrierPhone', visible: true, default: true },
    { header: 'Total Freight Quote', label: 'Total Freight Quote', content: 'totalfreightcost', visible: true, default: true },
    { header: 'Quote Status', label: 'Quote Status', content: 'quoteStatus', visible: true, default: true },
  ];
  showOverlay(event: MouseEvent): void {
    this.overlayPanel.show(event);
  }
 // Method to toggle column visibility
 toggleColumnVisibility(col: any) {
  col.visible = !col.visible; // Toggle visibility
}

// You can also add more logic if you want to reset all columns to their default visibility
resetColumnVisibility() {
  this.filteredColumns.forEach(col => {
    col.visible = col.default;
  });
}

// Apply changes: Update filteredColumns based on tempColumns
applyColumnConfig(): void {
  // Apply visibility changes from tempColumns to filteredColumns
  this.filteredColumns = [...this.tempColumns.filter(col => this.filteredColumns.includes(col))];

  // After applying the changes, emit the final column configuration
 // this.finalColumns.emit(this.filteredColumns);

  // Optionally, hide the overlay panel after applying changes
  this.overlayPanel.hide();
}

// Filter columns based on search query
filterColumns() {
  this.filteredColumns = this.tempColumns.filter(col =>
    col.header.toLowerCase().includes(this.searchQuery.toLowerCase())
  );
  this.updateSelectAllState(); // Update the "Select All" checkbox state
}
  // Cancel column configuration changes
// Reset tempColumns when cancelling
cancelColumnConfig(): void {
  this.tempColumns = JSON.parse(JSON.stringify(this.columns));
  this.filterColumns();
  this.overlayPanel.hide();
}
ConfigKey = "freightMethodApproval"

receiveData(data: any) {
  this.finalColumns = structuredClone(data);
}


  // Select or deselect all columns
  SelectAll(event) {
    if (event) {
      this.filteredColumns.forEach((item) => {
        item.visible = true;
      });
    } else {
      this.filteredColumns = this.filteredColumns.map((item) => {
        if (this.mandatoryColumns.includes(item.header)) {
          item.visible = true; // Make mandatory columns visible
        } else {
          item.visible = false;
        }

        return item; // Return the modified column object
      });
    }
  }

  // Filter columns based on the search query
  // filterColumns() {
  //   console.log('Search Query:', this.searchQuery); // Debugging
  //   if (this.searchQuery) {
  //     this.filteredColumns = this.columns.filter((col) =>
  //       col.header.toLowerCase().includes(this.searchQuery.toLowerCase())
  //     );
  //   } else {
  //     this.filteredColumns = this.columns;
  //   }
  //   console.log('Filtered Columns:', this.filteredColumns); // Debugging
  // }

  selectClickAll(event: FocusEvent): void {
    setTimeout(() => {
      const inputElement = event.target as HTMLInputElement;
      inputElement.select();
    }, 0); // Adding a slight delay ensures it works with dynamically rendered inputs
  }

  displaySidebarNotes : boolean = false;
  selectedRecordDetails : any;
  orderData
  viewNotes(rowData)
  {
    console.log(rowData);
  this.zIndexService.setZIndex(true);
  this.displaySidebarNotes = true;
  this.orderData = rowData;
  if(!this.selectedRecordDetails?.Notes){
    this.selectedRecordDetails.Notes = [];
  }
  this.selectedRecordDetails?.Notes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
  currentNote
  closeSidebar()
  {
    this.zIndexService.setZIndex(false);
    this.displaySidebarNotes = true;
  }

}

