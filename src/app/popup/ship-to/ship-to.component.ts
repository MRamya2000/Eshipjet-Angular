import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { ERPSHIPService } from 'src/app/erpship.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { WarningPopupComponent } from '../warning-popup/warning-popup.component';
import { LoqateService } from 'src/app/loqate.service';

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
  constructor(
    private dataService: GetAllDataService,
    private service: ERPSHIPService,private loqateService:LoqateService
  ){}

  ngOnInit(): void {
    this.addressInputSubject.pipe(
      debounceTime(500) // Debounce for 300ms
    ).subscribe((inputValue: string) => {
      if (inputValue.length > 2) {
        this.loqateService.lookupAddress(this.addressBook.ADDRESS_LINE1).subscribe((response) => {
          this.searchResults = response.Items; // Adjust based on actual API response structure
        });        // Call your Loqate service
        // this.loqateService.lookupAddress(inputValue).subscribe((response) => {
        //   this.searchResults = response.Items; // Adjust based on actual API response structure
        // });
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
    if (type === 'Address') {
      // If it's an address, call the Retrieve API
      this.retrieveAddressDetails(id);
    } else if (type === 'Postcode') {
      const postcode = this.extractPostcodeFromId(id); // Extract postcode from ID
      this.findMoreDetails(postcode, id); // Pass both postcode and ID
    } else {
      // Handle other types appropriately
      this.findMoreDetails(id, id); // Provide appropriate text and id
    }
  }

  // Utility function to extract postcode from the ID string
extractPostcodeFromId(id: string): string {
  // Here you may need to implement logic to parse out the postcode from the ID
  // Assuming the ID is something like "us-lp|U2MPGZIB1H6m_iwEKgmx"
  // You'll need to replace this logic with whatever parsing is necessary.
  const parts = id.split('|');
  return parts.length > 1 ? parts[1] : id; // Adjust based on your actual ID format
}

findMoreDetails(text: string, id: string) {
  // Ensure that the required parameters are not undefined
  if (!text || !id) {
    console.error('Missing parameters for Find API:', { text, id });
    return; // Exit if parameters are not available
  }

  // Prepare the request payload with required parameters
  const params = {
    Key: "WA26-UD72-EE89-GY67",  // Your API key
    Text: text,        // Address or postcode
    Id: id,            // The ID from the selected item
  };

  this.loqateService.findMoreDetails(params).subscribe({
    next: (response) => {
      const newResults = response.Items || [];  // Ensure Items exists
      console.log('New Results:', newResults);

      // Filter the results to include only addresses
      const addressResults = newResults.filter(item => item.Type === 'Address');
      console.log('Filtered Address Results:', addressResults);

      if (addressResults.length > 0) {
        // If we find addresses, let the user select one
        this.searchResults = addressResults;
      } else {
        // Continue drilling down if no addresses found
        if (newResults.length > 0) {
          const firstResult = newResults[0];
          console.log('Drilling down to:', firstResult);
          this.onSelectAddress(firstResult.Id, firstResult.Type);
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
    this.loqateService.retrieveAddress(id).subscribe((response) => {
      const addressDetails = response.Items?.[0];
      
      if (addressDetails) {
        this.addressBook.ADDRESS_LINE1 = addressDetails.Line1 || '';
        this.addressBook.ADDRESS_LINE2 = addressDetails.Line2 || '';
        this.addressBook.CITY = addressDetails.City || '';
        this.addressBook.STATE = addressDetails.Province || '';
        this.addressBook.ZIPCODE = addressDetails.PostalCode ? addressDetails.PostalCode.split('-')[0] : '';
        this.addressBook.COUNTRY = addressDetails.CountryIso2 || '';
        const typeMapping = {
          'Residential': 'residential',
          'Commercial': 'commercial',
        };
    
        this.addressBook.ADDRESS_TYPE = typeMapping[addressDetails.Type] || ''; // Ensure it matches dropdown values
        // Update any other fields as necessary
      }
  
      // Clear search results after selection
      this.searchResults = [];
    });
  }
  
  
  
  saveShipTo(): void{
    if(this.headerTitle=='Create Address'){
      if (this.validform()){
        this.service.updateShipToDetails(this.addressBook).subscribe((data) => {
          this.showPopUp = false;
          this.ngOnInit();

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
    this.showPopUp = false;
  }

  ngOnDestroy() {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
}

validform(){
  if(!this.addressBook.COMPANY){
    this.formError.emit('Company name is required');
    return false
  }
  else if(!this.addressBook.CONTACT){
    this.formError.emit('Contact name is required');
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
