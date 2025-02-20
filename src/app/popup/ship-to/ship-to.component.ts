import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { ERPSHIPService } from 'src/app/erpship.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { WarningPopupComponent } from '../warning-popup/warning-popup.component';
import { LoqateService } from 'src/app/loqate.service';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-ship-to',
  templateUrl: './ship-to.component.html',
  styleUrl: './ship-to.component.scss'
})
export class ShipToComponent implements OnInit, OnDestroy {

  showPopUp: boolean = false;
  private ngUnsubscribe = new Subject<void>();
  @Input() shipment : any;
  @Input() isDisabled = false;
  @Input() addressTypes: any;
  @Input() countries: any;
  @Output() formError: EventEmitter<any> = new EventEmitter<any>();
  @Input() headerTitle: any='Create Address';
  @Output() shipFromResponse: EventEmitter<any> = new EventEmitter<any>();

  addressBook:any;
  locationId: any;
  refreshformFlag: boolean = true;
  constructor(
    private dataService: GetAllDataService,
    private service: ERPSHIPService,private loqateService:LoqateService,
    private defaultLocationService: DefaultLocationService,
    private cookieService: CookieService,

  ){}

  ngOnInit(): void {
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.addressInputSubject.pipe(
      debounceTime(500) // Debounce for 500ms
    ).subscribe((inputValue: string) => {
      if (inputValue.length > 2) {
        this.loqateService.lookupAddress(this.addressBook.ADDRESS_LINE1).subscribe((response) => {
          // Clean the description for each item
          this.searchResults = response.Items.map(item => ({
            ...item,
            Description: this.cleanDescription(item.Description)
          }));
        });
      }
    });
    this.addressBook={
      COMPANY: '',
      CONTACT: '',
      ADDRESS_LINE1: '',
      ADDRESS_LINE2: '',
      ADDRESS_LINE3: '',
      CITY: '',
      STATE: '',
      ZIPCODE: '',
      COUNTRY: '',
      PHONE: '',
      EMAIL: '',
      AddressType:'',
      IsActive:true
  }
  console.log(this.addressTypes);
  }

  resetData()
  { this.addressBook={
    COMPANY: '',
    CONTACT: '',
    ADDRESS_LINE1: '',
    ADDRESS_LINE2: '',
    ADDRESS_LINE3: '',
    CITY: '',
    STATE: '',
    ZIPCODE: '',
    COUNTRY: '',
    PHONE: '',
    EMAIL: '',
    AddressType:'',
    IsActive:true
}
  }

  // Utility function to clean the description
cleanDescription(description: string): string {
  // Remove unwanted substrings; adjust the regex or condition as needed
  return description.replace(/ - \d+ Addresses$/, '').trim();
}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['shipment'] && this.shipment) {    
      this.addressBook={
        COMPANY: this.shipment.COMPANY,
      CONTACT: this.shipment.CONTACT,
      ADDRESS_LINE1: this.shipment.ADDRESS_LINE1,
      ADDRESS_LINE2: this.shipment.ADDRESS_LINE2,
      ADDRESS_LINE3: this.shipment.ADDRESS_LINE3,
      CITY: this.shipment.CITY,
      STATE: this.shipment.STATE,
      ZIPCODE: this.shipment.ZIPCODE,
      COUNTRY: this.shipment.COUNTRY,
      PHONE: this.shipment.PHONE,
      AddressType: this.shipment.AddressType,
      EMAIL: this.shipment.EMAIL,
      IsActive:true
      }
    }
  }
  onSelectAddress(id: string, type: string) {
    // Reset any previous selections
    this.resetData(); 

    if (type === 'Address') {
        this.retrieveAddressDetails(id);
    } else if (type === 'Postcode') {
        const postcode = this.extractPostcodeFromId(id);
        this.findMoreDetails(postcode, id);
    } else {
        // General case for other types
        this.findMoreDetails(id, id);
    }
}

  
  // Utility function to extract postcode from the ID string
  extractPostcodeFromId(id: string): string {
    // Assuming the format is "us-lp|XXXXXX", adjust parsing logic accordingly
    const parts = id.split('|');
    return parts.length > 1 ? parts[1] : id;
  }
  
  findMoreDetails(text: string, id: string) {
    if (!text || !id) {
        console.error('Missing parameters for Find API:', { text, id });
        return; // Exit if parameters are not available
    }

    const params = {
        Key: "UH54-WF14-CG11-HW19",
        Text: text,
        Id: id,
        Countries: "USA" // Ensure it's scoped to the USA
    };

    this.loqateService.findMoreDetails(params).subscribe({
        next: (response) => {
            const newResults = response.Items || [];
            console.log('New Results:', newResults);

            // Filter the results for addresses relevant to JP Morgan
            const jpMorganAddresses = newResults.filter(item => 
                item.Type === 'Address' && 
                this.isJPMorganAddress(item.Text)
            );
            console.log('JP Morgan Address Results:', jpMorganAddresses);

            if (jpMorganAddresses.length > 0) {
                this.searchResults = jpMorganAddresses; // Show found addresses to the user
            } else {
                // Drilling down logic if no JP Morgan addresses found
                if (newResults.length > 0) {
                    const firstResult = newResults[0];
                    console.log('Drilling down to:', firstResult);
                    this.onSelectAddress(firstResult.Id, firstResult.Type); // Recursive call for more details
                } else {
                    console.log('No further results to drill down.');
                }
            }
        },
        error: (error) => {
            console.error('Error fetching more details:', error);
        }
    });
}

retrieveAddressDetails(id: string) {
  this.loqateService.retrieveAddress(id).subscribe({
      next: (response) => {
          const addressDetails = response.Items?.[0];
          
          if (addressDetails) {
              // Update addressBook fields accordingly
              this.addressBook.ADDRESS_LINE1 = addressDetails.Line1 || '';
              this.addressBook.ADDRESS_LINE2 = addressDetails.Line2 || '';
              this.addressBook.CITY = addressDetails.City || '';
              this.addressBook.STATE = addressDetails.Province || '';
              this.addressBook.ZIPCODE = addressDetails.PostalCode ? addressDetails.PostalCode.split('-')[0] : '';
              this.addressBook.COUNTRY = addressDetails.CountryIso2 || '';

              // Update AddressType mapping if necessary
              const typeMapping = {
                  'Residential': 'Residential',
                  'Commercial': 'Commercial',
              };
              this.addressBook.AddressType = typeMapping[addressDetails.Type] || ''; // Ensure it matches dropdown values
          }
          // Clear search results after selection
          this.searchResults = [];
      },
      error: (error) => {
          console.error('Error retrieving address details:', error);
      }
  });
}

  isJPMorganAddress(address: string): boolean {
    const jpMorganAddressList = [
        "383 Madison Avenue",
        "10 South Dearborn Street",
        "560 Mission Street",
        "707 Wilshire Boulevard",
        "712 Main Street",
        "25 Bank Street, Canary Wharf",
        "200 Capital Dock",
        "14 Place Vendôme",
        "Taunustor 1, TaunusTurm",
        "Via Catena 4",
        "Paseo de la Castellana 31",
        "European Convention Center",
        "Avenue des Arts 3-4-5",
        "Herengracht 466",
        "28th Floor, Chater House, 8 Connaught Road Central",
        "168 Robinson Road, #15-01 Capital Tower",
        "1-9-2 Otemachi, Chiyoda-ku",
        "Level 46, Shanghai Tower",
        "Building 1, Financial Street",
        "Level 18, 85 Castlereagh Street",
        "J.P. Morgan Tower, Off CST Road, Kalina, Santacruz East"
    ];

    return jpMorganAddressList.some(jpAddress => address.includes(jpAddress));
}

  
  
  
  saveShipTo(): void{
    if(this.headerTitle=='Create Address'){
      if (this.validform()){
        this.service.updateShipToDetails(this.addressBook).subscribe((data) => {
          this.showPopUp = false;
          this.ngOnInit();
          this.defaultLocationService.refreshDefaultLocation(this.locationId);

        })
      }
    }else{
      this.shipFromResponse.emit(this.addressBook);
      this.showPopUp = false;
      this.ngOnInit();
    }
    
    
  }

  query: string = '';
searchResults: any[] = [];
// onCompanyNameInput() {
//   if (this.addressBook.ADDRESS_LINE1.length > 2) {
//     this.loqateService.lookupAddress(this.addressBook.ADDRESS_LINE1).subscribe((response) => {
//       this.searchResults = response.Items; // Adjust based on actual API response structure
//     });
//   }
// }
addressInputSubject: Subject<string> = new Subject<string>();

onCompanyNameInput() {
  // Emit the current value of ADDRESS_LINE1
  this.addressInputSubject.next(this.addressBook.ADDRESS_LINE1);
}

  cancelShipTo(): void {
    this.refreshformFlag = false;
    this.showPopUp = false;
    this.resetData();
  }

  ngOnDestroy() {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
}

validform(){
  if(!this.addressBook.CONTACT){
    this.formError.emit('Contact name is required');
    return false

  }
  else if(!this.addressBook.COMPANY){
    this.formError.emit('Company name is required');
    return false
  }
   
  else if(!this.addressBook.ADDRESS_LINE1){
    this.formError.emit('Address Line1 is required');
    return false
  }
  else if(!this.addressBook.ADDRESS_LINE2){
    this.formError.emit('Address Line2 is required');
    return false
  }
  else if(!this.addressBook.CITY){
    this.formError.emit('City is required');
    return false
  }
  else if(!this.addressBook.STATE){
    this.formError.emit('State is required');
    return false
  }
  else if(!this.addressBook.ZIPCODE){
    this.formError.emit('Zip Code is required');
    return false
  }
  else if(!this.addressBook.COUNTRY){
    this.formError.emit('Country is required');
    return false
  }
  else if(!this.addressBook.EMAIL){
    this.formError.emit('Email is required');
    return false
  }
  else if(!this.addressBook.PHONE){
    this.formError.emit('Phone is required');
    return false
  }
  else if(!this.addressBook.AddressType){
    this.formError.emit('Address Type is required');
    return false
  }
  return true
}

}
