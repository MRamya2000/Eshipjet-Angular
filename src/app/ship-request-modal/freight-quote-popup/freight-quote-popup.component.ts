import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-freight-quote-popup',
  templateUrl: './freight-quote-popup.component.html',
  styleUrls: ['./freight-quote-popup.component.scss'],
})
export class FreightQuotePopupComponent implements OnInit {
  isSelected: boolean = false;
  emailMessage: string = '';
  @Input() data: any[] = []; // Replace 'any' with the specific type if known

  @Output() dataChange = new EventEmitter<any[]>(); // To send dynamic updates to the parent

  selectedRows: any[] = [];
  selectAllChecked: boolean = false;
  ngOnInit() {
    // Check if all rows are selected and update selectAllChecked flag
    this.selectAllChecked = this.data.every((row) => row.selected);
  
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
  
    return `${abbreviation} | ${carrierName}`;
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
      default:
        return '#5A5C68';  // Default color if no match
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
}
