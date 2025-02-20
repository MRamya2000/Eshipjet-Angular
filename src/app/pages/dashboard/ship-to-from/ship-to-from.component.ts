import { Component, OnInit, AfterViewInit, ViewChild, ɵsetAllowDuplicateNgModuleIdsForTest, ElementRef, SimpleChanges, Input, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { Table } from 'primeng/table'
import { HttpClient, withJsonpSupport } from '@angular/common/http';

import { ERPSHIPService } from 'src/app/erpship.service';
import { MessageService } from 'primeng/api';
import { Observable, forkJoin } from 'rxjs';
import { PrimeNGConfig } from 'primeng/api';
import { CodeModel } from 'src/app/code-model';
import { ActivatedRoute, Router } from '@angular/router';
import { JsonPipe, Location } from '@angular/common'
import {
  FormGroup,
  FormControl,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ThisReceiver } from '@angular/compiler';
import { StorageService } from 'src/app/services/storage.service';
import { AddressBookPopupComponent } from 'src/app/popup/address-book-popup/address-book-popup.component';
import { HistoryService } from 'src/app/services/ship-now/history.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { SharedService } from 'src/app/services/ship-now/shared.service';
import { ShipRequestToShipNowService } from 'src/app/services/ship-now/shiprequesttoshipnow.service';
import { CookieService } from 'ngx-cookie-service';
import { ShipToComponent } from 'src/app/popup/ship-to/ship-to.component';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { LoqateService } from 'src/app/loqate.service';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';


@Component({
  selector: 'app-ship-to-from',
  templateUrl: './ship-to-from.component.html',
  styleUrl: './ship-to-from.component.scss', providers: [MessageService]
})
export class ShipToFromComponent {
  @ViewChild('dt2') addrdt: any;
  @Input() shipment!: any;
  @ViewChild(AddressBookPopupComponent) popup: AddressBookPopupComponent;
  @ViewChild(ShipToComponent) shipToPopup: ShipToComponent;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;

  @Input() refreshFlag: boolean = false;

  states: Array<any> = [
    { label: 'Select', value: null },
    { label: 'State 1', value: 'state1' },
    { label: 'State 2', value: 'state2' },
  ];
  addressTypes: Array<any> = [
    { label: 'Residential', value: 'Residential' },
    { label: 'Commercial', value: 'Commercial' },
  ];
  // countries: Array<any> = [
  //   { label: 'Select', value: null },
  //   { label: 'Country 1', value: 'country1' },
  //   { label: 'Country 2', value: 'country2' },
  // ];
  countries: any;
  isDisabled: boolean = false;

  selectedValues: string[] = [];

  // shipment: any = {};  //super master data
  currentAddressBlock: any;
  addressbookcols: any[] = [];
  addressbookfilters: any[] = [];
  addressbookgrid: any[] = [];
  AddressBook_dialog: boolean = false;
  currentSelectedLocationid: any = {};
  Original_LocationMasterData: any;
  LocationMasterData: any;
  package: any = {};
  //master data
  Master_countries: any[] = [];
  Master_states: any[] = [];
  Master_cities: any[] = [];
  Master_addressBook: any[] = [];

  // All available columns
  allColumns: any[] = [];

  dataSourceList: any[] = [];
  //  for Location 
  xformMetaData: any;
  xfields: any[] = [];
  xcolumns: any[] = [];
  allForms: any[] = [];

  shipTo: any;

  //
  selectedProduct: any;
  selectedProductIndex: number | null = null;
  showOverlay: boolean = false;
  formType: any;
  @Output() countryChanged = new EventEmitter<any>();
  addressBook: any;
  refreshDataFlag: boolean;
  shipFromLocationBackup: any;
  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dataService: GetAllDataService,
    private historyService: HistoryService,
    private http: HttpClient,
    private sharedService: SharedService,
    private xfservice: ERPSHIPService, public messageService: MessageService,
    private ShipRequestToShipNowService: ShipRequestToShipNowService,
    private cookieService: CookieService,
    private loqateService: LoqateService,
    private primengConfig: PrimeNGConfig, private route: ActivatedRoute, private location: Location, private storageService: StorageService,
    private defaultLocationService: DefaultLocationService,

  ) { }

  ngOnInit() {
    let Location = JSON.parse(this.cookieService.get('role'))?.LocationId
    this.historyService.selectedHistory$.subscribe((shipment) => {
      if (shipment) {
        this.shipment = shipment;
        this.mapShipmentData(this.shipment);
      } else {
      }
    });
    this.shipment = {
      HeaderInfo: {
        FeederSystem: '',
        DocumentType: '',
        ShipDate: '',
        Location: Location,
        ShipmentType: ''
      },

      ShipFrom: {
        COMPANY: '',
        CONTACT: '',
        ADDRESS_LINE1: '',
        ADDRESS_LINE2: '',
        ADDRESS_LINE3: '',
        AddressType:'',
        CITY: '',
        STATE: '',
        ZIPCODE: '',
        COUNTRY: '',
        PHONE: '',
        EMAIL: '',
      },
      ShipTo: {
        COMPANY: '',
        CONTACT: '',
        ADDRESS_LINE1: '',
        ADDRESS_LINE2: '',
        ADDRESS_LINE3: '',
        AddressType: '',
        CITY: '',
        STATE: '',
        ZIPCODE: '',
        COUNTRY: '',
        PHONE: '',
        EMAIL: '',
      },
    };
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
        this.storageService.setItem('data', data);
        this.countries = data.countrylist;
        // const getLocationData = data.location;
        // Extract the location data
        // const shipFromLocation = getLocationData[0];
        // const shipToLocation = getLocationData[1];

        this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
        let rowdata = this.Original_LocationMasterData?.location?.filter((item: any) =>
          item.LocationId == data['xLocationId'])
        const shipFromLocation = rowdata[0];
        this.shipFromLocationBackup = {
          LOCATIONID: shipFromLocation.LocationId,
          LOCATIONNAME: shipFromLocation.LocationName,
          COMPANY: shipFromLocation.LocationName,
          CONTACT: shipFromLocation.Contact,
          ADDRESS_LINE1: shipFromLocation.AddressLine1,
          ADDRESS_LINE2: shipFromLocation.AddressLine2 || '',
          CITY: shipFromLocation.City,
          STATE: shipFromLocation.State,
          ZIPCODE: shipFromLocation.ZipCode,
          COUNTRY: shipFromLocation.Country,
          PHONE: shipFromLocation.Phone,
          EMAIL: shipFromLocation.Email,
          AddressType: shipFromLocation?.AddressType || ''
        }

        // Map the location data to your form fields
        if (shipFromLocation) {
          this.shipment = {
            ...this.shipment,
            ShipFrom: this.shipFromLocationBackup
          };
          this.onInputChange();
        }

      }

    });
    // let data = this.ShipRequestToShipNowService.getShipFromData();
    // console.log(data);
    // if (data) {
    //   this.shipment = data;
    //   this.mapDatafromShipNow( this.shipment);
    //   this.cdr.detectChanges();
    // }
  }


  ngOnChanges(changes: SimpleChanges) {
    // Check for changes in shipment or specifically the country
    if (changes['shipment'] && changes['shipment'].currentValue) {
      try{
        var data = structuredClone(this.shipment);
      }catch (error) {
        var data = JSON.parse(JSON.stringify(this.shipment));
      }
      this.shipment = data;
      if(this.shipment.HeaderInfo.Status == 'Shipped' || this.shipment.HeaderInfo.Status == 'Cancelled' ){
        this.isDisabled = true;
      }else{
        this.isDisabled = false;
      }
      if (!('ShipFrom' in this.shipment)) {
        this.shipment.ShipFrom = this.shipFromLocationBackup
      }
      this.dataService.setShipToFromData(this.shipment);
      this.sharedService.updateShipment(this.shipment);
    }
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
      this.ngOnInit();
      this.isDisabled = false;
      this.sharedService.clearShipmentCountryDetail();
    }
  }

  onInputChange() {
    this.dataService.setShipToFromData(this.shipment);
  }

  // mapDatafromShipNow(shipment) {
  //   const details = shipment;

  //   if (details) {
  //     const shipFromLocation = details.ShipFrom;
  //     const shipToLocation = details.ShipTo;

  //     if (shipFromLocation) {
  //       this.shipment.ShipFrom = {
  //         ...this.shipment.ShipFrom,  // Retain existing properties to avoid missing ones
  //         ...shipFromLocation
  //       };
  //     } 
  //     if (shipToLocation) {
  //       this.shipment.ShipTo = {
  //         ...this.shipment.ShipTo,  // Retain existing properties to avoid missing ones
  //         ...shipToLocation
  //       };
  //     }
  //   }
  // }

  mapShipmentData(shipment: any) {
    const details = shipment;

    if (details) {
      const shipFromLocation = details.ShipFrom;
      const shipToLocation = details.ShipTo;

      if (shipFromLocation) {
        this.shipment.ShipFrom = {
          CITY: shipFromLocation.CITY,
          EMAIL: shipFromLocation.EMAIL,
          PHONE: shipFromLocation.PHONE,
          STATE: shipFromLocation.STATE,
          COMPANY: shipFromLocation.COMPANY,
          CONTACT: shipFromLocation.CONTACT,
          COUNTRY: shipFromLocation.COUNTRY,
          ZIPCODE: shipFromLocation.ZIPCODE,
          ADDRESS_LINE1: shipFromLocation.ADDRESS_LINE1,
          ADDRESS_LINE2: shipFromLocation.ADDRESS_LINE2 || '',
          ADDRESS_LINE3: shipFromLocation.ADDRESS_LINE3 || '',
          AddressType: shipFromLocation?.AddressType || ''        };
      } else {
      }

      if (shipToLocation) {
        this.shipment.ShipTo = {
          CITY: shipToLocation.CITY,
          EMAIL: shipToLocation.EMAIL,
          PHONE: shipToLocation.PHONE,
          STATE: shipToLocation.STATE,
          COMPANY: shipToLocation.COMPANY,
          CONTACT: shipToLocation.CONTACT,
          COUNTRY: shipToLocation.COUNTRY,
          ZIPCODE: shipToLocation.ZIPCODE,
          ADDRESS_LINE1: shipToLocation.ADDRESS_LINE1,
          ADDRESS_LINE2: shipToLocation.ADDRESS_LINE2 || '',
          ADDRESS_LINE3: shipToLocation.ADDRESS_LINE3 || ''
        };
      } else {
      }
      // Disable the fields after mapping
      this.isDisabled = true;

    } else {
    }
  }
  //COUNTRY CHNAGE START
  // changeCountry(event: any): void {
  //   console.log(event.value);  // Log or handle the country change

  //   // Update the shipment object to trigger ngOnChanges
  //   this.shipment = {
  //     ...this.shipment,  // Copy existing properties
  //     ShipFrom: {
  //       ...this.shipment.ShipFrom,  // Copy existing ShipFrom properties
  //       COUNTRY: event.value        // Update the COUNTRY property
  //     }
  //   };
  // }

  changeCountryShipFrom(event: any): void {
    console.log(event.value);

    this.shipment = {
      ...this.shipment,
      ShipFrom: {
        ...this.shipment.ShipFrom,
        COUNTRY: event.value
      }
    };

    // Notify other components about the update
    this.sharedService.updateShipment(this.shipment);
  }

  changeCountryShipTo(event: any): void {
    this.shipment = {
      ...this.shipment,
      ShipTo: {
        ...this.shipment.ShipTo,
        COUNTRY: event.value
      }
    };

    // Notify other components about the update
    this.sharedService.updateShipment(this.shipment);
  }



  //Address Book Popup START
  openAddressBook(fromblock: any): void {
    this.currentAddressBlock = fromblock;
    this.addressbookcols = [];
    this.addressbookfilters = [];
    this.xfservice.getAddressBookTemplate().subscribe((data) => {
      this.addressbookgrid = data[0].fields;
      this.addressbookgrid.forEach((colfield) => {
        // console.log(colfield);
        let col = {
          field: '',
          header: '',
          visible: true,
          editable: false,
          fieldType: '',
          datatype: '',
        };
        col.field = colfield.fieldName;
        col.header = colfield.fieldName;
        col.editable = colfield.editable;
        col.fieldType = colfield.fieldType;
        col.datatype = colfield.datatype;
        this.addressbookfilters.push(colfield.fieldName)
        if (col.field == 'id' || col.field == 'IsActive') {
          col.visible = false;
        }
        if (col.visible) {
          this.addressbookcols.push(col);
        }
      });
      //console.log('addressbook fields are: ' + JSON.stringify(this.addressbookcols));

      this.xfservice.getMasterDataByName('addressBook').subscribe((data) => {
        this.Master_addressBook = data;
        // console.log('Address:' + data)
        this.AddressBook_dialog = true;
      });
    });
  }

  showPopup(type) {
    if(!this.isDisabled){
      this.popup.display = true;
      this.showOverlay = true;
      this.formType = type;
      this.refreshDataFlag = true;
    }
   
  };
  showPopupShipTo(): void {
    if(!this.isDisabled){
      this.shipToPopup.refreshformFlag = true;
      this.shipToPopup.showPopUp = true;
      // this.showOverlay = true;
      this.addressBook = this.shipment.ShipTo
      this.refreshDataFlag = false
    }
   
  }
  handlePopupClose() {
    this.showOverlay = false;
  }

  handleAddressSelect(address: any) {
    if (this.formType == 'ShipTo') {
      this.shipment = {
        ...this.shipment,
        ShipTo: structuredClone(address)
      };
    } else if (this.formType == 'ShipFrom') {
      this.shipment = {
        ...this.shipment,
        ShipFrom: structuredClone(address)
      };
    }
    const countryInfo = {
      shipToCountry: this.shipment.ShipTo.COUNTRY,
      shipFromCountry: this.shipment.ShipFrom.COUNTRY
    }
    // Notify other components about the update
    this.sharedService.updateShipment(this.shipment);
    this.dataService.setShipToFromData(this.shipment);
    this.sharedService.setShipmentCountryDetail(countryInfo);
    // this.showOverlay = false;
  };

  getFormValues() {
    return this.shipment
  }

  AddAddressBookError(mess) {
    this.warningPopup.showWarning(mess);
  }

  onSelectAddress(id: string) {
    this.loqateService.retrieveAddress(id).subscribe((response) => {
      const addressDetails = response.Items?.[0]; // Adjust based on actual response structure
      console.log(addressDetails)
      this.shipment.ShipTo.ADDRESS_LINE1 = addressDetails.Line1 || '';
      this.shipment.ShipTo.ADDRESS_LINE2 = addressDetails.Line2 || '';
      this.shipment.ShipTo.CITY = addressDetails.City || '';
      this.shipment.ShipTo.STATE = addressDetails.Province || '';
      this.shipment.ShipTo.ZIPCODE = addressDetails.PostalCode ? addressDetails.PostalCode.split('-')[0] : '';
      this.shipment.ShipTo.COUNTRY = addressDetails.CountryIso2 || '';
      const typeMapping = {
        'Residential': 'residential',
        'Commercial': 'commercial',
      };

      this.shipment.ShipTo.ADDRESS_TYPE = typeMapping[addressDetails.Type] || ''; // Ensure it matches dropdown values
      this.searchResults = [];
    });
  }

  query: string = '';
  searchResults: any[] = [];
  onCompanyNameInput() {
    if (this.shipment.ShipTo.ADDRESS_LINE1.length > 2) {
      this.loqateService.lookupAddress(this.shipment.ShipTo.ADDRESS_LINE1).subscribe((response) => {
        this.searchResults = response.Items; // Adjust based on actual API response structure
      });
    }
  }

}
