import { ChangeDetectorRef, Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { SharedService } from 'src/app/services/ship-now/shared.service';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';

@Component({
  selector: 'app-international-details',
  templateUrl: './international-details.component.html',
  styleUrl: './international-details.component.scss'
})
export class InternationalDetailsComponent implements OnInit {
  InternationalAddInfo: any;
  EUCountriesList: any;
  isInternationalFlag: boolean = false;
  countriesOptions: any;
  disableFieldsFlag: boolean;
  updatedFromCountry: any;
  updatedToCountry: any;
  constructor(private dataService: GetAllDataService, private sharedService: SharedService,
    private cdr: ChangeDetectorRef, private defaultLocationService: DefaultLocationService) { }
  @Input() shipment!: any;
  @Input() refreshFlag: boolean = false;

  shipMethods = [
    { label: 'Ship Method 1', value: 'Ship Method 1' },
    { label: 'Ship Method 2', value: 'Ship Method 2' }
  ];

  DocumentsContentType = [{ value: '', label: 'Select' },
  { value: 'DERIVED', label: 'Derived' },
  { value: 'DOCUMENTS_ONLY', label: 'Documents_Only' },
  { value: 'NON_DOCUMENTS', label: 'Non_Documents' }
  ];

  ReasonForExport = [{ value: '', label: 'Select' },
  { value: 'SOLD', label: 'Sold' },
  { value: 'SAMPLE', label: 'Sample' },
  { value: 'NOT_SOLD', label: 'Not Sold' },
  { value: 'GIFT', label: 'Gift' },
  { value: 'PERSONAL_EFFECTS', label: 'Personal Effects' },
  { value: 'REPAIR_AND_RETURN', label: 'Repair and Return' },
  { value: 'MERCHANDISE', label: 'Merchandise' }
  ];
  INTDutiesTaxes = [{ value: '', label: 'Select' },
  { value: 'RECIPIENT', label: 'Recipient' },
  { value: 'SENDER', label: 'Sender' },
  { value: 'THIRDPARTY', label: 'ThirdParty' },
  { value: 'COLLECT', label: 'Collect' }
  ];
  B13AFilingOption = [{ value: '', label: 'Select' },
  { value: 'NOT_REQUIRED', label: 'Not_Required' },
  { value: 'FEDEX_TO_STAMP', label: 'Fedex_To_Stamp' },
  { value: 'FILED_ELECTRONICALLY', label: 'Filed_ElectronicallY' },
  { value: 'MANUALLY_ATTACHED', label: 'Manually_Attached' },
  { value: 'SUMMARY_REPORTING', label: 'Summary_Reporting' }
  ];


  serviceTypes = [
    { label: 'Service 1', value: 'Service 1' },
    { label: 'Service 2', value: 'Service 2' }
  ];

  paymentTypes = [
    { label: 'Payment 1', value: 'Payment 1' },
    { label: 'Payment 2', value: 'Payment 2' }
  ];

  costCenters = [
    { label: 'Cost Centre 1', value: 'Cost Centre 1' },
    { label: 'Cost Centre 2', value: 'Cost Centre 2' }
  ];

  selectedShipMethod: string = "";
  selectedServiceType: string = "";
  carrierId: string = "";
  accountNumber: string = "";
  selectedPaymentType: string = "";
  selectedCostCenter: string = "";
  poNo: string = "";
  invoiceNo: string = "";
  notes: string = "";
  packedItems: any = [];
  Dimensions: any;
  productDetails;
  displayDialog;
  showOverlay;
  selectedProduct;
  displayProductDetails;
  UON_Options=[{label: 'Select', value: '',},{ label: 'LBS', value: 'LB' }, { label: 'KGS', value: 'KG' }];

  ngOnInit(): void {
    this.resetForm();
    this.loadLocationMasterData();
    this.sharedService.shipment$.subscribe(updatedShipment => {
      if (updatedShipment) {
        this.shipment = updatedShipment;
        this.updatedFromCountry = this.shipment?.ShipFrom?.COUNTRY;
        this.updatedToCountry = this.shipment?.ShipTo?.COUNTRY;
        // Log the received shipment data
        this.loadInternationalPackData();
        if(this.updatedToCountry && this.updatedFromCountry && (this.updatedToCountry != this.updatedFromCountry) && !(this.EUCountriesList.includes(this.updatedToCountry) && this.EUCountriesList.includes(this.updatedFromCountry))){
          this.InternationalAddInfo.isDutiable = true;
          this.isInternationalFlag = true;
        }else{
          this.InternationalAddInfo.isDutiable = false;
          this.isInternationalFlag = false;
        }
      }
    });
  }

  deleteAll() {
    this.packedItems = [];
  }

  onInputChange() {
    this.dataService.setPackingInfoData(this.packedItems);
  }

  getProducts(item) {
    this.selectedProduct = item;
    this.displayProductDetails = true;
    this.showOverlay = true;
  }

  deleteProductHU(i: number, hu: number | string) {
    // Find the package by HU
    const index = this.shipment.Packages.findIndex(pkg => pkg.HU == hu);
    if (index !== -1) {
      // Extract ItemsInfo from the package before deletion
      const itemsInfo = this.shipment.Packages[index].ItemsInfo || [];
      // Remove from packedItems
      const packedItemIndex = this.packedItems.findIndex(item => item.hu === hu);
      if (packedItemIndex !== -1) {
        this.packedItems.splice(packedItemIndex, 1);
      } else {
      }
      // Remove the package from the array by creating a new array reference
      this.shipment.Packages = [
        ...this.shipment.Packages.slice(0, index),
        ...this.shipment.Packages.slice(index + 1)
      ];

      // Bind ItemsInfo data to this.products
      this.bindItemsInfoToProducts(itemsInfo);

      this.onInputChange();
      this.dataService.setPackingInfoData(this.shipment.Packages);
    } else {
    }
  }

  // Method to bind ItemsInfo to this.products
  bindItemsInfoToProducts(itemsInfo: any[]): void {
    itemsInfo.forEach(item => {
      const newProduct = {
        product: item.ProductNo || '',
        description: item.Description || '',
        totalQuantity: item.Quantity || 0,
        balanceQuantity: item.Quantity || 0,
        partialQuantity: item.Partial || 0,
        s: item.s || false,
        isDG: item.isDG || false,
      };
      //this.products.push(newProduct);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['shipment'] && this.shipment) {
      if(this.shipment.HeaderInfo.Status == 'Shipped' || this.shipment.HeaderInfo.Status == 'Cancelled' ){
        this.disableFieldsFlag = true;
      }else{
        this.disableFieldsFlag = false;
      }
      console.log(this.shipment);
      this.packedItems = []; // Reset packedItems
      const internationalHU = this.shipment?.InternationalDetails,
            shipFrom = this.shipment.ShipFrom,
            shipTo = this.shipment.ShipTo;
      this.InternationalAddInfo.INTDutiesTaxes = internationalHU?.INTDutiesTaxes ?? 'RECIPIENT';
      this.InternationalAddInfo.PayorZipCode = internationalHU?.PayorZipCode ?? '';
      this.InternationalAddInfo.ITNXTNSEDEEI = internationalHU?.ITNXTNSEDEEI ?? '';
      this.InternationalAddInfo.ATLASMRN = internationalHU?.ATLASMRN ?? '';
      this.InternationalAddInfo.IncoTermLocation = internationalHU?.IncoTermLocation ?? '';
      this.InternationalAddInfo.CustomDecValCurrency = internationalHU?.CustomDecValCurrency ?? '';
      this.InternationalAddInfo.DutiesAccount = internationalHU?.DutiesAccount ?? '';
      this.InternationalAddInfo.PayorCountryCode = internationalHU?.PayorCountryCode ?? '';
      this.InternationalAddInfo.ShipFromTax = internationalHU?.ShipFromTax ?? '';
      this.InternationalAddInfo.BookingConfirm = internationalHU?.BookingConfirm ?? '';
      this.InternationalAddInfo.ShipToTax = internationalHU?.ShipToTax ?? '';
      this.InternationalAddInfo.ReasonForExport = internationalHU?.ReasonForExport ?? 'SOLD';
      this.InternationalAddInfo.FreightForwarderTax = internationalHU?.FreightForwarderTax ?? '';
      this.InternationalAddInfo.Permit = internationalHU?.Permit ?? '';
      this.InternationalAddInfo.B13AFilingOption = internationalHU?.B13AFilingOption ?? '';
      this.InternationalAddInfo.CustomDecVal = internationalHU?.CustomDecVal ?? '';
      this.InternationalAddInfo.CompliStatement = internationalHU?.CompliStatement ?? '';
      this.InternationalAddInfo.DocumentsContentType = internationalHU?.DocumentsContentType ?? '';
      if(shipFrom.COUNTRY !=shipTo.COUNTRY){
        this.InternationalAddInfo.isDutiable = true;
        this.isInternationalFlag = true;
          if(this.EUCountriesList?.length && this.EUCountriesList?.includes(shipTo.COUNTRY) && this.EUCountriesList?.includes(shipFrom.COUNTRY)) {
            this.InternationalAddInfo.isDutiable = false;
            this.isInternationalFlag = false;
          }
      }else{
        this.InternationalAddInfo.isDutiable = false;
        this.isInternationalFlag = false;
      }

      for (let i = 0; i < internationalHU?.ItemInfo?.length; i++) {
        const newPackItem = {
          HU: internationalHU?.ItemInfo[i]?.HU ?? '',
          id: internationalHU?.ItemInfo[i]?.id ?? '',
          licenseNo: internationalHU?.ItemInfo[i]?.LicenseNo ?? '',
          ecc: internationalHU?.ItemInfo[i]?.ECCN ?? '',
          uom: internationalHU?.ItemInfo[i]?.UOM ?? '',
          currency: internationalHU?.ItemInfo[i]?.Currency ?? '',
          CountryofMFR: internationalHU?.ItemInfo[i]?.CountryofMFR ?? '',
          harmonized: internationalHU?.ItemInfo[i]?.HTSCode ?? '',
          weight: internationalHU?.ItemInfo[i]?.UnitWeight ?? '',
          unitValue: internationalHU?.ItemInfo[i]?.UnitCost ?? '',
          balanceQuantity: internationalHU?.ItemInfo[i]?.Balance,
          description: internationalHU?.ItemInfo[i]?.Description,
          dimensionvalue: internationalHU?.ItemInfo[i]?.dimensionvalue,
          epc: internationalHU?.ItemInfo[i]?.epc,
          isDG: internationalHU?.ItemInfo[i]?.IsDG,
          isSerial: internationalHU?.ItemInfo[i]?.IsSerial,
          partialQuantity: internationalHU?.ItemInfo[i]?.Partial,
          product: internationalHU?.ItemInfo[i]?.ProductNo,
          totalQuantity: internationalHU?.ItemInfo[i]?.Quantity,
        };
        this.packedItems.push(newPackItem);
      }
     this.checkInternational();
    }
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
      this.packedItems = []
      if (this.shipment) {
        this.shipment = null;
      }
      this.disableFieldsFlag = false;
      this.resetForm();
    }
  }
  getFormValues() {
    const processPackages = (packages, key) => {
      const response = structuredClone(packages);
      if (response) {
        const extractDimension = (dimension) => {
          if (dimension === 'Select') return '';
          return dimension?.match(/\(([^)]+)\)/)?.[1] || dimension;
        };

        for (let i = 0; i < response?.length; i++) {
          const currentResponse = response[i];
          const mainDimenValue = extractDimension(currentResponse[key]);
          currentResponse[key] = mainDimenValue;

          const itemsInfo = currentResponse?.ItemsInfo;
          if (itemsInfo) {
            for (let j = 0; j < itemsInfo?.length; j++) {
              const dimenValue = extractDimension(itemsInfo[j]?.[key]);
              itemsInfo[j][key] = dimenValue || mainDimenValue;
            }
          }
        }
      }
      return response;
    };
    return processPackages(this.packedItems, 'dimension');
  }

  resetForm() {
    this.InternationalAddInfo = {
      "INTDutiesTaxes": "RECIPIENT",
      "PayorZipCode": "",
      "ITNXTNSEDEEI": "",
      "ATLASMRN": "",
      "IncoTermLocation": "",
      "CustomDecValCurrency": "",
      "DutiesAccount": "",
      "PayorCountryCode": "",
      "ShipFromTax": "",
      "BookingConfirm": "",
      "ShipToTax": "",
      "ReasonForExport": "SOLD",
      "FreightForwarderTax": "",
      "Permit": "",
      "B13AFilingOption": "",
      "CustomDecVal": 0,
      "CompliStatement": "",
      "DocumentsContentType": ""
    }
  }

  loadLocationMasterData() {
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
        this.EUCountriesList = data?.eucountrylist?.map(item => item.code);
        const locationDetails = this.sharedService.getPlantedLocationDetail();
        this.InternationalAddInfo.CustomDecValCurrency = locationDetails?.Currency;
        this.countriesOptions = data.countrylist.map((item: any) => ({
          label: item.name,
          value: item.code,
          currency: item.currency,
        }));
        const defaultCountry = {
          label: 'Select',
          value: '',
          currency: '',
        };
        this.countriesOptions.sort((a, b) => a.label.localeCompare(b.label));
        this.countriesOptions.unshift(defaultCountry);
      }
    });
  }

  loadInternationalPackData() {
    this.sharedService.internationalHU$.subscribe(internationalHU => {
      if (internationalHU) {
        this.checkInternational();
        // Assuming packedItems is initialized as an empty array
        this.packedItems = [];
        if (this.isInternationalFlag) {
          // Prepare the new pack item based on the data received
          let idCount = 0;
          for (let j = 0; j < internationalHU?.length; j++) {
            for (let i = 0; i < internationalHU?.[j]?.ItemsInfo.length; i++) {
              idCount += 1;
              const newPackItem = {
                HU: internationalHU[j]?.HU ?? '',
                licenseNo: internationalHU[j]?.ItemsInfo[i]?.LicenseNo ?? '',
                ecc: internationalHU[j]?.ItemsInfo[i]?.ECCN ?? '',
                uom: internationalHU[j]?.ItemsInfo[i]?.UOM ?? '',
                currency: internationalHU[j]?.ItemsInfo[i]?.Currency ?? '',
                CountryofMFR: internationalHU[j]?.ItemsInfo[i]?.CountryofMFR ?? '',
                harmonized: internationalHU[j]?.ItemsInfo[i]?.HTSCode ?? '',
                weight: internationalHU[j]?.ItemsInfo[i]?.unitWeight ?? '',
                unitValue: internationalHU[j]?.ItemsInfo[i]?.unitCost ?? '',
                balanceQuantity: internationalHU[j]?.ItemsInfo[i]?.balanceQuantity,
                description: internationalHU[j]?.ItemsInfo[i]?.description,
                dimensionvalue: internationalHU[j]?.ItemsInfo[i]?.dimensionvalue,
                dimension: internationalHU[j]?.ItemsInfo[i]?.dimension,
                epc: internationalHU[j]?.ItemsInfo[i]?.epc,
                isDG: internationalHU[j]?.ItemsInfo[i]?.isDG,
                isSerial: internationalHU[j]?.ItemsInfo[i]?.isSerial,
                partialQuantity: internationalHU[j]?.ItemsInfo[i]?.partialQuantity,
                product: internationalHU[j]?.ItemsInfo[i]?.product,
                totalQuantity: internationalHU[j]?.ItemsInfo[i]?.partialQuantity,
                id: idCount,
              };
              this.packedItems.push(newPackItem);
              const quantity = parseFloat(newPackItem.totalQuantity);
              const unitValue = parseFloat(newPackItem.unitValue);
              if (quantity && unitValue) {
                let CustomDecVal = quantity * unitValue;
                this.InternationalAddInfo.CustomDecVal += CustomDecVal;
              }
            }
          }
        }
        this.onChangeCustomDecVal(event);
      }

    });

  }

  onChangeCustomDecVal(event: Event) {
    this.unitValidateInput(event)
    this.InternationalAddInfo.CustomDecVal = 0;
    this.packedItems.forEach(item => {
      const quantity = parseFloat(item.totalQuantity);
      const unitValue = parseFloat(item.unitValue);
      if (quantity && unitValue) {
        let CustomDecVal = quantity * unitValue;
        this.InternationalAddInfo.CustomDecVal += CustomDecVal;
      }
    });
    this.InternationalAddInfo.CustomDecVal = this.InternationalAddInfo.CustomDecVal.toFixed(3);
  }

  currencyHUInputUppercase(event: Event, index: number) {
    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value;

    inputElement.value = inputValue.toUpperCase(); 
    this.packedItems[index].currency = inputElement.value; 
    console.log(this.packedItems[index])
  }

  currencyUpperCase(event: Event) {
     const inputElement = event.target as HTMLInputElement;
     const inputValue = inputElement.value;

     inputElement.value = inputValue.toUpperCase();
     this.InternationalAddInfo.CustomDecValCurrency = inputElement.value;

     console.log( this.InternationalAddInfo.CustomDecValCurrency)

  }

  unitValidateInput(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    let inputValue = inputElement.value;
  
    const pattern = /^[0-9]+(\.[0-9]{0,5})?$/;
  
    if (pattern.test(inputValue)) {
      inputValue = inputElement.value;
    } else if (inputValue) {
      inputValue = inputValue?.replace(/[^0-9.]/g, '');  
  
      const decimalIndex = inputValue.indexOf('.');
      if (decimalIndex !== -1) {
        const decimalPart = inputValue.slice(decimalIndex + 1);
        if (decimalPart.length > 5) {
          inputValue = inputValue.slice(0, decimalIndex + 6); 
        }
      }
  
      inputElement.value = inputValue;
      inputValue = inputElement.value;
    }
  }

  checkInternational(){
    if (this.shipment) {
      var shipFromCountry = this.shipment?.ShipFrom?.COUNTRY ?? "";
      var shipToCountry = this.shipment?.ShipTo?.COUNTRY ?? "";
    } else {
      const details = this.sharedService.getShipmentCountryDetail()
      var shipFromCountry = details?.shipFromCountry ?? "";
      var shipToCountry = details?.shipToCountry ?? "";
    }
    this.isInternationalFlag = shipFromCountry && shipToCountry ? !(this.EUCountriesList.includes(shipFromCountry) && this.EUCountriesList.includes(shipToCountry)) && shipFromCountry !== shipToCountry : false;
  }
  dutiableChange(val){
    this.isInternationalFlag = val;
  }
}
