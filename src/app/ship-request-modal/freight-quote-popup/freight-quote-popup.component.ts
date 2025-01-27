import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';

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
  ];
  tempColumns: any[] = [];
  selectedRows: any[] = [];
  selectAllChecked: boolean = false;
  ngOnInit() {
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
    "Sent for Customer Approval": "sent-for-customer-approval"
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

ConfigKey = "freightMethodApproval"

receiveData(data: any) {
  this.finalColumns = structuredClone(data).filter(item => item.visible);
}

selectClickAll(event: FocusEvent): void {
  setTimeout(() => {
    const inputElement = event.target as HTMLInputElement;
    inputElement.select();
  }, 0); // Adding a slight delay ensures it works with dynamically rendered inputs
}
  
}

