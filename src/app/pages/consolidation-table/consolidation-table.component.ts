import { Component, HostListener, Input, SimpleChanges, ViewEncapsulation,EventEmitter,Output, ChangeDetectorRef } from '@angular/core';
import { ZIndexService } from 'src/app/services/zindex.service';

@Component({
  selector: 'app-consolidation-table',
  templateUrl: './consolidation-table.component.html',
  styleUrl: './consolidation-table.component.scss',
  encapsulation: ViewEncapsulation.None

})
export class ConsolidationTableComponent {
  closeDisplayBuyPopup() {
  this.displaySidebarNotes = false;
  }
  save() {
  throw new Error('Method not implemented.');
  }
    @Input() displayedData: any[] = [];
    @Input() columns: any[] = [];
    @Input() shipmentState:any;
    @Input() ConfigKey:any;
    @Input() totalRecordsFilter:any;
    
    @Input() sharedViewFunction!: (data: any) => void;
    @Input() OpenStatusbar!:(shipRequest: any)=> void;
    @Input() sharedShipFunction!: (data: any) => void;
    @Output() pageRangeChangeToParent = new EventEmitter<{ start: number; end: number }>();
    page: number = 0; // Current page index
    rows = 50;
    displayedArray: any;
    totalRecords = 0;
   scrollHeight = '400px';
   displaySidebarNotes : boolean = false;
   
   constructor(private zIndexService : ZIndexService,private cdr: ChangeDetectorRef){}
  
   ngOnInit(){
   //this.setScrollHeight();
    this.loadHistoryNotes();
   }

   deleteItem(item)
   {
    console.log(item);
   }
  
   ngOnChanges(changes: SimpleChanges): void {
    if (changes['displayedData'] && this.displayedData) {
      console.log(this.displayedData);
     this.shipRequests = this.displayedData;
     console.log(this.shipRequests);
     console.log("columns",this.columns);

      this.updateDisplayedData()
      this.cdr.detectChanges();

      // console.log(this.displayedData)
    }
    
  }
  
  viewNotes(rowData)
  {
  this.zIndexService.setZIndex(true);
  //  console.log(rowData);
   this.displaySidebarNotes = true;
  
  }
  
  getValueFromPath(data: any, path: string): any {

    return path.split('.').reduce((acc, part) => {
      // Handle array indexing, e.g., Packages[0]
      const match = part.match(/(\w+)\[(\d+)\]/);
      if (match) {
        const arrayKey = match[1];
        const index = parseInt(match[2], 10);
        return acc && acc[arrayKey] ? acc[arrayKey][index] : null;
      }
      return acc ? acc[part] : null;
    }, data);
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
      }else{
        const start = this.page * this.rows;
        const end = Math.min(this.displayedData.length, start + this.rows);
        this.displayedArray = this.displayedData.slice(start, end);
        this.totalRecords=this.displayedData.length;
      }
  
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
    callParentView(shipRequest: any) {
      console.log(shipRequest);
      if (this.sharedViewFunction) {
        this.sharedViewFunction(shipRequest);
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
    callParentShip(data){
      console.log(data);
      if (this.sharedShipFunction) {
        this.sharedShipFunction(data); 
      }
  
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
      setTimeout(() => {
        this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
    }, 1500); // 1500 milliseconds = 1.5 seconds
  
    }
  
    selectedNoteType: string | null = null; // Holds the selected note type
    noteTypes: any[] = []; // Dropdown options for note types
    currentNote: string = ''; // Holds the current note input
    historyNotes: any[] = []; // Array to hold the history notes
   // Initialize note types dropdown
   initializeNoteTypes() {
    this.noteTypes = [
      { label: 'Issue', value: 'Issue' },
      { label: 'Information', value: 'Information' }
    ];
  }
  
  // Mock function to load history notes
  loadHistoryNotes() {
    this.historyNotes = [
      { date: '', name: '', notes: '' },
      { date: '', name: '', notes: '' },
      { date: '', name: '', notes: '' },
      { date: '', name: '', notes: '' }
    ];
  }
  
  // Function to close the sidebar
  
  // Function to save current notes (could be connected to a service)
  saveNotes() {
    if (this.currentNote.trim() && this.selectedNoteType) {
      const newNote = {
        date: new Date().toISOString().split('T')[0],
        name: 'Current User', // This would usually be the logged-in user's name
        notes: this.currentNote
      };
      this.historyNotes.push(newNote);
      this.currentNote = ''; // Clear the current note input
      this.selectedNoteType = null; // Reset the note type selection
    } else {
      alert('Please enter a note and select a note type');
    }
  }
  
  // Function to cancel and reset the input fields
  cancel() {
    this.currentNote = '';
    this.selectedNoteType = null;
  }
  }
  