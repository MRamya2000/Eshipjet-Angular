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
  @Output() finalColumns = new EventEmitter<any>();
  postColumns: any[] = [];
  backupColumns: any[] = [];

  columns = [
    {
      field: 'selection', 
      header: '', 
      type: 'checkbox', 
      sortable: false, 
      editable: false, 
      style: { textAlign: 'center', width: '50px' }
    },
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
      field: 'quoteStatus',
      header: 'Quote Status',
      sortable: true,
      editable: false,
      type: 'status',
      style: { textAlign: 'left', width: '150px' },
    },
  ];
  
  selectedRows: any[] = [];
  selectAllChecked: boolean = false;
  ngOnInit() {
    // Check if all rows are selected and update selectAllChecked flag
    this.selectAllChecked = this.data.every((row) => row.selected);
    console.log(this.specialInstructions);

    // Log to verify the selection state
    // console.log('selectAllChecked onInit:', this.selectAllChecked);
  }
  

  // Handles the "Select All" checkbox
  toggleSelectAll(checked: boolean): void {
    this.selectAllChecked = checked;
    this.data.forEach((row) => {
      if (row.carrierEmail && row.carrierPhone) {
        row.selected = checked; // Select rows only with valid email and phone
      } else {
        row.selected = false; // Deselect rows with missing data
      }
    });
  
    // Update the selectedRows array to include only valid rows
    this.selectedRows = checked
      ? this.data.filter((row) => row.carrierEmail && row.carrierPhone)
      : [];
  
    this.emitSelectedRows();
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
  
  
  // Updates the "Select All" checkbox state
  updateSelectAllState(): void {
    this.selectAllChecked = this.data.every((row) => row.selected);
  }

  // Emits the updated selected rows to the parent
  emitSelectedRows(): void {
    this.dataChange.emit(this.data);
  }

  onSend() {
    if (this.isSelected) {
      // console.log('Email sent to the provider with message:', this.emailMessage);
    }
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

  // Apply column visibility changes
  applyColumnConfig(): void {
    // Iterate through each column in the filteredColumns array and apply the visibility
    this.columns.forEach((col:any) => {
      const filteredCol = this.filteredColumns.find(c => c.header === col.header);
      if (filteredCol) {
        col.visible = filteredCol.visible;
      }
    });
  
    // After applying visibility changes, emit the final columns configuration
    this.finalColumns.emit(this.columns);
  
    // Hide the overlay panel after applying changes
    this.overlayPanel.hide();
  }
  
  filterColumns() {
    this.filteredColumns = this.columns.filter(col =>
      col.header.toLowerCase().includes(this.searchQuery.toLowerCase()) // Case-insensitive search
    );
  }

  // Cancel column configuration changes
  cancelColumnConfig(): void {
    // this.columns = this.backupColumns.map((col) => ({ ...col }));
    // this.filteredColumns = [...this.columns];
    this.searchQuery = '';
   // this.filteredColumns = this.columns.map((col) => ({ ...col }));
    // this.displayDialog = false;
    this.overlayPanel.hide();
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
}

