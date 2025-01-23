import { Component, ViewChild, EventEmitter, Output, Input, OnInit, SimpleChanges } from '@angular/core';
import { ERPSHIPService } from 'src/app/erpship.service';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';
import { WarningPopupComponent } from '../warning-popup/warning-popup.component';

@Component({
  selector: 'app-address-book-popup',
  templateUrl: './address-book-popup.component.html',
  styleUrl: './address-book-popup.component.scss'
})
export class AddressBookPopupComponent implements OnInit {

  @ViewChild('dt2') addrdt: any;
  // @Output() onClose: EventEmitter<any> = new EventEmitter<any>();
  @Input() display: boolean = false;
  @Output() onSelect: EventEmitter<any> = new EventEmitter<any>();
  @Input() refreshFlag: boolean = false;
  @Output() onClose = new EventEmitter<any>();
  value: any; // This is the value to be returned
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  


  AddressBook_dialog: boolean = false;
  addressbookcols: any = [
    {
      "fieldName": "CONTACT",
      "header": "CONTACT NAME",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    },
    {
      "fieldName": "COMPANY",
      "header": "COMPANY NAME",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    },

    {
      "fieldName": "ADDRESS_LINE1",
      "header": "ADDRESS LINE 1",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "ADDRESS_LINE2",
      "header": "ADDRESS LINE 2",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "AddressLine3",
      "header": "ADDRESS LINE 3",
      "visible": true,
      "fieldType": "Textbox"
    }, {
      "fieldName": "CITY",
      "header": "CITY",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "STATE",
      "header": "STATE",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "ZIPCODE",
      "header": "ZIPCODE",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "COUNTRY",
      "header": "COUNTRY",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "PHONE",
      "header": "PHONE",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "EMAIL",
      "header": "EMAIL",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }, {
      "fieldName": "AddressType",
      "header": "Address Type",
      "visible": true,
      "fieldType": "Textbox",
      "datatype": "text"
    }];

  mandatoryColumns = [
    'CONTACT NAME',
    'COMPANY NAME',
    'ADDRESS LINE 1',
    'ADDRESS LINE 2',
    'ADDRESS LINE 3',
    'CITY',
    'STATE',
    'ZIPCODE',
    'COUNTRY',
    'PHONE',
    'EMAIL',
    'Address Type',
  ];

  Master_addressBook: any[] = [];

  displayedArray: any[] = []; // Data to display in the table
  page: number = 0; // Current page index
  rows = 50;
  totalRecords = 0;
  selectedAddress: any;
  colConfigFinalColumns: any;


  constructor(
    private xfservice: ERPSHIPService,
    private defaultLocationService: DefaultLocationService,

  ) { }


  ngOnInit() {
    this.openAddressBook()
  };



  ngOnChanges(changes: SimpleChanges): void {
    if (changes['refreshFlag'] && this.refreshFlag) {
      this.openAddressBook()
    }
  }

  applyFilterGlobal_Address($event: any, stringVal: any): void {
    this.addrdt.filterGlobal(($event.target as HTMLInputElement).value, stringVal);
  };


  selectAddress(rowData: any) {
    this.selectedAddress = rowData;
  };

  close() {
    this.display = false;
    this.selectedAddress = null;
    this.onClose.emit();
  }

  handleSidebarHide(){
    this.onClose.emit();
  }

  openAddressBook(): void {
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
        this.Master_addressBook = data.addressbook;
        // console.log('Address:' + data)
        this.AddressBook_dialog = true;
        this.totalRecords = data.length;
        this.updateDisplayedData()
      }

    });
  };
  // Update the displayed data based on the current page
  updateDisplayedData() {
    const start = this.page * this.rows;
    const end = Math.min(this.Master_addressBook.length, start + this.rows);
    this.displayedArray = this.Master_addressBook.slice(start, end);
    this.totalRecords = this.Master_addressBook.length;

  }

  // Handle page change event from paginator
  onPageChange(page: number) {
    this.page = page;
    this.updateDisplayedData();
  }

  emitResponse() {
    if(this.selectedAddress) {
      this.onSelect.emit(this.selectedAddress); // Emit the selected row data
      this.selectedAddress = null;
      this.close();
    } 
    // else {
    //   this.warningPopup.showWarning('Please select address')
    // }

  }

  columnConfigData(data: any) {
    this.colConfigFinalColumns = structuredClone(data.filter(item=> item.visible));
  }
}
