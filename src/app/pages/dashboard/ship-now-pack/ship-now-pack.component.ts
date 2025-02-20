import { Component, OnInit, ViewChild, Input, OnChanges, SimpleChanges, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ShipNowService } from '../../../services/ship-now/ship-now.service';
import { Table } from 'primeng/table';
import { ConfirmationService, MessageService } from 'primeng/api';
import { StorageService } from '../../../services/storage.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedService } from 'src/app/services/ship-now/shared.service';
import { ERPSHIPService } from 'src/app/erpship.service';
import { DialogService } from 'primeng/dynamicdialog';
import { PackInfoComponent } from './pack-info/pack-info.component';
import { ConfirmPopupComponent } from 'src/app/popup/confirm-popup/confirm-popup.component';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CookieService } from 'ngx-cookie-service';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';
import { ShippingChargesService } from 'src/app/services/shipping-charges.service';
import { UserDataService } from 'src/app/services/user-data.service';
import { BehaviorSubject } from 'rxjs';
import { LoadingService } from 'src/app/services/loading-service.service';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { retry } from 'rxjs';
import Swal from 'sweetalert2';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface Product {
  product: string;
  totalQuantity: number;
  partialQuantity: number;
  balanceQuantity: number;
}

interface PackedItem {
  HU: string;
  Weight: string;
  WeightUnits: string;
  dimension: string;
  dimensionUnits: string;
  autopack: boolean;
  tracking: string;
  ItemsInfo: Array<{
    totalQuantity: any;
    product: string;
    partialQuantity: number;
  }>;
  id: number;
}
interface PackedBoxItem {
  product: string;
  totalQuantity: number;
  partialQuantity: number;
  balanceQuantity: number;
  HU: string;
  Weight: string;
  description: string;
  dimension: string;
  autopack: boolean;
  ItemsInfo: Array<{
    product: string;
    partialQuantity: number;
  }>;
  id: number;
}

@Component({
  selector: 'app-ship-now-pack',
  templateUrl: './ship-now-pack.component.html',
  styleUrls: ['./ship-now-pack.component.scss'],
  providers: [DialogService]
})

export class ShipNowPackComponent implements OnInit, OnChanges {
  @ViewChild('packText', { static: false }) packTextElement!: ElementRef;
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @Input() shipment!: any;
  @Input() refreshFlag: boolean = false;
  @ViewChild('adddimension') dimensionOver: OverlayPanel;
  @Input() Cartonization: boolean = false;
  enableDGTab: boolean = environment.enableDangerousGoods;
  
  dimensionForm = { "LocationId": "", "Name": "", "Length": null, "Width": null, "Height": null, "Volume": null, "dimensionvalue": "", "IsActive": true, "id": null }
  dimensionNameFlag: boolean;

  dialogColumns = [
    {
      header: 'Product Code',
      fieldName: 'ProductNo',
    },
    {
      header: 'Description',
      fieldName: 'Description',
    },
    {
      header: 'Quantity',
      fieldName: 'Quantity',
    },
    {
      header: 'EPC-RFID No',
      fieldName: 'epc',
    },
    {
      header: 'Unit Cost',
      fieldName: 'UnitCost',
    },
    {
      header: 'Unit Weight',
      fieldName: 'UnitWeight',
    },
    {
      header: 'Dimensions',
      fieldName: 'Dimension',
    },
    {
      header: 'Country of MFR',
      fieldName: 'CountryofMFR',
    },
    {
      header: 'UOM',
      fieldName: 'UOM',
    },
    {
      header: 'Currency',
      fieldName: 'Currency',
    },
    {
      header: 'License No',
      fieldName: 'LicenseNo',
    },
    {
      header: 'ECCN',
      fieldName: 'ECCN',
    },
    {
      header: "Is DG",
      fieldName: 'IsDG'
    }
    
  ]

  selectedProductColumns = [
    { header: 'Product', fieldName: 'product' },
    { header: 'Description', fieldName: 'description' },
    { header: 'Quantity', fieldName: 'partialQuantity' }
  ]

  selectedBoxColumns = [
    { header: 'Box', fieldName: 'HU' },
    { header: 'Total Product Quantity', fieldName: 'totalProductQuantity' }
  ]
  packMandatoryColumns = [
    'H.U.',
    'ERP Handling Unit',
    'Weight',
    'Weight Units',
    'Dimension',
    'Dimension Units',
    'Class',
    'Tracking',
    'Scale Weight'
  ];

  packColumns = [
    
    { header: 'H.U.', fieldName: 'HU', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'ERP Handling Unit', fieldName: 'ERPHandlingUnit', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Weight UOM', fieldName: 'Weight', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Scale Weight', fieldName: 'getScaleweight', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Weight Units', fieldName: 'WeightUnits', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Dimensions UOM', fieldName: 'dimension', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Dimension Units', fieldName: 'dimensionUnits', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Pkg Image', fieldName: 'Image', fieldType: 'button', editable: false, visible: true, datatype: 'string'},
    { header: 'Class', fieldName: 'class', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Tracking', fieldName: 'tracking', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
  ]

  productMandatoryColumns = [
    'Product Code',
    'Description',
    'EPC-RFID No',
    'Dimensions',
    'Total Qty',
    'Balance Qty',
    'Partial Qty',
    'Is Serial',
    'Is DG',
    'ERG Guide Number'
  ];

  productColumns = [
    { header: 'Product Code', fieldName: 'product', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Description', fieldName: 'Description', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'EPC-RFID No', fieldName: 'epc', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Dimensions', fieldName: 'dimension', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Total Qty', fieldName: 'totalQuantity', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Balance Qty', fieldName: 'balanceQuantity', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Partial Qty', fieldName: 'partialQuantity', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Is Serial', fieldName: 's', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Is DG', fieldName: 'isDG', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Unit Weight', fieldName: 'unitWeight', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Unit Cost', fieldName: 'unitCost', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Harmonized Code', fieldName: 'HTSCode', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Country of MFR', fieldName: 'CountryofMFR', fieldType: 'Textbox', editable: false, visible: false, datatype: 'string'},
    { header: 'UOM', fieldName: 'UOM', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Currency', fieldName: 'Currency', fieldType: 'Textbox', editable: false, visible: false, datatype: 'string'},
    { header: 'License No', fieldName: 'LicenseNo', fieldType: 'Textbox', editable: false, visible: false, datatype: 'string'},
    { header: 'ECCN', fieldName: 'ECCN', fieldType: 'Textbox', editable: false, visible: false, datatype: 'string'},
    { header: 'UN No', fieldName: 'UN', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    // { header: 'Proper Shipping Name', fieldName: 'Description', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Max Quantity Per Inner Receptacle', fieldName: 'Max Quantity Per Inner Receptacle', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Hazard ID', fieldName: 'HazardId', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    // { header: 'Unit of Measure', fieldName: 'UOM', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'ERG Guide Number', fieldName: 'ErgGuideNumber', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Hazard Class', fieldName: 'HazardClass', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Labels Required', fieldName: 'LabelsRequired', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Additional Info', fieldName: 'AdditionalInfo', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Packing Group', fieldName: 'PackingGroup', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
    { header: 'Passenger & Cargo Max Net Qty', fieldName: 'PassengerCargoMaxNetQty', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string' },
  ];
  
  palletMandatoryColumns = [
    'Pallet Id',
    'ERP Handling Unit',
    'Weight',
    'Weight Units',
    'Dimension',
    'Dimension Units',
    'Class',
    'NMFC',
    'Number of Boxes',
    'Package Type',
    'Tracking Number',
  ];
 
  palletColumns = [
    { header: 'Pallet Id', fieldName: 'HU', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'ERP Handling Unit', fieldName: 'ERPHandlingUnit', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Weight', fieldName: 'Weight', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Scale Weight', fieldName: 'getScaleweight', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Weight Units', fieldName: 'WeightUnits', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Dimensions', fieldName: 'dimension', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Dimension Units', fieldName: 'dimensionUnits', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Class', fieldName: 'class', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'NMFC', fieldName: 'NMFC', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Number of Boxes', fieldName: 'NumberofBoxes', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
    { header: 'Tracking#', fieldName: 'TrackingNumber', fieldType: 'Textbox', editable: false, visible: true, datatype: 'string'},
  ]


  dgDialogColumns = [
    {
      header: 'UN No',
      fieldName: 'UN',
    },
    {
      header: 'Proper Shipping Name',
      fieldName: 'Description',
    },
    {
      header: 'Hazard ID',
      fieldName: 'HazardId',
    },
    {
      header: 'UOM',
      fieldName: 'UOM',
    },
    {
      header: 'ERG Guide Number',
      fieldName: 'ErgGuideNumber',
    },
    {
      header: 'Hazard Class',
      fieldName: 'HazardClass',
    },
    {
      header: 'Labels Required',
      fieldName: 'LabelsRequired',
    },
    {
      header: 'Additional Info',
      fieldName: 'AdditionalInfo',
    },
    {
      header: 'Packing Group',
      fieldName: 'PackingGroup',
    },
    {
      header: 'Passenger & Cargo Max Net Qty',
      fieldName: 'PassengerCargoMaxNetQty',
    },
    {
      header: "Is DG",
      fieldName: 'isDG'
    }
  ];

  package1: any; // or a default value
  weight1: any; // or a default value
  position: string = 'center';
  products: any[] = [];
  dangerousProducts: any[] = [];
  displayBoxDetails: boolean = false;  
  box: any = [];
  packedPalletItems: any = [];
  pallet: any = [];
  displayPalletPackDialog: boolean = false;
  palletFinalColumns: any;
  displayDialog: boolean = false;
  displayDialogbox: boolean = false;
  productDetails: any = null;
  dgGoodsDetails: any = null;
  packDetails: any[] = [];
  secondTableData: any[] = [];
  packedItems: any[] = [];
  newPackedItems: any[] = [];
  displayProductDetails: boolean = false;
  selectedProduct: any = {};
  // showOverlay: boolean = false;
  @ViewChild('dt') dt: Table | undefined;
  productSelectedIndex: any;
  UON_Options=[{label: 'Select', value: '',},{ label: 'LBS', value: 'LB' }, { label: 'KGS', value: 'KG' }];


  displayedArray: any[] = []; // Data to display in the table
  page: number = 0; // Current page index
  rows = 50;
  totalRecords = 0;
  locationData: any;
  locationId: any;
  selectedProductRow = 0;
  selectedTableArray: any;
  packFinalColumns: any;
  ProductFinalColumns: any;
  countriesOptions: any;
  disableFieldsFlag: boolean;
  palletGridFinalColumns: any;
  PalletGridFlag: boolean = false;
  filteredLTLClass: any = [];
  filteredPackageType: any = [];
  userContext: any;
  ShipmentNotes:any = [];
  productSearchFilter: any;
  productDetailsBackup: any;
  dgGoodsDetailsBackup: any;
  isDGSelected: boolean;

  constructor(private ShipNowService: ShipNowService,
    private cookieService: CookieService,
    private storageService: StorageService,
    private dataService: GetAllDataService,
    private fb: FormBuilder,
    private sharedService: SharedService,
    private erpService: ERPSHIPService,
    private dialogService: DialogService,
    private defaultLocationService: DefaultLocationService,
    private freightService : ShippingChargesService,
    private userdata: UserDataService,
    private loaderService: LoadingService,
    private messageService : MessageService,
    private http : HttpClient,
    private cdr : ChangeDetectorRef,
    private sanitizer : DomSanitizer
    

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.autopackFlag) {
      return;
    }
    if (changes['shipment'] && this.shipment) {
      // Clear existing data
      this.products = [];
      this.packedItems = [];
      this.packedPalletItems = [];
      // Process shipment items
      if(this.shipment.HeaderInfo.Status == 'Shipped' || this.shipment.HeaderInfo.Status == 'Cancelled' ){
        this.disableFieldsFlag = true;
        this.form.get('scanProduct').disable();
        this.form.get('quantity').disable();
        this.form.get('package').disable();
        this.form.get('weight').disable();
      }
      else{
        this.disableFieldsFlag = false;
        this.form.get('scanProduct').enable();
        this.form.get('quantity').enable();
        this.form.get('package').enable();
        this.form.get('weight').enable();
      }
      const productItem = this.shipment.Items || [];
      for (let i = 0; i < productItem.length; i++) {
        const newProduct = {
          product: productItem[i]['ProductNo'] ?? '',
          description: productItem[i]['Description'] ?? '',
          epc: productItem[i]['epc'] ?? '',
          dimension: productItem[i]['Dimension'],
          totalQuantity: productItem[i]['Quantity'] ?? 0,
          balanceQuantity: productItem[i]['Quantity'] ?? 0,
          partialQuantity: 0,
          s: false,
          isDG: productItem[i]['IsDG'] ?? false,
          unitWeight: productItem[i]?.UnitWeight || '',
          unitCost: productItem[i]?.UnitCost || '',
          HTSCode: productItem[i]?.HTSCode || '',
          CountryofMFR: productItem[i]?.CountryofMFR || '',
          UOM: productItem?.[i]?.UOM || '',
          Currency:  productItem?.[i]?.Currency || '',
          LicenseNo :  productItem?.[i]?.LicenseNo  || '',
          ECCN :  productItem?.[i]?.ECCN  || '',
          erpPackageId : productItem?.[i]?.erpPackageId || "",
          opT1 : productItem?.[i]?.opT1 || "",
          opT2 : productItem?.[i]?.opT1 || "",

        };
        this.products.push(newProduct);
      }
      this.addProductRow();

      // Process shipment packages
      const packItem = this.shipment.Packages || [];
      for (let i = 0; i < packItem.length; i++) {
        const packProduct = packItem[i].ItemsInfo || [];
        const packProductList = [];

        for (let j = 0; j < packProduct.length; j++) {
          const newPack = {
            product: packProduct[j]['ProductNo'] ?? '',
            description: packProduct[j]['Description'] ?? '',
            totalQuantity: packProduct[j]['Quantity'] ?? 0,
            balanceQuantity: packProduct[j]['Balance'] ?? 0,
            partialQuantity: packProduct[j]['Partial'] ?? 0,
            isSerial: packProduct[j]['IsSerial'] ?? false,
            isDG: packProduct[j]['IsDG'] ?? false,
            unitWeight: packProduct[j]?.UnitWeight || '',
            unitCost: packProduct[j]?.UnitCost || '',
            HTSCode: packProduct[j]?.HTSCode || '',
            CountryofMFR:  packProduct[j]?.CountryofMFR || '',
            UOM: packProduct?.[j]?.UOM || '',
            Currency:  packProduct?.[j]?.Currency || '',
            LicenseNo :  packProduct?.[j]?.LicenseNo  || '',
            ECCN :  packProduct?.[j]?.ECCN  || '',
            Dimension: packProduct?.[j]?.Dimension  || packProduct?.[j]?.dimension || '',
            Category:  packProduct?.[j]?.Category  || '',
            Class:  packProduct?.[j]?.Class  || '',
            NMFC:  packProduct?.[j]?.NMFC  || '',
            epc: packProduct?.[j]?.epc || '',
            erpPackageId : productItem?.[i]?.erpPackageId || "",
            opT1 : productItem?.[i]?.opT1 || "",
            opT2 : productItem?.[i]?.opT1 || "",
          };
          packProductList.push(newPack);
        }

        const newPack = {
          HU: packItem[i]['HU'] ?? '',
          Weight: packItem[i]['Weight'] ?? 0,
          WeightUnits: packItem[i]['Weightunits'] ?? 0,
          dimension: packItem[i]['Dimension'] ?? 0,
          dimensionUnits: packItem[i]['DimensionUnits'] ?? 0,
          Image: packItem[i]['Image'] ?? 0,
          class: '',
          tracking: packItem[i]['TrackingNumber'] ?? '',
          ItemsInfo: packProductList,
          ERPHandlingUnit: packItem[i]?.ItemsInfo?.[0]?.['ERPHandlingUnit'],
        };
        this.packedItems.push(newPack);
      }
      this.dataService.setPackingInfoData(this.shipment.Packages);
      if(this.shipment?.Notes){
        this.ShipmentNotes = this.shipment?.Notes;
      }
      if ( this.shipment?.CarrierDetails?.CarrierType == 'LTL' && this.packedItems?.length > 0){
        this.openPalletPackInfoDialog('PackAllPallet')
      }
    }
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
      this.packedPalletItems = [];
      this.products = [];
      this.packedItems = [];
      this.productDetails = [];
      this.dgGoodsDetails = [];
      this.shipment=[];
      this.sharedService.updateinternationalHU(null);
      this.disableFieldsFlag = false;
      this.PalletGridFlag = false;
      this.ngOnInit();
    }

  }
  autopackFlag: boolean = false;
  autoscanFlag: boolean = false;
  form: FormGroup;
  ngOnInit(): void {
    this.retrieveStoredItem();
    this.userContext = this.userdata.getDecryptedCookie('usercontext');
    this.locationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.sharedService.getShipmentData().subscribe(data => {
      if (data) {
        this.shipment = data;
        let response = this.shipment.Packages;
        for (let i = 0; i < response.length; i++) {
          if (this.packedItems.length > 0) {
            this.packedItems = [];
          }
          // Calculate total weight for the current package
          const totalWeight = response[i].ItemsInfo.reduce((sum, item) => {
            const unitWeight = parseFloat(item.UnitWeight || '0');
            return sum + unitWeight;
          }, 0);
          this.packedItems.push({
            HU: response[i].HU,
            Weight: totalWeight.toFixed(2) || '',  // Correct field for weight
            WeightUnits: response[i].Weightunits,
            Dimension: response[i].Dimension || '',  // Correct field for dimension
            DimensionUnits: response[i].DimensionUnits,
            Class: '', // Adjust as needed
            Tracking: response[i].Tracking || '',  // Ensure you have this field if needed
            ItemsInfo: response[i].ItemsInfo,
            Id: response[i].id,  // Store the ID for future reference
            erpPackageId : response?.[i]?.erpPackageId || "",
            opT1 : response?.[i]?.opT1 || "",
            opT2 : response?.[i]?.opT1 || "",
          });
        }
        this.products = [];
        this.addProductRow();
      }
    });
    this.sharedService.getShipmentData().subscribe(data => {
      if (data) {
        this.autopackFlag = data;
      }
    });

    this.addProductRow(); // Automatically add one row on component initialization
    this.form = this.fb.group({
      scanProduct: [''],
      quantity: [''],
      packagetypes: [''],
      dimensions: [''],
      length: [''],
      width: [''],
      height: [''],
      package: ['1'],
      weight: ['1'],
      packingOptions:[''],
    });
    this.loadHUGrid();
  }

  retrieveStoredItem(value: any = null): void {
    // const storedItem = this.storageService.getItem<any>('data');
    // if (storedItem) {
    //   this.Dimensions = storedItem.dimensions;
    // }
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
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
        this.locationData = data;
        this.Dimensions = data.dimensions;
        this.Dimensions.forEach(item => {
          if(item.Name && item.dimensionvalue){
          item.diaplayValue = `${item.Name} (${item.dimensionvalue})`;
          }
        });
        const defaultDimension = {
          "diaplayValue": "Select"
        };
        
        const exists = this.Dimensions.some(dimension => dimension.diaplayValue === 'Select');
        if (!exists) {
          this.Dimensions.unshift(defaultDimension);
        }
        this.packagetypes = data.packagetypes;
        if (this.selectedProductRow == -1) {
          this.form.get('dimensions')?.setValue(value);
        }
        else if (this.selectedTableArray && this.selectedTableArray == 'products') {
          this.products[this.selectedProductRow]['dimension'] = value
        } else if (this.selectedTableArray && this.selectedTableArray == 'packedItems') {
          this.packedItems[this.selectedProductRow]['dimension'] = value
        }
      }
    });
  }


  addProductRow(): void {
    const newProduct = {
      product: '',
      description: '',
      totalQuantity: 0,
      balanceQuantity: 0,
      partialQuantity: 0,
      s: false,
      isDG: false,
    };
    this.products.push(newProduct);
  }
  packagetypes : any = [];
  Dimensions: any = [];
  dimensionsOptions = [
    { label: 'Small', value: 'small' },
    { label: 'Medium', value: 'medium' },
    { label: 'Large', value: 'large' }
  ];
  selectedDimensions: string = "";
  selectedPacking: string = "";

  // deleteProduct(index: number) {
  //   if (this.products.length === 1) {
  //     // Show a warning message and prevent deletion
  //     this.messageService.add({
  //       severity: 'warn',
  //       summary: 'Cannot Delete',
  //       detail: 'Failed to delete.At least one item is required.',
  //       life: 3000
  //     });
  //   } else {
  //     this.products.splice(index, 1);
  //   }
  // }

  deleteProduct(index: number) {
    if(!this.disableFieldsFlag){
      if (this.products.length === 1) {
        const product = this.products[0];
  
        // Check if the product has no data (all fields are empty or zero)
        if (!product.product && !product.description && product.totalQuantity === 0 && product.balanceQuantity === 0 && product.partialQuantity === 0) {
          // Show a warning message if there is no data
          this.warningPopup.showWarning('At least one item is required to proceed with the deletion.');
        } else {
          this.confirmPopup.showConfirm(
            'Are you sure you want to delete this product?',
            () => {
              // Proceed with the deletion if confirmed
              product.product = '';
              product.description = '';
              product.totalQuantity = 0;
              product.balanceQuantity = 0;
              product.partialQuantity = 0;
              product.isSerial = false;
              product.isDG = false;
              product.epc = '';
              product.dimension = '';
              product.CountryofMFR = '';
              product.UOM = '';
              product.Currency = '';
              product.LicenseNo = '';
              product.ECCN = '';
              product.s = '',
              product.HTSCode  = '',
              product.unitCost  = '',
              product.unitWeight  = ''
            },
            () => {
              //handle if neccessary
            },
          );
        }
      }
      else {
        this.confirmPopup.showConfirm(
          'Are you sure you want to delete this product?',
          () => {
            // Proceed with the deletion if confirmed
            this.products.splice(index, 1);
            //handle success message if neccessary
          },
          () => {
            //handle if neccessary
          }
        );
      }
  
    }
     }


  deleteProductHU(i: number, hu: number | string) {
    if (!this.shipment || !this.shipment.Packages) {
      return;
    }

    // Find the package by HU
    const index = this.shipment.Packages.findIndex(pkg => pkg.HU == hu);
    if (index !== -1) {
      // Extract ItemsInfo from the package before deletion
      const itemsInfo = this.shipment.Packages[index].ItemsInfo || [];
      // Remove from packedItems
      const packedItemIndex = this.packedItems.findIndex(item => item.HU === hu);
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
        CountryofMFR:  item?.CountryofMFR || '',
        UOM:  item?.UOM || '',
        Currency:  item?.Currency || '',
        LicenseNo :  item?.LicenseNo  || '',
        ECCN :  item?.ECCN  || '',
      };
      this.products.push(newProduct);
    });

  }


  deleteAll() {
    if(!this.disableFieldsFlag){
      if (this.products.length < 1) {
        // Show error message if trying to delete when there is only one row
        this.warningPopup.showWarning('At least one item is required to proceed with the deletion.');
      } else {
        this.confirmPopup.showConfirm(
          'Are you sure you want to delete all the product?',
          () => {
            this.products = [];
            this.selectedTableType = null; // Reset selection type
            this.addProductRow();
            //handle if required alert is neccessary.
          }
        )
  
      }
    }
   
  }

  deleteAllHU() {
    if(!this.disableFieldsFlag){
      if (this.packedItems.length === 0) {
        // Show error message if trying to delete when there is only one row
        this.warningPopup.showWarning('At least one H.U. is required to proceed with the deletion.');
      } else {
        this.confirmPopup.showConfirm(
          'Are you sure you want to delete all packed items?',
          () => {
            // Proceed with the deletion if confirmed
            // this.packedItems = [];
            let item: any = this.packedItems;
            const checkProducts = this.products.filter(x => x.product !== '' && x.description !== '');
            const checkProductExistFlag = checkProducts.length === 0;
            if (!item.autopack) {
              if (checkProductExistFlag) {
                // If no valid products exist, map the new item to products
               const package_item = this.packedItems.flatMap(pkg => pkg.ItemsInfo)
               const processed_items = this.processProducts(package_item)
              this.mapDataToProducts({ItemsInfo : processed_items});
              } else {
                // Process each item in ItemsInfo
                item?.[0]?.ItemsInfo.forEach(info => {
                  const product = this.products.find(p => p.product === info.product);
  
                  if (product) {
                    // Update quantities for an existing product
                    product.balanceQuantity += info.partialQuantity;
                    product.partialQuantity -= info.partialQuantity;
                    // Ensure balanceQuantity does not exceed totalQuantity
                    product.balanceQuantity = Math.min(product.balanceQuantity, product.totalQuantity);
                    // Ensure partialQuantity does not go below zero
                    product.partialQuantity = Math.max(product.partialQuantity, 0);
                    // Map the updated product data
                    this.mapDataToProducts(product);
                  } else {
                    // If the product is not found, map the new item to products
                    this.mapDataToProducts(item);
                  }
                });
              }
            }
            // Remove the processed item from packedItems and update data service
            this.packedItems = this.packedItems.filter(packedItem => packedItem !== item);
            this.shipment.Packages=[]
            this.packedItems = [];
            this.dataService.setPackingInfoData(this.packedItems);
            this.sharedService.updateinternationalHU(this.packedItems);
            this.updateShipmentNotes("Items are deleted successfully");
          },
          // this.alertService.showInfo('Deleted', 'All items deleted successfully.');
          () => {
            // this.alertService.showInfo('Cancelled', 'Delete action cancelled.');
          }
        );
  
      }
    }
    
  }
  selectedDimension: any;


  dimensionOptions = [
    { label: 'Dimension Option 1', value: 1 },
    { label: 'Dimension Option 2', value: 2 },
    // Add more dimension options as needed
  ];

  searchProducts(): void {
    // this.productSelectedIndex = i;
    this.displayDialog = true;
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
        this.productDetails = data.products;
        this.productDetailsBackup = data.products;
        // this.showOverlay=true;
        this.updateDisplayedData('product'); 
      }});

      const dgPayload = {
        filters: {
          locationid: JSON.parse(this.cookieService.get('role'))?.LocationId,
          rowstart: 0,
          rowend: 50,
        },
      };
      this.erpService.getMasters('dangerousgoods', dgPayload).subscribe(
        (response) => {
          console.log("Dangerous Goods Response:", response);
          
          if (response?.data?.length > 0) {
            this.dgGoodsDetails = response.data.map((item: any) => item.details);
            this.dgGoodsDetailsBackup = [...this.dgGoodsDetails];  // Backup DG data
            this.cdr.detectChanges()
            this.updateDisplayedData('dg'); 
          }
        }
      );
      

  }

  closeDialog(): void {
    this.displayDialog = false;
    this.productDetails = null;
    // this.showOverlay=false;
  }

  close() {
    this.displayDialogbox = false;
  }

  onInputChange() {
    this.dataService.setPackingInfoData(this.packedItems);
    console.log(this.products)
  }


  packAllItems(packType): void {
    const dimensionMap = this.Dimensions.reduce((acc, dimension) => {
      acc[dimension.Name] = dimension.dimensionvalue;
      return acc;
    }, {});
    // Prepare valid products by updating partialQuantity to balanceQuantity
    const validProducts = this.products
      .filter(product =>
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity >= 0
      )
      .map(product => {
        // const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: Number(product.balanceQuantity),
          balanceQuantity : 0,
          totalQuantity : Number(product.totalQuantity),
          dimensionvalue: product.Dimension
        };
      });
    console.log(validProducts);
    if (validProducts.length === 0) {
      this.warningPopup.showWarning('Please add partial quantity for at least one valid product.');
      // this.messageService.add({
      //   severity: 'warn',
      //   summary: 'Validation Error',
      //   detail: 'Please add partial quantity for at least one valid product.',
      //   life: 3000
      // });
      return;
    }

    let  totalWeight = 0;
    validProducts.forEach(product=>{
      const quantity = parseInt(product.partialQuantity);
      const unitWeight = parseFloat(product.unitWeight);
      if(quantity > 0 && unitWeight > 0){
        totalWeight += quantity *  unitWeight;
      }
      })
    // Prepare the payload
    const payload = {
      ItemsInfo: validProducts,
      SpecialServices: {},
      Weightunits: '',
      Weight: totalWeight.toFixed(2),
      DimensionUnits: '',
      Sno: 1,
      IsInternal: true,
    };

    this.ShipNowService.packAllItems(payload).subscribe((response) => {
      console.log(response.ItemsInfo);
      // response.ItemsInfo.forEach(item => {
      //   const product = this.products.find(p => p.product === item.product);
      //   console.log('product', product);

      //   if (product) {
      //     if (!product.deducted) {
      //       product.deducted = true; // Mark as deducted for future saves
      //     } else if (product.balanceQuantity >= item.partialQuantity) {
      //       product.balanceQuantity -= item.partialQuantity;
      //     } else {
      //       console.log("from here packall");
      //       this.warningPopup.showWarning('Balance quantity cannot be negative.');
      //       // this.messageService.add({
      //       //   severity: 'error',
      //       //   summary: 'Error',
      //       //   detail: 'Balance quantity cannot be negative.',
      //       //   life: 3000
      //       // });
      //       return; // Stop further processing if any product is invalid
      //     }
      //   }
      // });

      // updating this field for shipping rates 
      this.UpdatePackage(response, 'packall');

      // Ensure Items (products) stay the same unless specifically updated
      delete this.shipment?.Items;

      console.log('Updated Shipment Data:', this.shipment);
      this.freightService.setShippingChargesData(this.shipment);
      // Process each item in the response

      if(packType == 'PackAll'){
        // Check if there's already a packed item with the same ID
      let existingPackedItem = this.packedItems.find(packedItem => packedItem.HU === response.HU);
      this.products.forEach(product => {
        product.balanceQuantity = 0; // Reset balance quantity after packing
        product.partialQuantity = 0; // Reset partial quantity
      });
      let productFilter = this.products.filter(x => x.product != '' && x.totalQuantity != '0');
      // Remove the filtered items from the original array
      this.products = this.products.filter(x => !(
        productFilter.some(filteredItem =>
          filteredItem.product === x.product && filteredItem.totalQuantity === x.totalQuantity
        )
      ));
      if (existingPackedItem) {
        // Merge ItemsInfo for existing packed item
        response.ItemsInfo.forEach(item => existingPackedItem.ItemsInfo.push(item));
      } else {
        // Add a new packed item if it doesn't exist
        this.packedItems.push({
          HU: response.HU,
          Weight: response.Weight || '11',
          WeightUnits: response.Weightunits,
          dimension: response.ItemsInfo?.[0]?.dimension || '',
          dimensionUnits: response.DimensionUnits,
          class: '', // You may need to adjust this field if needed
          tracking: response.tracking || '',
          ItemsInfo: response.ItemsInfo,
          id: response.id,  // Store the ID for future reference,
          isDG: false,
        });
        this.updateShipmentNotes("Items are packed successfully");
        this.dataService.setPackingInfoData(this.packedItems);
        this.sharedService.updateinternationalHU(this.packedItems);
        console.log(this.packedItems);
        console.log(this.shipment);

      }
      this.dataService.setPackingInfoData(this.packedItems);
      }
    if (this.products.length === 0) {
        for (let i = 0; i < 1; i++) {
          this.products.push({
            product: '',
            description: '',
            totalQuantity: 0,
            balanceQuantity: 0,
            partialQuantity: 0,
            isSerial: false,
            isDG: false,
          });
        }
      }
      // Show success toast
      //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
    }, (error) => {
      // Show error toast
      this.warningPopup.showWarning('Failed to pack items. Please try again.');
      // this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to pack items. Please try again.', life: 3000 });
    });
  }

  updateArray(originalArray, itemToRemove, newItem) {
    // Remove item based on criteria (e.g., matching 'product' and 'description')
    let updatedArray = originalArray.filter(item =>
      !(item.product === itemToRemove.product && item.description === itemToRemove.description)
    );

    // Add new item
    updatedArray.push(newItem);

    return updatedArray;
  }


  removeItem(index: number): void {
    this.secondTableData.splice(index, 1);
  }

  deletePackDetail(index: number): void {
    this.packDetails.splice(index, 1);
  }
  setFocus(i) {

  }

  // get isDGProductSelected(): boolean {
  //   return this.products.some(product => product.isDG); // Checks if any DG product exists
  // }
  
  // get isRegularProductSelected(): boolean {
  //   return this.products.some(product => !product.isDG); // Checks if any regular product exists
  // }

  selectedTableType: 'product' | 'dg' | null = null; // Track selected table
  
  selectProduct(product: any, i: number): void {
    console.log(product);
    // this.showOverlay = false;

    if (this.selectedTableType === 'dg') {
      this.warningPopup.showWarning('You can not combine DG package with non DG package.');
      return;
    }
  
    this.selectedTableType = 'product'; // Lock selection to product table


    // Extract relevant details from the selected product
    const mappedProduct = {
      product: product.ProductNo || '', // Map ProductNo
      description: product.Description || '', // Map Description
      totalQuantity: parseInt(product.Quantity, 10) || 0, // Assuming 'Quantity' is part of the data structure
      balanceQuantity: parseInt(product.Quantity, 10) || 0, // Balance quantity is not available in the JSON, set to 0
      partialQuantity: 0, // Initialize partial quantity as 0
      isSerial: product.IsSerial || false, // Map IsSerial
      isDG: product.IsDG || false, // Map IsDG
      epc: product.epc,
      unitWeight: product?.UnitWeight || '',
      unitCost: product?.UnitCost || '',
      HTSCode: product?.HTSCode || '',
      dimension: product?.Dimension || '',
      CountryofMFR:  product?.CountryofOrigin || '',
      UOM:  product?.UOM || '',
      Currency:  product?.Currency || '',
      LicenseNo :  product?.LicenseNo  || '',
      ECCN :  product?.ECCN  || '',
      UN: product.UN || '', 
      Carrier: product.Carrier || '',
      TransportMode: product.TransportMode || '',
      Description: product.Description || '', 
      Destination: product.Destination || '',
      HazardId: product.HazardId || '',
      // UOM: product.UOM || '',
      ErgGuideNumber: product.ErgGuideNumber || '',
      HazardClass: product.HazardClass || '',
      LabelsRequired: product.LabelsRequired || '',
      AdditionalInfo: product.AdditionalInfo || '',
      PackingGroup: product.PackingGroup || '',
      PassengerCargoMaxNetQty: product.PassengerCargoMaxNetQty || ''
    };
    // Check if the product is not empty and index i is valid
    this.products.push(mappedProduct);
    this.products = this.products.filter(x => x.product !== '');
    // Close the dialog
    this.displayDialog = false;
  }

  mapProduct = (dgProduct: any) => {
    return Object.keys(dgProduct).reduce((acc, key) => {
        acc[key] = dgProduct[key] !== undefined ? dgProduct[key] : dgProduct[key];
        return acc;
    }, {} as any);
};


  selectDGProduct(dgProduct: any, i: number): void {

    if (this.selectedTableType === 'product') {
      this.warningPopup.showWarning('You can not combine DG package with non DG package.');
      return;
    }
  
    this.selectedTableType = 'dg'; // Lock selection to DG table

    // const mappedProduct = {
    //       UN: dgProduct.UN || '', 
    //       Carrier: dgProduct.Carrier || '',
    //       TransportMode: dgProduct.TransportMode || '',
    //       Description: dgProduct.Description || '', 
    //       Destination: dgProduct.Destination || '',
    //       HazardId: dgProduct.HazardId || '',
    //       UOM: dgProduct.UOM || '',
    //       ErgGuideNumber: dgProduct.ErgGuideNumber || '',
    //       HazardClass: dgProduct.HazardClass || '',
    //       LabelsRequired: dgProduct.LabelsRequired || '',
    //       AdditionalInfo: dgProduct.AdditionalInfo || '',
    //       PackingGroup: dgProduct.PackingGroup || '',
    //       PassengerCargoMaxNetQty: dgProduct.PassengerCargoMaxNetQty || ''
    // };

//   mapProduct = (dgProduct: any) => {
//     return Object.keys(dgProduct).reduce((acc, key) => {
//         acc[key] = dgProduct[key] !== undefined ? dgProduct[key] : dgProduct[key];
//         return acc;
//     }, {} as any);
// };

//   selectDGProduct(dgProduct: any, i: number): void {
//    console.log(dgProduct);
//    console.log(this.shipment);
   const mappedProduct = this.mapProduct(dgProduct);
       console.log(mappedProduct)
      this.products.push(mappedProduct); // Add to dgGoodsDetails
      this.products = this.products.filter(x => x.product !== '');
      this.cdr.detectChanges();
  
    // Close the dialog
    this.displayDialog = false;

  }

  // selectProduct(selectedItem: any, i: number, isDG: boolean): void {
  //   console.log(selectedItem);
  //   const mappedProduct = {
  //     product: selectedItem.ProductNo || '',
  //     description: selectedItem.Description || '',
  //     totalQuantity: parseInt(selectedItem.Quantity, 10) || 0,
  //     balanceQuantity: parseInt(selectedItem.Quantity, 10) || 0,
  //     partialQuantity: 0,
  //     isSerial: selectedItem.IsSerial || false,
  //     isDG: selectedItem.IsDG || false,
  //     epc: selectedItem.epc,
  //     unitWeight: selectedItem?.UnitWeight || '',
  //     unitCost: selectedItem?.UnitCost || '',
  //     HTSCode: selectedItem?.HTSCode || '',
  //     dimension: selectedItem?.Dimension || '',
  //     CountryofMFR: selectedItem?.CountryofOrigin || '',
  //     UOM: selectedItem?.UOM || '',
  //     Currency: selectedItem?.Currency || '',
  //     LicenseNo: selectedItem?.LicenseNo || '',
  //     ECCN: selectedItem?.ECCN || '',
  //     UN: selectedItem?.UN || '',
  //     AdditionalInfo: selectedItem?.AdditionalInfo || ''
  //   };
  
  //   if (isDG) {
  //     // If the selected item is from Dangerous Goods
  //     this.dangerousProducts.push(mappedProduct); // Add to dgGoodsDetails
  //   } else {
  //     // If the selected item is from Products
  //     this.products.push(mappedProduct); // Add to products
  //   }
  
  //   // Remove any empty product entries
  //   this.products = this.products.filter(x => x.product !== '');
  //   this.dangerousProducts = this.dangerousProducts.filter(x => x.product !== '');
  //   this.cdr.detectChanges();
  
  //   // Close the dialog
  //   this.displayDialog = false;
  // }
  

  getProducts(item) {
    if (item.ItemsInfo) {
      item.ItemsInfo.forEach(product => {
        if (product.partialQuantity === null || product.partialQuantity === '' || product.partialQuantity === undefined) {
          product.partialQuantity = product.totalQuantity;
        }
      });
    }
    this.selectedProduct = item;
    this.displayProductDetails = true;
    // this.showOverlay=true;

  }
  displayPHDSolution : boolean = false;
  loading$ = new BehaviorSubject<boolean>(false);

  // triggerWeightScaleAPI(rowIndex) {
  //   this.loaderService.show();
  //   this.loaderService.updateLoaderText('Synchronizing with the machine, please hold...');
  
  //   this.displayPHDSolution = true;
  //   this.ShipNowService.triggerWeightScale().subscribe(
  //     (response: any) => {
  //       try {
  //         const jsonResponse: any = response;
  //         const measurement = jsonResponse.measuredObjects;
  
  //         // Extract and map the values
  //         const weight = response.weight;
  //         const length = measurement?.[0]?.length;
  //         const width = measurement?.[0]?.width;
  //         const height = measurement?.[0]?.height;
  
  //         // Update the specific row in the packedItems array
  //         this.packedItems[rowIndex].Weight = weight;
  //         this.packedItems[rowIndex].dimension = `${length}X${width}X${height}`;
  
  //         // Ensure data service is updated
  //         this.dataService.setPackingInfoData(this.packedItems);
  
  //         console.log('Updated packedItems:', this.packedItems);
  //       } catch (error) {
  //         console.error('Error parsing Cubiscan response:', error);
  //       }
  //     },
  //     (error) => {
  //       console.error('Error triggering measurement:', error);
  //     }
  //   );
  // }
  // triggerWeightScaleAPI(rowIndex) {
  //   this.loaderService.show();
  //   this.loaderService.updateLoaderText('Synchronizing with the machine, please hold...');
  
  //   this.displayPHDSolution = true;
  //   this.ShipNowService.triggerWeightScale().subscribe(
  //     (response: any) => {
  //       try {
  //         const jsonResponse: any = response;
  //         const measurement = jsonResponse.measuredObjects;
  
  //         // Extract and map the values
  //         const weight = response.weight;
  //         const length = measurement?.[0]?.length;
  //         const width = measurement?.[0]?.width;
  //         const height = measurement?.[0]?.height;
  
  //         // Update the specific row in the packedItems array
  //         this.packedItems[rowIndex].Weight = weight;
  //         this.packedItems[rowIndex].dimension = `${length}X${width}X${height}`;
  
  //         // Ensure data service is updated
  //         this.dataService.setPackingInfoData(this.packedItems);
  
  //         console.log('Updated packedItems:', this.packedItems);
  
  //         // Make the API call with the reference number
  //         const referenceNumber = this.packedItems[rowIndex].referenceNumber; // Replace with actual reference if needed
  //         const apiUrl = `https://api.ece.phdsolutions.ca/api/transactionimage/${referenceNumber}`;
  
  //         this.ShipNowService.getPHDSolutionImage("3164707").subscribe(
  //           (transactionResponse) => {
  //             console.log('Transaction image API response:', transactionResponse);
  //             this.base64Image = transactionResponse;
  //           },
  //           (transactionError) => {
  //             console.error('Error calling transaction image API:', transactionError);
  //           }
  //         );
  //       } catch (error) {
  //         console.error('Error parsing Cubiscan response:', error);
  //       }
  //     },
  //     (error) => {
  //       console.error('Error triggering measurement:', error);
  //     }
  //   );
  // }
  phL
  phW
  phH
  phWe
  rowindex 
  triggerWeightScaleAPI(rowIndex: number) {
    rowIndex = rowIndex;
    this.capturedRow = rowIndex;
    this.loaderService.show();
    this.loaderService.updateLoaderText('Fetching Weight and Dims... Please wait.');
  
   
  
    this.ShipNowService.triggerWeightScale().subscribe(
      (response: any) => {
        this.loaderService.updateLoaderText('Please wait...');
        try {
          if (response.errorCode !== 0) {
            // Handle API-level error
            this.showErrorPopup(response.errorMessage || 'An unexpected error occurred while fetching weight and dimensions.');
            return;
          }
  
          const measurement = response.measuredObjects?.[0];
          console.log("measurement",measurement);
  
          // Check for measurement errors
          if (measurement?.errorCode !== 0) {
            this.showErrorPopup(measurement.errorMessage || 'An error occurred while measuring dimensions.');
            return;
          }
  
          // Extract and map values if no errors
          const weight = response.weight;
          this.phWe = weight;

          const length = measurement['length'];
          this.phL = length;
          const width = measurement.width;
          this.phW = width;

          const height = measurement.height;
          this.phH = height;

  
          // Update the specific row in the packedItems array

  
          // Call transaction image API
          const referenceNumber = response?.transactionId;
          console.log("referenceNumber",referenceNumber);
       //   const apiUrl = `https://api.ece.phdsolutions.ca/api/transactionimage/${referenceNumber}`;
    //    this.ShipNowService.getPHDSolutionImage(referenceNumber).subscribe(
    //     (transactionResponse: Blob) => {
    //       this.loaderService.updateLoaderText('Please wait...');
    //       const file = new File([transactionResponse], `${referenceNumber}.jpg`, { type: transactionResponse.type });

    //       const imageUrl = URL.createObjectURL(transactionResponse);
    //       // Convert the Blob to base64
        
    //       // Start reading the blob as a Data URL (base64)
    //       this.base64Image = imageUrl;
    //        // Create FormData for upload
    // const formData = new FormData();
    // formData.append('image', file);

    // // Upload to S3 via backend API
    // this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
    //   next: (response: any) => {
    //     if (response?.fileUrl) {
    //       this.displayPHDSolution = true;
    //       this.base64Image = response.fileUrl; // Store the S3 URL
    //     }
    //   },
    //   error: (error) => {
    //     console.error('Image upload failed', error);
    //     alert('Image upload failed. Please try again.');
    //   },
    // });
    //     },
    //     (transactionError) => {
    //       console.error('Error calling transaction image API:', transactionError);
    //       this.showErrorPopup('Failed to retrieve transaction image. Please try again.');
    //     }
    //   );
    
    this.ShipNowService.getPHDSolutionImage(referenceNumber).pipe(
      retry(4) // Retry up to 4 times on failure
    ).subscribe(
      (transactionResponse: Blob) => {
        this.loaderService.updateLoaderText('Please wait...');
        const file = new File([transactionResponse], `${referenceNumber}.jpg`, { type: transactionResponse.type });
    
        const imageUrl = URL.createObjectURL(transactionResponse);
        // Convert the Blob to base64
        this.base64Image = imageUrl;
        
        // Create FormData for upload
        const formData = new FormData();
        formData.append('image', file);
    
        // Upload to S3 via backend API
        this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
          next: (response: any) => {
            if (response?.fileUrl) {
              this.displayPHDSolution = true;
              this.base64Image = response.fileUrl; // Store the S3 URL
            }
          },
          error: (error) => {
            console.error('Image upload failed', error);
            alert('Image upload failed. Please try again.');
          },
        });
      },
      (transactionError) => {
        this.base64Image = "https://eshipjet-products-dev.s3.us-east-1.amazonaws.com/phd.png"
        const file = new File([this.base64Image], `${referenceNumber}.jpg`, { type: this.base64Image.type });
    
        const imageUrl = URL.createObjectURL(this.base64Image);
        // Convert the Blob to base64
        this.base64Image = imageUrl;
        
        // Create FormData for upload
        const formData = new FormData();
        formData.append('image', file);
    
        // Upload to S3 via backend API
        this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
          next: (response: any) => {
            if (response?.fileUrl) {
              this.displayPHDSolution = true;
              this.base64Image = response.fileUrl; // Store the S3 URL
            }
          },
          error: (error) => {
            console.error('Image upload failed', error);
            alert('Image upload failed. Please try again.');
          },
        });
        // console.error('Error calling transaction image API:', transactionError);
        // this.showErrorPopup('Failed to retrieve transaction image. Please try again.');
      }
    )
        } catch (error) {
          console.error('Unexpected error occurred:', error);
          this.showErrorPopup('An unexpected error occurred. Please try again.');
        }
      },
      (error) => {
        console.error('Error triggering weight scale API:', error);
        this.showErrorPopup('Failed to trigger weight scale. Please check your connection and try again.');
      }
    );
  }
  
  // Helper method to show an error popup
  private showErrorPopup(message: string): void {
    this.loaderService.hide(); // Ensure the loader is hidden
    this.messageService.add({ severity: 'error', summary: 'Error', detail: message });
  }
  
  base64Image:any;
  capturedRow : any;

      onImageUpload(event: Event,): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length) {
          const file = input.files[0];
          const formData = new FormData();
          formData.append('image', file);
    
          // Make the API call to upload the image
          this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
            next: (response: any) => {
              if (response?.message === "File uploaded successfully") {
                this.filetoAttach= response.fileUrl; // Store the image URL
            
    
               //   alert('Image uploaded successfully!');
              }
            },
            error: (error) => {
              console.error('Image upload failed', error);
              alert('Image upload failed. Please try again.');
            },
          });
        }
      }
      filetoAttach : any;
  submitWeigt()
  {
    // const weight = response.weight;
    //       this.phWe = weight;

    //       const length = measurement.length;
    //       this.phL = length;
    //       const width = measurement.width;
    //       this.phW = width;

    //       const height = measurement.height;
    //       this.phH = height;

  
    let rowIndex = this.capturedRow;
  //     // Update the specific row in the packedItems array
      this.packedItems[rowIndex].Weight = this.phWe;
     this.packedItems[rowIndex].dimension = `${this.phL}X${this.phW}X${this.phH}`;
     this.packedItems[rowIndex].WeightUnits = "LBS";
     this.packedItems[rowIndex].Image =  this.base64Image;

     this.packedItems[rowIndex].dimensionUnits = "Inches";

     
     
      // Ensure data service is updated
    this.dataService.setPackingInfoData(this.packedItems);
  
      console.log('Updated packedItems:', this.packedItems);
      this.displayPHDSolution = false;
  }

  // triggerWeightScaleAPI(rowIndex: number): void {
  //   this.capturedRow = rowIndex;
  
  //   // Enable loader and set initial text
  //   this.loaderService.show();
  //   this.loaderService.updateLoaderText('Synchronizing with the machine, please hold...');
  
  //   // Show "Fetching real-time data from the machine" for 3 seconds
  //   setTimeout(() => {
  //     this.loaderService.updateLoaderText('Please wait....');
  //     this.loaderService.hide();
  //     this.displayPHDSolution = true;
  //   }, 3000);
  // }
  
  displayPHDSolutionPackageData : boolean = false;
  getScaleweight(rowIndex: number) {
if(!this.disableFieldsFlag){
  this.ShipNowService.triggerMeasurement().subscribe(
    (response) => {
      // Step 1: Convert raw response to string if necessary
      const responseStr = response.toString();

      // Step 2: Remove special characters (STX, ETX, CR, LF)
      const cleanedResponse = responseStr.replace(/<STX>|<ETX>|<CR>|<LF>/g, '');

      try {
        // Step 3: Parse the cleaned response as JSON
        const jsonResponse = JSON.parse(cleanedResponse);

        // Step 4: Extract the measurement data (weight, dimensions, etc.)
        const measurement = jsonResponse.measurement;

        // Append the extracted data to the grid
        const weight = measurement.weight;
        const length = measurement.length;
        const width = measurement.width;
        const height = measurement.height;


        // Update the specific row in the gridData array
        this.packedItems[rowIndex].weight = weight;
        this.packedItems[rowIndex].weight_units = measurement.weight_units;
        this.packedItems[rowIndex].dimensions = length + "X" + width + "X" + height;
        this.packedItems[rowIndex].dimension_units = measurement.dimensional_units;


        this.dataService.setPackingInfoData(this.packedItems);

        // Step 5: Update the grid data array
        //this.gridData.push({ weight, length, width, height });
      } catch (error) {
        console.error('Error parsing Cubiscan response:', error);
      }
      console.log('Measurement triggered:', response);
    },
    (error) => {
      console.error('Error triggering measurement:', error);
    }
  );
}
 
  }
  productDetailsClose() {
    // this.showOverlay=false;

  }
  manageRows(index: number): void {
    const product = this.products[index]; // Access the product object
    const productName = product.product;  // Access the product name
    const description = product.description; // Access the description

    // Check if the row is not empty
    if (productName || description || product.totalQuantity > 0) {
      // If the last row is being edited, add a new empty row
      if (index === this.products.length - 1) {
        this.addProductRow();
      }
    } else if (index < this.products.length - 1) {
      // Remove the row if it's empty and not the last one
      this.products.splice(index, 1);
    }

    // Validate product name length
    // if (productName.length > 30) {
    //   this.messageService.add({
    //     severity: 'error',
    //     summary: 'Validation Error',
    //     detail: 'Product name cannot exceed 10 characters.',
    //     life: 3000
    //   });
    //   this.products[index].product = productName.substring(0, 10); // Truncate to 10 characters
    // }

    // // Validate description length
    // if (description.length > 200) {
    //   this.messageService.add({
    //     severity: 'error',
    //     summary: 'Validation Error',
    //     detail: 'Description cannot exceed 30 characters.',
    //     life: 3000
    //   });
    //   this.products[index].description = description.substring(0, 30); // Truncate to 30 characters
    // }
  }


  // Method to calculate the total balance quantity
  getTotalBalanceQuantity(): number {
    return this.products.reduce((total, product) => {
      return total + (product.balanceQuantity || 0);
    }, 0);
  }
  autoPackSelectedDimension : any;
  onDimensionChange(event: any) {
    console.log(event);
    // Get the selected dimension from the dropdown event value
    const selectedDimension = event.value;
  
    // Log the selected dimension
    console.log('Selected Dimension:', selectedDimension);
  
    // Check and log available dimensions
    console.log('Available Dimensions:', this.Dimensions);
    this.autoPackSelectedDimension=selectedDimension === 'Select' ? '' : selectedDimension?.match(/\(([^)]+)\)/)?.[1] || selectedDimension;

    // If additional logic is needed, you can add it here, for example:
    // Find the selected dimension from the available dimensions array
    // const foundDimension = this.Dimensions.find((dim: any) => dim.id === selectedDimension);
    // if (foundDimension) {
    //   console.log('Found Dimension:', foundDimension);
    //   this.autoPackSelectedDimension = foundDimension.dimensionvalue;
    //   // Log or use the constructed dimension string
    //   console.log('Constructed Dimension String:', this.autoPackSelectedDimension);
  
    //   // You can further use this dimensionString as needed in your application
    // } else {
    //   console.log('Dimension not found in the list');
    // }
  }
  getNameFromDimension(dimensionValue: string): string {
    // Find the dimension object that matches the given dimensionValue
    const foundDimension = this.Dimensions.find((dim: any) => dim.dimensionvalue === dimensionValue);
    
    // If found, return the 'Name' of the dimension, otherwise return a default value
    return foundDimension ? foundDimension.Name : '';
  }
  
  autoPack() {

    let weight: any = this.form.get('weight').value;
    let packageData: any = this.form.get('package').value;
    if (packageData === "" || packageData === undefined || packageData === null) {
      this.warningPopup.showWarning('Please enter No of Packages.');
      // this.messageService.add({
      //   severity: 'error',
      //   summary: 'Package Quantity Required',
      //   detail: 'Please enter No of Packages.',
      //   life: 3000
      // });
      return;
    }

    if (weight === "" || weight === undefined || weight === null) {
      this.warningPopup.showWarning('Please enter the weight.');
      // this.messageService.add({
      //   severity: 'error',
      //   summary: 'Weight Required',
      //   detail: 'Please enter the weight.',
      //   life: 3000
      // });
      return;
    }
    // Get form values
    const values = this.form.value;
    // Create an array of ItemsInfo based on the form values
    const itemsInfo = [];
    const numberOfPackages = Number(values.package) || 1; // Number of packages
    const weightPerPackage = Number(values.weight) || 0; // Weight per package

    for (let i = 0; i < 1; i++) {
      itemsInfo.push({
        product: '',
        description: '',
        totalQuantity: 1, // Default values or calculated as needed
        balanceQuantity: 1,
        partialQuantity: 1,
        dimension: this.autoPackSelectedDimension,
        Weight: values.weight,
        isDG: false,
        sNo: 1
      });
    }

    // Construct the payload
    const payload = {
      ItemsInfo: itemsInfo,
      SpecialServices: {}, // Assuming empty object for SpecialServices
      Weightunits: values.weightUnits ?? '', // Set Weightunits from form or default to empty string
      DimensionUnits: values.dimensionUnits ?? '', // Set DimensionUnits from form or default to empty string
      Sno: values.Sno ?? 1, // Default to 1 if not provided
      IsInternal: values.IsInternal ?? true, // Default to true if not provided
      Weight: itemsInfo?.[0]?.Weight, // Total weight based on number of packages
      Dimension: this.autoPackSelectedDimension ?? '', // Dimension from dropdown or default
      AutoPack: true, // Always set to true based on your requirement
      NoofPackages: numberOfPackages // Number of packages
    };
    console.log(payload);
    this.ShipNowService.autoPack(payload).subscribe((data) => {
      data.forEach((item) => {
        const packedItem = {
          HU: item.HU, // Use HU from the response
          Weight: item.Weight, // Use Weight from the response
          weightUnits: item.Weightunits ?? '', // Use Weightunits from the response or default to empty
          dimension: item.Dimension, // Use Dimension from the response
          dimensionUnits: item.DimensionUnits ?? '', // Use DimensionUnits from the response or default to empty
          class: '', // Add additional fields as needed
          tracking: '',
          autopack: item.AutoPack,
          ItemsInfo: item.ItemsInfo, // Use ItemsInfo directly from the response
        };

        // Push the transformed item into the packedItems array
        this.packedItems.push(packedItem);
        if(!this.shipment){
          this.shipment=[];
        }
        this.shipment.Packages = [...this.packedItems];
        this.dataService.setPackingInfoData(this.packedItems);

      });
    });
    // Optionally, add new item to packedItems if needed
    // for (let i = 0; i < numberOfPackages; i++) {
    //   this.packedItems.push({
    //     HU: values.Sno ?? 1,
    //     Weight: weightPerPackage,
    //     weightUnits: values.weightUnits ?? '', // Default or calculated as needed
    //     dimension: values.dimensions?.Name,
    //     dimensionUnits: values.dimensionUnits ?? '', // Default or calculated as needed
    //     class: '',
    //     tracking: '',
    //     ItemsInfo: itemsInfo // Attach ItemsInfo to each packed item
    //   });
    // }
    // console.log(this.packedItems);
    this.form.get('package')?.setValue(1);
    this.form.get('weight')?.setValue(1);
  }

  onPackageChange(value: string) {
  }

  onWeightChange(value: string) {
  }

  // Update the displayed data based on the current page
  // updateDisplayedData() {
  //   const start = this.page * this.rows;
  //   const end = Math.min(this.productDetails.length, start + this.rows);
  //   this.displayedArray = this.productDetails.slice(start, end);
  //   this.totalRecords = this.productDetails.length
  // }


  updateDisplayedData(type: 'product' | 'dg'): void {
    const start = this.page * this.rows;
    let end, dataSource;
  
    if (type === 'product') {
      end = Math.min(this.productDetails.length, start + this.rows);
      dataSource = this.productDetails;
    } else {
      end = Math.min(this.dgGoodsDetails.length, start + this.rows);
      dataSource = this.dgGoodsDetails;
    }
  
    this.displayedArray = dataSource.slice(start, end);
    this.totalRecords = dataSource.length;
  }
  

  // Handle page change event from paginator
  // onPageChange(page: number) {
  //   this.page = page;
  //   this.updateDisplayedData();
  // }

  onPageChange(page: number, type: 'product' | 'dg'): void {
    this.page = page;
    this.updateDisplayedData(type);
  }
  

  // Function to map and add products to the first index of this.products array
  // mapDataToProducts(data: any): void {
  //   console.log(data);
  //   if( Array.isArray(data)){
  //     data = data?.filter(item=> !item?.autopack);
  //   }
  //   const itemsInfo = (data?.[0]?.ItemsInfo || data?.ItemsInfo || []);

  //   // Iterate over the items and add or update products
  //   itemsInfo.forEach(item => {
  //     // Check if the product already exists in the array
  //     const existingProductIndex = this.products.findIndex(p => p.product === item.product);
  //     if (existingProductIndex !== -1) {
  //       // Update existing product
  //       this.products[existingProductIndex] = {
  //         product: item.product,
  //         description: item.description,
  //         epc: item.epc,
  //         dimension: item.dimension,
  //         totalQuantity: parseInt(item.totalQuantity, 10),
  //         balanceQuantity: this.products[existingProductIndex].balanceQuantity + item.partialQuantity,
  //         partialQuantity: 0,
  //         s: item.s,
  //         isDG: item.isDG,
  //         CountryofMFR:  item?.CountryofMFR ?? '',
  //         UOM: item?.UOM || '',
  //         Currency:  item?.Currency || '',
  //         LicenseNo :  item?.LicenseNo  || '',
  //         ECCN :  item?.ECCN  || '',
  //       };
  //     } else {
  //       // Add new product at the first index
  //       this.products.unshift({
  //         product: item.product,
  //         description: item.description,
  //         epc: item.epc,
  //         dimension: item.dimension,
  //         totalQuantity: parseInt(item.totalQuantity, 10), // Ensure it's a number
  //         balanceQuantity: item.partialQuantity,
  //         partialQuantity: 0, // Ensure it's a number
  //         s: item.s,
  //         isDG: item.isDG,
  //         CountryofMFR:  item?.CountryofMFR ?? '',
  //         UOM: item?.UOM || '',
  //         Currency:  item?.Currency || '',
  //         LicenseNo :  item?.LicenseNo  || '',
  //         ECCN :  item?.ECCN  || '',
  //         HTSCode: item?.HTSCode  || '',
  //         unitCost: item?.unitCost  || '',
  //         unitWeight: item?.unitWeight  || ''
  //       });
  //     }
  //   });
  // }
  mapDataToProducts(data: any): void {
    console.log(data);
    if (Array.isArray(data)) {
      data = data?.filter(item => !item?.autopack);
    }
    
    const itemsInfo = (data?.[0]?.ItemsInfo || data?.ItemsInfo || []);
  
    // Clear existing products if required or append directly
    itemsInfo.forEach(item => {
      // Always add items as separate entries
      this.products.unshift({
        product: item.product,
        description: item.description,
        epc: item.epc,
        dimension: item.dimension || item.Dimension,
        totalQuantity: parseInt(item.totalQuantity, 10), // Ensure it's a number
        balanceQuantity: item.partialQuantity,          // Initialize with partial quantity
        partialQuantity: 0,                             // Reset to 0
        s: item.s,
        isDG: item.isDG,
        CountryofMFR: item?.CountryofMFR ?? '',
        UOM: item?.UOM || '',
        Currency: item?.Currency || '',
        LicenseNo: item?.LicenseNo || '',
        ECCN: item?.ECCN || '',
        HTSCode: item?.HTSCode || '',
        unitCost: item?.unitCost || '',
        unitWeight: item?.unitWeight || '',
        Category:  item?.Category  || '',
        Class:  item?.Class  || '',
        NMFC:  item?.NMFC  || '',
      });
    });
  
    // Debugging output
    console.log('Mapped Products:', this.products);
  }
  
  getFormValues() {
    const processPackages = (packages, key) => {
      const response = structuredClone(packages);
      const extractDimension = (dimension) => {
        if(dimension) {
          if (dimension === 'Select') {
            return '';
          } else if (dimension.toString().endsWith(')')) {
            return dimension?.match(/\(([^)]+)\)/)?.[1] || dimension;
          } else {
            return dimension;
          }
        }
      };
      for (let i = 0; i < response.length; i++) {
        const currentResponse = response[i];
        const mainDimenValue = extractDimension(currentResponse[key]);
        currentResponse[key] = mainDimenValue;
        const itemsInfo = currentResponse?.ItemsInfo;
        if (itemsInfo) {
          for (let j = 0; j < itemsInfo.length; j++) {
            const dimenValue = extractDimension(itemsInfo[j]?.[key]);
            itemsInfo[j][key] = dimenValue || mainDimenValue; 
          }
        }
      }
      return response;
    };
    if(this.PalletGridFlag){
      return processPackages(this.packedPalletItems, 'dimension');
    }
    else if (this.shipment?.Packages && this.shipment.Packages.length > 0) {
      this.shipment.Packages.forEach(item=>{
        let matchedItem = this.packedItems.find(pack=> item.HU == pack.HU);
        if (matchedItem){
          item.Dimension = matchedItem.dimension
          item.Weight = matchedItem.Weight
          item.dimensionUnits = matchedItem.dimensionUnits
          item.tracking = matchedItem.tracking
          item.class = matchedItem.class
          item.WeightUnits = matchedItem.WeightUnits,
          item.Image = matchedItem.Image

        }
      })
      return processPackages(this.shipment.Packages, 'Dimension');
    } 
    else {
        return processPackages(this.packedItems, 'dimension');
    }
  }
  
  getItemsValues() {
    const validProducts = this.products
      .filter(product =>
        product.product &&
        product.totalQuantity > 0 &&
        product.description
      )
    let mappedProducts = [];
    for (let i = 0; i < validProducts.length; i++) {
      const newProduct = {
        ProductNo: validProducts[i]['product'] ?? '',
        Description: validProducts[i]['description'] ?? '',
        epc: validProducts[i]['epc'] ?? '',
        Dimension: validProducts[i]['dimension'],
        Quantity: validProducts[i]['totalQuantity'] ?? 0,
        partialQuantity: 0,
        s: false,
        IsDG: validProducts[i]['isDG'] ?? false,
        UnitWeight: validProducts[i]?.unitWeight || '',
        UnitCost: validProducts[i]?.unitCost || '',
        HTSCode: validProducts[i]?.HTSCode || '',
        CountryofMFR: validProducts[i]?.CountryofMFR || '',
        UOM: validProducts?.[i]?.UOM || '',
        Currency:  validProducts?.[i]?.Currency || '',
        LicenseNo :  validProducts?.[i]?.LicenseNo  || '',
        ECCN :  validProducts?.[i]?.ECCN  || '',
      };
      mappedProducts.push(newProduct);
      }
    return  mappedProducts;
  }

  updateBalanceAfterPacking(product: Product, packedQuantity: number): void {
    // Update the balance quantity after packing
    product.balanceQuantity = product.balanceQuantity - packedQuantity;
    // Ensure balance is not negative
    if (product.balanceQuantity < 0) {
      product.balanceQuantity = 0;
      console.log("from here updateBalanceAfterPacking");

      this.warningPopup.showWarning('Balance quantity cannot be negative.');
      // this.messageService.add({
      //   severity: 'error',
      //   summary: 'Balance Error',
      //   detail: 'Balance quantity cannot be negative.',
      //   life: 3000
      // });
    }
  }

  packItem(packType): void {
    const dimensionMap = this.Dimensions.reduce((acc, dimension) => {
      acc[dimension.Name] = dimension.dimensionvalue;
      return acc;
    }, {});
    const validProducts = this.products
      .filter(product =>
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity > 0
      )
      .map(product => {
        const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          // partialQuantity: product.balanceQuantity,
          dimensionvalue: dimensionvalue
        };
      });
    if (validProducts.length === 0) {
      this.warningPopup.showWarning('Please add partial quantity for at least one valid product.');
      // this.messageService.add({
      //   severity: 'warn',
      //   summary: 'Validation Error',
      //   detail: 'Please add partial quantity for at least one valid product.',
      //   life: 3000
      // });
      return;
    }
    // Check if any product has a negative balance quantity
    // Check if any product has a partial quantity greater than the balance quantity
    const hasInvalidPartialQuantity = this.products.some(product => product.partialQuantity > product.balanceQuantity);
    if (hasInvalidPartialQuantity) {
      this.warningPopup.showWarning('Partial quantity cannot be more than the balance quantity. Please correct it before packing.');
      // this.messageService.add({
      //   severity: 'error',
      //   summary: 'Quantity Error',
      //   detail: 'Partial quantity cannot be more than the balance quantity. Please correct it before packing.',
      //   life: 3000
      // });
      return; // Stop execution if any partial quantity is greater than balance quantity
    }
    let  totalWeight = 0;
    validProducts.forEach(product=>{
      const quantity = parseInt(product.partialQuantity);
      const unitWeight = parseFloat(product.unitWeight);
      if(quantity > 0 && unitWeight > 0){
        totalWeight += quantity *  unitWeight;
      }
      })
    const payload = {
      ItemsInfo: validProducts,
      SpecialServices: {},
      Weightunits: '',
      Weight: totalWeight.toFixed(2),
      DimensionUnits: '',
      Sno: 1,
      IsInternal: true,
    };
    this.ShipNowService.packItem(payload).subscribe(
      (response) => {
        // Update the products table
        validProducts.forEach(product => {
          const filter=this.products.find(item=> item.product == product.product);
          this.updateBalanceAfterPacking(filter, filter.partialQuantity);
          filter.partialQuantity = 0; // Reset partial quantity
        });

        // Remove products with zero balance from the list

        this.products = this.products.filter(product => product.balanceQuantity > 0);

        if(packType == 'Pack'){
           // Check if there's already a packed item with the same HU
        const existingPackedItem = this.packedItems.find(packedItem => packedItem.HU === response.HU);
        if (existingPackedItem) {
          // Merge ItemsInfo for existing packed item
          response.ItemsInfo.forEach(item => existingPackedItem.ItemsInfo.push(item));
        } else {
          // Add a new packed item if it doesn't exist
          this.packedItems.push({
            HU: response.HU,
            Weight: response.Weight || '11',
            WeightUnits: response.Weightunits,
            dimension: response.ItemsInfo?.[0]?.dimension || '',
            dimensionUnits: response.DimensionUnits,
            tracking: response.tracking || '',
            ItemsInfo: response.ItemsInfo,
            id: response.id,
            HTSCode: response?.HTSCode,
            unitCost: response?.unitCost,
            unitWeight: response?.unitWeight,
            isDG: false,
          });
        }
        this.UpdatePackage(response, 'pack');
        this.updateShipmentNotes("Items are packed successfully");
        this.sharedService.updateinternationalHU(this.packedItems);

        this.dataService.setPackingInfoData(this.packedItems);
        }
        // After all products are packed, create 3 empty rows if the products list is empty
        if (this.products.length === 0) {
          for (let i = 0; i < 1; i++) {
            this.products.push({
              product: '',
              description: '',
              totalQuantity: 0,
              balanceQuantity: 0,
              partialQuantity: 0,
              isSerial: false,
              isDG: false,
            });
          }
        }
      },
      (error) => {
        this.warningPopup.showWarning('Failed to pack items. Please try again.');
        // this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to pack items. Please try again.', life: 3000 });
      }
    );
  }

  deleteItem(item: PackedItem): void {
    if(!this.disableFieldsFlag){
      console.log("Delete Item",item);
      // Find the most recently added packed item (assuming the last item in packedItems is the most recent)
      // Proceed with deletion of the most recent packed item
      this.confirmPopup.showConfirm(
        'Are you sure you want to delete this packed item?',
        () => {
          //Check if there are any existing products with valid product and description
          const checkProducts = this.products.filter(x => x.product !== '' && x.description !== '');
          const checkProductExistFlag = checkProducts.length === 0;
          if (!item.autopack) {
            if (checkProductExistFlag) {
              // If no valid products exist, map the new item to products
              this.mapDataToProducts(item);
            } else {
              // Process each item in ItemsInfo
              item.ItemsInfo.forEach(info => {
                const product = this.products.find(p => p.product === info.product  && p.balanceQuantity < info.totalQuantity );
  
                if (product) {
                  // Update quantities for an existing product
                  product.balanceQuantity += info.partialQuantity;
                  product.partialQuantity -= info.partialQuantity;
                  // Ensure balanceQuantity does not exceed totalQuantity
                  product.balanceQuantity = Math.min(product.balanceQuantity, product.totalQuantity);
                  // Ensure partialQuantity does not go below zero
                  product.partialQuantity = Math.max(product.partialQuantity, 0);
                  // Map the updated product data
                  this.mapDataToProducts(product);
                } else {
                  // If the product is not found, map the new item to products
                  this.mapDataToProducts(item);
                }
              });
            }
          }
          // Remove the processed item from packedItems and update data service
          this.packedItems = this.packedItems.filter(packedItem => packedItem !== item);
          this.shipment.Packages = this.shipment?.Packages?.filter(packedItem => packedItem.HU !== item.HU);
          this.dataService.setPackingInfoData(this.packedItems);
          this.sharedService.updateinternationalHU(this.packedItems);
          this.updateShipmentNotes("Items are deleted successfully");
        }
      );
    }
   
  }

  updateBalanceQuantity(product: any): void {
    const totalQuantity = product.totalQuantity || 0;
    const balanceQuantity = product.balanceQuantity || 0;
    const partialQuantity = product.partialQuantity || 0;

    // Validate if partial quantity exceeds balance quantity
    if (partialQuantity > balanceQuantity) {
      // Show error toast notification
      this.warningPopup.showWarning('Partial quantity cannot be greater than balance quantity.');
      // this.messageService.add({
      //   severity: 'error',
      //   summary: 'Validation Error',
      //   detail: 'Partial quantity cannot be greater than balance quantity.',
      //   life: 3000
      // });

      // Reset partial quantity or correct it if needed
      product.partialQuantity = balanceQuantity;
    } else {
      // Update balance quantity if partial quantity is valid
      product.balanceQuantity = totalQuantity - partialQuantity;
    }
  }

  openPackInfoDialog(packType: string) {
    const dimensionMap = this.Dimensions.reduce((acc, dimension) => {
      acc[dimension.Name] = dimension.dimensionvalue;
      return acc;
    }, {});
    // Prepare valid products by updating partialQuantity to balanceQuantity
    const validProducts = this.products
      .filter(product =>
        product.product &&
        product.description &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity >= 0
      )
      .map(product => {
        const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: product.balanceQuantity,
          dimensionvalue: dimensionvalue
        };
      });
    console.log(validProducts);
    if (validProducts.length === 0) {
      this.warningPopup.showWarning('Please add partial quantity for at least one valid product.');
      // this.messageService.add({
      //   severity: 'warn',
      //   summary: 'Validation Error',
      //   detail: 'Please add partial quantity for at least one valid product.',
      //   life: 3000
      // });
      return;
    }

    if (this.Cartonization) {
      let data = {
        Dimension: this.form.value?.dimensions === 'Select' ? '' : this.form.value?.dimensions?.match(/\(([^)]+)\)/)?.[1] || this.form.value?.dimensions,
        UnitWeight: this.form.value.weight,
        //products: this.products.filter((item) => item.product && item.totalQuantity > 0 )
        products: validProducts
      }
      const ref = this.dialogService.open(PackInfoComponent, {
        header: "AI Cartonization & Auto Pack",
        width: '90%',
        height: '100%',
        baseZIndex: 1,
        closeOnEscape: false,
        contentStyle: { height: 'calc(100% - 83px)' },
        style: { 'min-width': '600px', 'min-height': '660px' },
        data: data,
      });
      // ref.onClose.subscribe((data) => {
      //   // if(data) {
      //   //   this.packItem();
      //   // }
      // })

      // When the dialog is closed, trigger the packItem() function
      ref.onClose.subscribe((response: any) => {
        if (response && response.pack) {
          if (packType == "Pack" || packType == "PackBox") {
            this.packItem(packType); // Call packItem function after closing the dialog
          }
          else {
            this.packAllItems(packType); // Call packItem function after closing the dialog
          }
        }
      });
    } else {
      if (packType == "Pack" || packType == "PackBox") {
        this.packItem(packType); // Call packItem function after closing the dialog
      }
      else {
        this.packAllItems(packType); // Call packItem function after closing the dialog
      }
    }

  }


  openPackInfoDialogDG(packType: string) {
    console.log(this.products);
    const dimensionMap = this.Dimensions.reduce((acc, dimension) => {
      acc[dimension.Name] = dimension.dimensionvalue;
      return acc;
    }, {});
    // Prepare valid products by updating partialQuantity to balanceQuantity
    const validProducts = this.products
      .filter(product =>
        // (product.product || product.HazardId) &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity >= 0
      )
      .map(product => {
        const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: product.balanceQuantity,
          dimensionvalue: dimensionvalue
        };
      });
    console.log(validProducts);
    if (validProducts.length === 0) {
      this.warningPopup.showWarning('Please add partial quantity for at least one valid product.');
      return;
    }

    if (this.Cartonization) {
      let data = {
        Dimension: this.form.value?.dimensions === 'Select' ? '' : this.form.value?.dimensions?.match(/\(([^)]+)\)/)?.[1] || this.form.value?.dimensions,
        UnitWeight: this.form.value.weight,
        products: validProducts
      }
      const ref = this.dialogService.open(PackInfoComponent, {
        header: "AI Cartonization & Auto Pack",
        width: '90%',
        height: '100%',
        baseZIndex: 1,
        closeOnEscape: false,
        contentStyle: { height: 'calc(100% - 83px)' },
        style: { 'min-width': '600px', 'min-height': '660px' },
        data: data,
      });
      ref.onClose.subscribe((response: any) => {
        if (response && response.pack) {
          if (packType == "Pack") {
            this.packItemDG(packType); // Call packItem function after closing the dialog
          }
          else {
            this.packAllItemsDG(packType); // Call packItem function after closing the dialog
          }
        }
      });
    } else {
      if (packType == "Pack") {
        this.packItemDG(packType); // Call packItem function after closing the dialog
      }
      else {
        this.packAllItemsDG(packType); // Call packItem function after closing the dialog
      }
    }

  }


  packItemDG(packType): void {
    const dimensionMap = this.Dimensions.reduce((acc, dimension) => {
      acc[dimension.Name] = dimension.dimensionvalue;
      return acc;
    }, {});
    const validProducts = this.products
      .filter(product =>
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity > 0     
      )
      .map(product => {
        const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          // partialQuantity: product.balanceQuantity,
          dimensionvalue: dimensionvalue
        };
      });
    if (validProducts.length === 0) {
      this.warningPopup.showWarning('Please add partial quantity for at least one valid product.');
      return;
    }


    // Check if any product has a negative balance quantity
    // Check if any product has a partial quantity greater than the balance quantity
    const hasInvalidPartialQuantity = this.products.some(product => product.partialQuantity > product.balanceQuantity);
    if (hasInvalidPartialQuantity) {
      this.warningPopup.showWarning('Partial quantity cannot be more than the balance quantity. Please correct it before packing.');
      // this.messageService.add({
      //   severity: 'error',
      //   summary: 'Quantity Error',
      //   detail: 'Partial quantity cannot be more than the balance quantity. Please correct it before packing.',
      //   life: 3000
      // });
      return; // Stop execution if any partial quantity is greater than balance quantity
    }

    const validDGProducts = this.products
      .filter(product =>
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity > 0 
        // product.isDG == false
    )
    const validDGPackages = this.packedItems
      .filter(product =>
        product.HU 
        // product.isDG == false
      )

    if (validDGPackages.length > 0) {
      if (validDGProducts.length === 0) {
        this.warningPopup.showWarning('you can not combine DG package with non DG package.');
        return;
      }
    }
    if (validDGProducts.length === 0) {
      this.warningPopup.showWarning('Add DG item for package creation.');
      return;
    }
    if (validProducts.length > validDGProducts.length) {
      this.warningPopup.showWarning('you can  not combine DG items with non DG only.');
      return;
    }

    let totalWeight = 0;
    validProducts.forEach(product => {
      const quantity = parseInt(product.partialQuantity);
      const unitWeight = parseFloat(product.unitWeight);
      if (quantity > 0 && unitWeight > 0) {
        totalWeight += quantity * unitWeight;
      }
    })
    const payload = {
      ItemsInfo: validProducts,
      SpecialServices: {},
      Weightunits: '',
      Weight: totalWeight.toFixed(2),
      DimensionUnits: '',
      Sno: 1,
      IsInternal: true,
    };
    console.log("payload",payload);
    if (!this.shipment) {
      this.shipment = {}; 
    }
    this.shipment.Packages = payload;
    console.log("payload",this.shipment);
   

    this.ShipNowService.dgPackItem(this.shipment).subscribe(
      (response) => {
        
        const responsee = {
          "xml": "<s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\"><s:Body><PackageResponse xmlns=\"http://api.hazmatcomplianceengine.com/ship\" xmlns:a=\"http://tempuri.org/XMLSchema.xsd\" xmlns:i=\"http://www.w3.org/2001/XMLSchema-instance\"><a:PackageData><a:AircraftLimitation>None</a:AircraftLimitation><a:AirportDestinationCode/><a:AirportOriginCode/><a:AirWayBillNumber/><a:AllPackedInOne>false</a:AllPackedInOne><a:BulkLoad>false</a:BulkLoad><a:Carrier>FedEx</a:Carrier><a:Destination>Domestic</a:Destination><a:Document><a:DocumentId>0</a:DocumentId></a:Document><a:ExceptedQuantity>false</a:ExceptedQuantity><a:GroupId>ESHIP_1302</a:GroupId><a:Manifested>false</a:Manifested><a:Mode>Air</a:Mode><a:MultiOverPack>false</a:MultiOverPack><a:NumberOfPackages>1</a:NumberOfPackages><a:NumberOfOverpacks>0</a:NumberOfOverpacks><a:OverpackId/><a:OverpackUsed>false</a:OverpackUsed><a:PackageDate>2025-01-01T18:00:00</a:PackageDate><a:PackageGrossWeight>2</a:PackageGrossWeight><a:PackageGuid>334337d3-1020-460f-b198-7744012f40c2</a:PackageGuid><a:PackageId>404</a:PackageId><a:PackageNumber>ESHIP_Z1302</a:PackageNumber><a:PackagesDetails><a:PackageDetailData><a:A81Flag>false</a:A81Flag><a:AdditionalDescription/><a:AdditionalHandlingInformation/><a:AdditionalQuantityAndTypeOfPacking/><a:AdditionalShippingInformation/><a:AircraftLimitations>PassengerAndCargoAircraft</a:AircraftLimitations><a:CarrierTableReferenceNumber>ESHIP_125                </a:CarrierTableReferenceNumber><a:DateStamp>0001-01-01T00:00:00</a:DateStamp><a:ExceedsCargoQty i:nil=\"true\"/><a:ExceedsExceptedQty>false</a:ExceedsExceptedQty><a:ExceedsLtdQty>false</a:ExceedsLtdQty><a:ExceedsPassengerAndCargoQty i:nil=\"true\"/><a:FinalPrintedLabelText>UN1263,  Paint, 3, II // 1    Fiberboard Box x 5 L // 353</a:FinalPrintedLabelText><a:GlobalHazardId i:nil=\"true\"/><a:GrossWeightOfInnerContainer>1</a:GrossWeightOfInnerContainer><a:Hazard i:type=\"a:IATAProductData\"><a:CargoAircraftOnlyForbidden>false</a:CargoAircraftOnlyForbidden><a:CargoAircraftOnlyMaxNetQtyPerPackage>60 L</a:CargoAircraftOnlyMaxNetQtyPerPackage><a:CargoAircraftOnlyPackingInstructions>364</a:CargoAircraftOnlyPackingInstructions><a:CargoAircraftOnlyQuantity>60</a:CargoAircraftOnlyQuantity><a:CargoAircraftOnlyUnitOfMeasureId>L</a:CargoAircraftOnlyUnitOfMeasureId><a:DoNotPrintPsnReferenceOnly>false</a:DoNotPrintPsnReferenceOnly><a:EmergencyResponseDrillCode>3L</a:EmergencyResponseDrillCode><a:ErgGuideNumber>128</a:ErgGuideNumber><a:ExceptedQuantityCode>E2</a:ExceptedQuantityCode><a:ExceptedQuantityPermitted>false</a:ExceptedQuantityPermitted><a:ExceptedMaxInnerLiquidQuantity>0</a:ExceptedMaxInnerLiquidQuantity><a:ExceptedMaxInnerLiquidUnitOfMeasureId>None</a:ExceptedMaxInnerLiquidUnitOfMeasureId><a:ExceptedMaxInnerSolidQuantity>0</a:ExceptedMaxInnerSolidQuantity><a:ExceptedMaxInnerSolidUnitOfMeasureId>None</a:ExceptedMaxInnerSolidUnitOfMeasureId><a:ExceptedMaxOuterLiquidQuantity>0</a:ExceptedMaxOuterLiquidQuantity><a:ExceptedMaxOuterLiquidUnitOfMeasureId>None</a:ExceptedMaxOuterLiquidUnitOfMeasureId><a:ExceptedMaxOuterSolidQuantity>0</a:ExceptedMaxOuterSolidQuantity><a:ExceptedMaxOuterSolidUnitOfMeasureId>None</a:ExceptedMaxOuterSolidUnitOfMeasureId><a:ExemptionRequired>false</a:ExemptionRequired><a:HazardClass>3</a:HazardClass><a:HazardId>3183</a:HazardId><a:IATA_Id>8</a:IATA_Id><a:LabelsRequired>Flammable Liquid</a:LabelsRequired><a:LtdQtyPassengerAndCargoAircraftForbidden>false</a:LtdQtyPassengerAndCargoAircraftForbidden><a:LtdQtyPassengerAndCargoAircraftMaxNetQtyPerPackage>1 L</a:LtdQtyPassengerAndCargoAircraftMaxNetQtyPerPackage><a:LtdQtyPassengerAndCargoAircraftPackingInstructions>Y341</a:LtdQtyPassengerAndCargoAircraftPackingInstructions><a:LtdQtyPassengerAndCargoAircraftQuantity>1</a:LtdQtyPassengerAndCargoAircraftQuantity><a:LtdQtyPassengerAndCargoAircraftUnitOfMeasureId>L</a:LtdQtyPassengerAndCargoAircraftUnitOfMeasureId><a:NonPrintableAdditionalInformation>(including paint, lacquer, enamel, stain, shellac, varnish, polish, liquid filler and liquid lacquer base)</a:NonPrintableAdditionalInformation><a:PackingGroup>II</a:PackingGroup><a:PassengerAndCargoAircraftForbidden>false</a:PassengerAndCargoAircraftForbidden><a:PassengerAndCargoAircraftMaxNetQtyPerPackage>5 L</a:PassengerAndCargoAircraftMaxNetQtyPerPackage><a:PassengerAndCargoAircraftPackingInstructions>353</a:PassengerAndCargoAircraftPackingInstructions><a:PassengerAndCargoAircraftQuantity>5</a:PassengerAndCargoAircraftQuantity><a:PassengerAndCargoAircraftUnitOfMeasureId>L</a:PassengerAndCargoAircraftUnitOfMeasureId><a:PihZoneA/><a:ProperShippingName>Paint</a:ProperShippingName><a:SpecialProvisions>A3,A72</a:SpecialProvisions><a:SpecialProvisionsFlag/><a:TechInfoFlag>false</a:TechInfoFlag><a:UnNumber>UN1263</a:UnNumber></a:Hazard><a:InfectiousResponsibleParty/><a:InfectiousTelephoneNumber/><a:InnerContainerQty>2</a:InnerContainerQty><a:InnerContainerUnitOfMeasure>L</a:InnerContainerUnitOfMeasure><a:IMODetailCube i:nil=\"true\"/><a:IMODetailGrossWeight i:nil=\"true\"/><a:LabelsRequired>Corrosive</a:LabelsRequired><a:LineItemIdentifier/><a:LimitedQuantity>false</a:LimitedQuantity><a:LimitedQuantityPackingInstructions/><a:NetWeightOfInnerContainer>1</a:NetWeightOfInnerContainer><a:NumberOfInnerContainers>5</a:NumberOfInnerContainers><a:NumberOfPackages>1</a:NumberOfPackages><a:PackageDetailId>367</a:PackageDetailId><a:PackageId>404</a:PackageId><a:PackageGuid>334337d3-1020-460f-b198-7744012f40c2</a:PackageGuid><a:PackageNumber/><a:PartNumber/><a:PassengerAndCargoAircraftPackingInstructions>353</a:PassengerAndCargoAircraftPackingInstructions><a:PercentageNumber>0</a:PercentageNumber><a:PhysicalState>0</a:PhysicalState><a:Quantity>5</a:Quantity><a:QuantityExplosive>0</a:QuantityExplosive><a:QValue>0</a:QValue><a:RadioActiveChemicalFormula/><a:RadioActiveHeight>0</a:RadioActiveHeight><a:RadioActiveLabelType>None</a:RadioActiveLabelType><a:RadioActiveLength>0</a:RadioActiveLength><a:RadioActivePhysicalForm>None</a:RadioActivePhysicalForm><a:RadioActiveSurfaceReading/><a:RadioActiveTransportIndex/><a:RadioActiveTypeOfPacking>None</a:RadioActiveTypeOfPacking><a:RadioActiveUnits i:nil=\"true\"/><a:RadioActiveWidth>0</a:RadioActiveWidth><a:RadionuclideActivity/><a:RadioNuclideActivityMeasurement>None</a:RadioNuclideActivityMeasurement><a:RadionuclideName/><a:RailEmergencyTemperature>0</a:RailEmergencyTemperature><a:RailEmergencyTemperatureUnit i:nil=\"true\"/><a:RailControlTemperature>0</a:RailControlTemperature><a:RailControlTemperatureUnit i:nil=\"true\"/><a:RailFlashPoint>0</a:RailFlashPoint><a:RailFlashPointUnit i:nil=\"true\"/><a:RailPoisonType i:nil=\"true\"/><a:RailException500Kg>false</a:RailException500Kg><a:ReportableQuantity>false</a:ReportableQuantity><a:SpecialProvisions>true</a:SpecialProvisions><a:TechInfoFlag>false</a:TechInfoFlag><a:TechnicalName/><a:TypeOfInnerContainer>AluminiumCans</a:TypeOfInnerContainer><a:TypeOfPacking>FiberboardBox</a:TypeOfPacking><a:TypeOfPackingExplosive>NEM</a:TypeOfPackingExplosive><a:UnitOfMeasure>L</a:UnitOfMeasure><a:UnitOfMeasureExplosive>kg</a:UnitOfMeasureExplosive></a:PackageDetailData></a:PackagesDetails><a:PortableTankLoad>false</a:PortableTankLoad><a:PrintedFlag>false</a:PrintedFlag><a:QValue>0</a:QValue><a:RadioactiveFlag>false</a:RadioactiveFlag><a:Receiver><a:Address1>100 North DRIVE</a:Address1><a:Address2>DOCK 300</a:Address2><a:Address3/><a:City>Chicago</a:City><a:Country>US</a:Country><a:Name>UPS-SCS U00</a:Name><a:PostalCode>60188</a:PostalCode><a:ReceiverId>413</a:ReceiverId><a:ReceiverNumber>ESHIP_123</a:ReceiverNumber><a:ShipperId>10</a:ShipperId><a:State>FL</a:State></a:Receiver><a:Shipper><a:Address1>3875 Airways</a:Address1><a:Address2>3875 Airways</a:Address2><a:CarrierAccount><a:AccountId>24</a:AccountId><a:AccountNumber>1                        </a:AccountNumber><a:CarrierCode>FedEx</a:CarrierCode><a:ShipperId>10</a:ShipperId></a:CarrierAccount><a:City>Memphis</a:City><a:Country>US   </a:Country><a:EmergencyNumber>800-GO-FEDEX        </a:EmergencyNumber><a:EmergencyResponseRegistrant>800-GO-FEDEX</a:EmergencyResponseRegistrant><a:Name>FSC FedEx</a:Name><a:PostalCode>38116          </a:PostalCode><a:ShipperId>10</a:ShipperId><a:Signature><a:DotCertificateDate>1753-01-01T00:00:00</a:DotCertificateDate><a:DotCertificateExpirationDate>1753-01-01T00:00:00</a:DotCertificateExpirationDate><a:IATACertificateDate>1753-01-01T00:00:00</a:IATACertificateDate><a:IATACertificateExpirationDate>1753-01-01T00:00:00</a:IATACertificateExpirationDate><a:ShipperId>10</a:ShipperId><a:SignatureId>22</a:SignatureId><a:SignatureOnCrossBorderLabel>true</a:SignatureOnCrossBorderLabel><a:SignatureOnIATA>true</a:SignatureOnIATA><a:SignatureOnOp900>true</a:SignatureOnOp900><a:SignatureOnOp950>true</a:SignatureOnOp950><a:SignatureOnUpsLabel>true</a:SignatureOnUpsLabel><a:SignatureOnUpsManifest>true</a:SignatureOnUpsManifest><a:SignatureType>ShippingPerson</a:SignatureType><a:Value>FSC DG Shipper</a:Value></a:Signature><a:Signatures i:nil=\"true\"/><a:State>TN        </a:State></a:Shipper><a:SingleFacilityLoad>false</a:SingleFacilityLoad><a:Template>false</a:Template><a:TemplateName/><a:TypeOfPacking>FiberboardBox</a:TypeOfPacking></a:PackageData><a:PackageUri>https://v3.sandbox.hazmatcomplianceengine.com/GUI/Package.aspx?Id=334337d3-1020-460f-b198-7744012f40c2</a:PackageUri><a:DiagramUri>https://v3.sandbox.hazmatcomplianceengine.com/Diagram/Diagram.aspx?Id=334337d3-1020-460f-b198-7744012f40c2</a:DiagramUri><a:CarrierData i:nil=\"true\"/><a:Success>true</a:Success></PackageResponse></s:Body></s:Envelope>",
          "json": {
              "s:Envelope": {
                  "$": {
                      "xmlns:s": "http://schemas.xmlsoap.org/soap/envelope/"
                  },
                  "s:Body": [
                      {
                          "PackageResponse": [
                              {
                                  "$": {
                                      "xmlns": "http://api.hazmatcomplianceengine.com/ship",
                                      "xmlns:a": "http://tempuri.org/XMLSchema.xsd",
                                      "xmlns:i": "http://www.w3.org/2001/XMLSchema-instance"
                                  },
                                  "a:PackageData": [
                                      {
                                          "a:AircraftLimitation": [
                                              "None"
                                          ],
                                          "a:AirportDestinationCode": [
                                              ""
                                          ],
                                          "a:AirportOriginCode": [
                                              ""
                                          ],
                                          "a:AirWayBillNumber": [
                                              ""
                                          ],
                                          "a:AllPackedInOne": [
                                              "false"
                                          ],
                                          "a:BulkLoad": [
                                              "false"
                                          ],
                                          "a:Carrier": [
                                              "FedEx"
                                          ],
                                          "a:Destination": [
                                              "Domestic"
                                          ],
                                          "a:Document": [
                                              {
                                                  "a:DocumentId": [
                                                      "0"
                                                  ]
                                              }
                                          ],
                                          "a:ExceptedQuantity": [
                                              "false"
                                          ],
                                          "a:GroupId": [
                                              "ESHIP_1302"
                                          ],
                                          "a:Manifested": [
                                              "false"
                                          ],
                                          "a:Mode": [
                                              "Air"
                                          ],
                                          "a:MultiOverPack": [
                                              "false"
                                          ],
                                          "a:NumberOfPackages": [
                                              "1"
                                          ],
                                          "a:NumberOfOverpacks": [
                                              "0"
                                          ],
                                          "a:OverpackId": [
                                              ""
                                          ],
                                          "a:OverpackUsed": [
                                              "false"
                                          ],
                                          "a:PackageDate": [
                                              "2025-01-01T18:00:00"
                                          ],
                                          "a:PackageGrossWeight": [
                                              "2"
                                          ],
                                          "a:PackageGuid": [
                                              "334337d3-1020-460f-b198-7744012f40c2"
                                          ],
                                          "a:PackageId": [
                                              "404"
                                          ],
                                          "a:PackageNumber": [
                                              "ESHIP_Z1302"
                                          ],
                                          "a:PackagesDetails": [
                                              {
                                                  "a:PackageDetailData": [
                                                      {
                                                          "a:A81Flag": [
                                                              "false"
                                                          ],
                                                          "a:AdditionalDescription": [
                                                              ""
                                                          ],
                                                          "a:AdditionalHandlingInformation": [
                                                              ""
                                                          ],
                                                          "a:AdditionalQuantityAndTypeOfPacking": [
                                                              ""
                                                          ],
                                                          "a:AdditionalShippingInformation": [
                                                              ""
                                                          ],
                                                          "a:AircraftLimitations": [
                                                              "PassengerAndCargoAircraft"
                                                          ],
                                                          "a:CarrierTableReferenceNumber": [
                                                              "ESHIP_125                "
                                                          ],
                                                          "a:DateStamp": [
                                                              "0001-01-01T00:00:00"
                                                          ],
                                                          "a:ExceedsCargoQty": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:ExceedsExceptedQty": [
                                                              "false"
                                                          ],
                                                          "a:ExceedsLtdQty": [
                                                              "false"
                                                          ],
                                                          "a:ExceedsPassengerAndCargoQty": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:FinalPrintedLabelText": [
                                                              "UN1263,  Paint, 3, II // 1    Fiberboard Box x 5 L // 353"
                                                          ],
                                                          "a:GlobalHazardId": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:GrossWeightOfInnerContainer": [
                                                              "1"
                                                          ],
                                                          "a:Hazard": [
                                                              {
                                                                  "$": {
                                                                      "i:type": "a:IATAProductData"
                                                                  },
                                                                  "a:CargoAircraftOnlyForbidden": [
                                                                      "false"
                                                                  ],
                                                                  "a:CargoAircraftOnlyMaxNetQtyPerPackage": [
                                                                      "60 L"
                                                                  ],
                                                                  "a:CargoAircraftOnlyPackingInstructions": [
                                                                      "364"
                                                                  ],
                                                                  "a:CargoAircraftOnlyQuantity": [
                                                                      "60"
                                                                  ],
                                                                  "a:CargoAircraftOnlyUnitOfMeasureId": [
                                                                      "L"
                                                                  ],
                                                                  "a:DoNotPrintPsnReferenceOnly": [
                                                                      "false"
                                                                  ],
                                                                  "a:EmergencyResponseDrillCode": [
                                                                      "3L"
                                                                  ],
                                                                  "a:ErgGuideNumber": [
                                                                      "128"
                                                                  ],
                                                                  "a:ExceptedQuantityCode": [
                                                                      "E2"
                                                                  ],
                                                                  "a:ExceptedQuantityPermitted": [
                                                                      "false"
                                                                  ],
                                                                  "a:ExceptedMaxInnerLiquidQuantity": [
                                                                      "0"
                                                                  ],
                                                                  "a:ExceptedMaxInnerLiquidUnitOfMeasureId": [
                                                                      "None"
                                                                  ],
                                                                  "a:ExceptedMaxInnerSolidQuantity": [
                                                                      "0"
                                                                  ],
                                                                  "a:ExceptedMaxInnerSolidUnitOfMeasureId": [
                                                                      "None"
                                                                  ],
                                                                  "a:ExceptedMaxOuterLiquidQuantity": [
                                                                      "0"
                                                                  ],
                                                                  "a:ExceptedMaxOuterLiquidUnitOfMeasureId": [
                                                                      "None"
                                                                  ],
                                                                  "a:ExceptedMaxOuterSolidQuantity": [
                                                                      "0"
                                                                  ],
                                                                  "a:ExceptedMaxOuterSolidUnitOfMeasureId": [
                                                                      "None"
                                                                  ],
                                                                  "a:ExemptionRequired": [
                                                                      "false"
                                                                  ],
                                                                  "a:HazardClass": [
                                                                      "3"
                                                                  ],
                                                                  "a:HazardId": [
                                                                      "3183"
                                                                  ],
                                                                  "a:IATA_Id": [
                                                                      "8"
                                                                  ],
                                                                  "a:LabelsRequired": [
                                                                      "Flammable Liquid"
                                                                  ],
                                                                  "a:LtdQtyPassengerAndCargoAircraftForbidden": [
                                                                      "false"
                                                                  ],
                                                                  "a:LtdQtyPassengerAndCargoAircraftMaxNetQtyPerPackage": [
                                                                      "1 L"
                                                                  ],
                                                                  "a:LtdQtyPassengerAndCargoAircraftPackingInstructions": [
                                                                      "Y341"
                                                                  ],
                                                                  "a:LtdQtyPassengerAndCargoAircraftQuantity": [
                                                                      "1"
                                                                  ],
                                                                  "a:LtdQtyPassengerAndCargoAircraftUnitOfMeasureId": [
                                                                      "L"
                                                                  ],
                                                                  "a:NonPrintableAdditionalInformation": [
                                                                      "(including paint, lacquer, enamel, stain, shellac, varnish, polish, liquid filler and liquid lacquer base)"
                                                                  ],
                                                                  "a:PackingGroup": [
                                                                      "II"
                                                                  ],
                                                                  "a:PassengerAndCargoAircraftForbidden": [
                                                                      "false"
                                                                  ],
                                                                  "a:PassengerAndCargoAircraftMaxNetQtyPerPackage": [
                                                                      "5 L"
                                                                  ],
                                                                  "a:PassengerAndCargoAircraftPackingInstructions": [
                                                                      "353"
                                                                  ],
                                                                  "a:PassengerAndCargoAircraftQuantity": [
                                                                      "5"
                                                                  ],
                                                                  "a:PassengerAndCargoAircraftUnitOfMeasureId": [
                                                                      "L"
                                                                  ],
                                                                  "a:PihZoneA": [
                                                                      ""
                                                                  ],
                                                                  "a:ProperShippingName": [
                                                                      "Paint"
                                                                  ],
                                                                  "a:SpecialProvisions": [
                                                                      "A3,A72"
                                                                  ],
                                                                  "a:SpecialProvisionsFlag": [
                                                                      ""
                                                                  ],
                                                                  "a:TechInfoFlag": [
                                                                      "false"
                                                                  ],
                                                                  "a:UnNumber": [
                                                                      "UN1263"
                                                                  ]
                                                              }
                                                          ],
                                                          "a:InfectiousResponsibleParty": [
                                                              ""
                                                          ],
                                                          "a:InfectiousTelephoneNumber": [
                                                              ""
                                                          ],
                                                          "a:InnerContainerQty": [
                                                              "2"
                                                          ],
                                                          "a:InnerContainerUnitOfMeasure": [
                                                              "L"
                                                          ],
                                                          "a:IMODetailCube": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:IMODetailGrossWeight": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:LabelsRequired": [
                                                              "Corrosive"
                                                          ],
                                                          "a:LineItemIdentifier": [
                                                              ""
                                                          ],
                                                          "a:LimitedQuantity": [
                                                              "false"
                                                          ],
                                                          "a:LimitedQuantityPackingInstructions": [
                                                              ""
                                                          ],
                                                          "a:NetWeightOfInnerContainer": [
                                                              "1"
                                                          ],
                                                          "a:NumberOfInnerContainers": [
                                                              "5"
                                                          ],
                                                          "a:NumberOfPackages": [
                                                              "1"
                                                          ],
                                                          "a:PackageDetailId": [
                                                              "367"
                                                          ],
                                                          "a:PackageId": [
                                                              "404"
                                                          ],
                                                          "a:PackageGuid": [
                                                              "334337d3-1020-460f-b198-7744012f40c2"
                                                          ],
                                                          "a:PackageNumber": [
                                                              ""
                                                          ],
                                                          "a:PartNumber": [
                                                              ""
                                                          ],
                                                          "a:PassengerAndCargoAircraftPackingInstructions": [
                                                              "353"
                                                          ],
                                                          "a:PercentageNumber": [
                                                              "0"
                                                          ],
                                                          "a:PhysicalState": [
                                                              "0"
                                                          ],
                                                          "a:Quantity": [
                                                              "5"
                                                          ],
                                                          "a:QuantityExplosive": [
                                                              "0"
                                                          ],
                                                          "a:QValue": [
                                                              "0"
                                                          ],
                                                          "a:RadioActiveChemicalFormula": [
                                                              ""
                                                          ],
                                                          "a:RadioActiveHeight": [
                                                              "0"
                                                          ],
                                                          "a:RadioActiveLabelType": [
                                                              "None"
                                                          ],
                                                          "a:RadioActiveLength": [
                                                              "0"
                                                          ],
                                                          "a:RadioActivePhysicalForm": [
                                                              "None"
                                                          ],
                                                          "a:RadioActiveSurfaceReading": [
                                                              ""
                                                          ],
                                                          "a:RadioActiveTransportIndex": [
                                                              ""
                                                          ],
                                                          "a:RadioActiveTypeOfPacking": [
                                                              "None"
                                                          ],
                                                          "a:RadioActiveUnits": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:RadioActiveWidth": [
                                                              "0"
                                                          ],
                                                          "a:RadionuclideActivity": [
                                                              ""
                                                          ],
                                                          "a:RadioNuclideActivityMeasurement": [
                                                              "None"
                                                          ],
                                                          "a:RadionuclideName": [
                                                              ""
                                                          ],
                                                          "a:RailEmergencyTemperature": [
                                                              "0"
                                                          ],
                                                          "a:RailEmergencyTemperatureUnit": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:RailControlTemperature": [
                                                              "0"
                                                          ],
                                                          "a:RailControlTemperatureUnit": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:RailFlashPoint": [
                                                              "0"
                                                          ],
                                                          "a:RailFlashPointUnit": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:RailPoisonType": [
                                                              {
                                                                  "$": {
                                                                      "i:nil": "true"
                                                                  }
                                                              }
                                                          ],
                                                          "a:RailException500Kg": [
                                                              "false"
                                                          ],
                                                          "a:ReportableQuantity": [
                                                              "false"
                                                          ],
                                                          "a:SpecialProvisions": [
                                                              "true"
                                                          ],
                                                          "a:TechInfoFlag": [
                                                              "false"
                                                          ],
                                                          "a:TechnicalName": [
                                                              ""
                                                          ],
                                                          "a:TypeOfInnerContainer": [
                                                              "AluminiumCans"
                                                          ],
                                                          "a:TypeOfPacking": [
                                                              "FiberboardBox"
                                                          ],
                                                          "a:TypeOfPackingExplosive": [
                                                              "NEM"
                                                          ],
                                                          "a:UnitOfMeasure": [
                                                              "L"
                                                          ],
                                                          "a:UnitOfMeasureExplosive": [
                                                              "kg"
                                                          ]
                                                      }
                                                  ]
                                              }
                                          ],
                                          "a:PortableTankLoad": [
                                              "false"
                                          ],
                                          "a:PrintedFlag": [
                                              "false"
                                          ],
                                          "a:QValue": [
                                              "0"
                                          ],
                                          "a:RadioactiveFlag": [
                                              "false"
                                          ],
                                          "a:Receiver": [
                                              {
                                                  "a:Address1": [
                                                      "100 North DRIVE"
                                                  ],
                                                  "a:Address2": [
                                                      "DOCK 300"
                                                  ],
                                                  "a:Address3": [
                                                      ""
                                                  ],
                                                  "a:City": [
                                                      "Chicago"
                                                  ],
                                                  "a:Country": [
                                                      "US"
                                                  ],
                                                  "a:Name": [
                                                      "UPS-SCS U00"
                                                  ],
                                                  "a:PostalCode": [
                                                      "60188"
                                                  ],
                                                  "a:ReceiverId": [
                                                      "413"
                                                  ],
                                                  "a:ReceiverNumber": [
                                                      "ESHIP_123"
                                                  ],
                                                  "a:ShipperId": [
                                                      "10"
                                                  ],
                                                  "a:State": [
                                                      "FL"
                                                  ]
                                              }
                                          ],
                                          "a:Shipper": [
                                              {
                                                  "a:Address1": [
                                                      "3875 Airways"
                                                  ],
                                                  "a:Address2": [
                                                      "3875 Airways"
                                                  ],
                                                  "a:CarrierAccount": [
                                                      {
                                                          "a:AccountId": [
                                                              "24"
                                                          ],
                                                          "a:AccountNumber": [
                                                              "1                        "
                                                          ],
                                                          "a:CarrierCode": [
                                                              "FedEx"
                                                          ],
                                                          "a:ShipperId": [
                                                              "10"
                                                          ]
                                                      }
                                                  ],
                                                  "a:City": [
                                                      "Memphis"
                                                  ],
                                                  "a:Country": [
                                                      "US   "
                                                  ],
                                                  "a:EmergencyNumber": [
                                                      "800-GO-FEDEX        "
                                                  ],
                                                  "a:EmergencyResponseRegistrant": [
                                                      "800-GO-FEDEX"
                                                  ],
                                                  "a:Name": [
                                                      "FSC FedEx"
                                                  ],
                                                  "a:PostalCode": [
                                                      "38116          "
                                                  ],
                                                  "a:ShipperId": [
                                                      "10"
                                                  ],
                                                  "a:Signature": [
                                                      {
                                                          "a:DotCertificateDate": [
                                                              "1753-01-01T00:00:00"
                                                          ],
                                                          "a:DotCertificateExpirationDate": [
                                                              "1753-01-01T00:00:00"
                                                          ],
                                                          "a:IATACertificateDate": [
                                                              "1753-01-01T00:00:00"
                                                          ],
                                                          "a:IATACertificateExpirationDate": [
                                                              "1753-01-01T00:00:00"
                                                          ],
                                                          "a:ShipperId": [
                                                              "10"
                                                          ],
                                                          "a:SignatureId": [
                                                              "22"
                                                          ],
                                                          "a:SignatureOnCrossBorderLabel": [
                                                              "true"
                                                          ],
                                                          "a:SignatureOnIATA": [
                                                              "true"
                                                          ],
                                                          "a:SignatureOnOp900": [
                                                              "true"
                                                          ],
                                                          "a:SignatureOnOp950": [
                                                              "true"
                                                          ],
                                                          "a:SignatureOnUpsLabel": [
                                                              "true"
                                                          ],
                                                          "a:SignatureOnUpsManifest": [
                                                              "true"
                                                          ],
                                                          "a:SignatureType": [
                                                              "ShippingPerson"
                                                          ],
                                                          "a:Value": [
                                                              "FSC DG Shipper"
                                                          ]
                                                      }
                                                  ],
                                                  "a:Signatures": [
                                                      {
                                                          "$": {
                                                              "i:nil": "true"
                                                          }
                                                      }
                                                  ],
                                                  "a:State": [
                                                      "TN        "
                                                  ]
                                              }
                                          ],
                                          "a:SingleFacilityLoad": [
                                              "false"
                                          ],
                                          "a:Template": [
                                              "false"
                                          ],
                                          "a:TemplateName": [
                                              ""
                                          ],
                                          "a:TypeOfPacking": [
                                              "FiberboardBox"
                                          ]
                                      }
                                  ],
                                  "a:PackageUri": [
                                      "https://v3.sandbox.hazmatcomplianceengine.com/GUI/Package.aspx?Id=334337d3-1020-460f-b198-7744012f40c2"
                                  ],
                                  "a:DiagramUri": [
                                      "https://v3.sandbox.hazmatcomplianceengine.com/Diagram/Diagram.aspx?Id=334337d3-1020-460f-b198-7744012f40c2"
                                  ],
                                  "a:CarrierData": [
                                      {
                                          "$": {
                                              "i:nil": "true"
                                          }
                                      }
                                  ],
                                  "a:Success": [
                                      "true"
                                  ]
                              }
                          ]
                      }
                  ]
              }
          }
      }

          // Update the products table
          let SuccessFlag = responsee?.json["s:Envelope"]?.["s:Body"]?.[0]?.PackageResponse?.[0]?.["a:Success"];
          console.log("SuccessFlag",SuccessFlag);
          const errorCode = response?.json["s:Envelope"]?.["s:Body"]?.[0]?.PackageResponse?.[0]?.["a:Errors"]?.[0]?.["a:ErrorData"]?.[0]?.["a:ErrorCode"];
          console.log("errorCode",errorCode);

          const fieldName = response?.json["s:Envelope"]?.["s:Body"]?.[0]?.PackageResponse[0]?.["a:Errors"]?.[0]?.["a:ErrorData"]?.[0]?.["a:FieldName"];
          console.log("fieldName",fieldName);

          const description = response?.json["s:Envelope"]?.["s:Body"]?.[0]?.PackageResponse?.[0]?.["a:Errors"]?.[0]?.["a:ErrorData"]?.[0]?.["a:Description"];
          console.log("description",description);

          if (!SuccessFlag) {
            // ✅ Handle errors properly
            const errorData = response?.json?.["s:Envelope"]?.["s:Body"]?.[0]?.PackageResponse?.[0]?.["a:Errors"]?.[0]?.["a:ErrorData"]?.[0];
            console.log("Error Data:", errorData);

          Swal.fire({
            icon: 'error',
            title: `Error Code: ${errorCode}`,
            text: `${fieldName}: ${description}`,
            confirmButtonColor: '#d33'
          });
        
            return;
          }

        const packageUrl = responsee?.json?.["s:Envelope"]?.["s:Body"]?.[0]?.PackageResponse?.[0]?.["a:DiagramUri"]?.[0];
        console.log("Package URL:", packageUrl);
        
      // Define payload for the second API call
      const payload = {
        ItemsInfo: validProducts,
        SpecialServices: {},
        Weightunits: '',
        Weight: totalWeight.toFixed(2),
        DimensionUnits: '',
        Sno: 1,
        IsInternal: true,
        Image: packageUrl || ''  // Add PackageImage to each item
      };
  
      // **Second API Call: Pack All Items**
      this.ShipNowService.packAllItems(payload).subscribe((packResponse) => {
        console.log("PackAll Response:", packResponse);
        
        // Update the products table
        validProducts.forEach(product => {
          const filter=this.products.find(item=> item.product == product.product);
          this.updateBalanceAfterPacking(filter, filter.partialQuantity);
          filter.partialQuantity = 0; // Reset partial quantity
        });

        // Remove products with zero balance from the list

        this.products = this.products.filter(product => product.balanceQuantity > 0);

        if(packType == 'Pack'){
           // Check if there's already a packed item with the same HU
        const existingPackedItem = this.packedItems.find(packedItem => packedItem.HU === response.HU);
        if (existingPackedItem) {
          // Merge ItemsInfo for existing packed item
          packResponse.ItemsInfo.forEach(item => existingPackedItem.ItemsInfo.push(item));
        } else {
          // Add a new packed item if it doesn't exist
          this.packedItems.push({
            HU: packResponse.HU,
            Weight: packResponse.Weight || '11',
            WeightUnits: packResponse.Weightunits,
            dimension: packResponse.ItemsInfo?.[0]?.dimension || '',
            dimensionUnits: packResponse.DimensionUnits,
            tracking: packResponse.tracking || '',
            ItemsInfo: packResponse.ItemsInfo,
            id: packResponse.id,
            HTSCode: packResponse?.HTSCode,
            unitCost: packResponse?.unitCost,
            unitWeight: packResponse?.unitWeight,
            Image: packResponse?.Image,
            isDG: false,
          });
        }
        this.UpdatePackage(packResponse, 'pack');
        this.updateShipmentNotes("Items are packed successfully");
        this.sharedService.updateinternationalHU(this.packedItems);

        this.dataService.setPackingInfoData(this.packedItems);
        }
        // After all products are packed, create 3 empty rows if the products list is empty
        if (this.products.length === 0) {
          for (let i = 0; i < 1; i++) {
            this.products.push({
              product: '',
              description: '',
              totalQuantity: 0,
              balanceQuantity: 0,
              partialQuantity: 0,
              isSerial: false,
              isDG: false,
            });
          }
        }
        
      }, (error) => {
        console.error("PackAll API Error:", error);
        this.warningPopup.showWarning('Failed to pack items. Please try again.');
      });
  
    },
    (error) => {
      console.error("DG Pack API Error:", error);
      this.warningPopup.showWarning('Failed to pack dangerous goods. Please try again.');
    }
  );
}


  packAllItemsDG(packType): void {
    const dimensionMap = this.Dimensions.reduce((acc, dimension) => {
      acc[dimension.Name] = dimension.dimensionvalue;
      return acc;
    }, {});
    // Prepare valid products by updating partialQuantity to balanceQuantity
    const validProducts = this.products
      .filter(product =>
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity >= 0
      )
      .map(product => {
        // const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: Number(product.balanceQuantity),
          balanceQuantity: 0,
          totalQuantity: Number(product.totalQuantity),
          dimensionvalue: product.Dimension
        };
      });
    console.log(validProducts);
    if (validProducts.length === 0) {
      this.warningPopup.showWarning('Please add partial quantity for at least one valid product.');
      // this.messageService.add({
      //   severity: 'warn',
      //   summary: 'Validation Error',
      //   detail: 'Please add partial quantity for at least one valid product.',
      //   life: 3000
      // });
      return;
    }
    const validDGProducts = this.products
      .filter(product =>
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        //product.partialQuantity > 0 &&
        product.isDG == true
    )
      .map(product => {
        // const dimensionvalue = dimensionMap[product.dimension] || 'Unknown';
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: Number(product.balanceQuantity),
          balanceQuantity: 0,
          totalQuantity: Number(product.totalQuantity),
          dimensionvalue: product.Dimension
        };
      });
    const validDGPackages = this.packedItems
      .filter(product =>
        product.HU &&
        product.isDG == true
      )

    if (validDGPackages.length > 0) {
      if (validDGProducts.length === 0) {
        this.warningPopup.showWarning('you can not combine DG package with non DG package.');
        return;
      }
    }
    if (validDGProducts.length === 0) {
      this.warningPopup.showWarning('Add DG item for package creation.');
      return;
    }
    if (validProducts.length > validDGProducts.length) {
      this.warningPopup.showWarning('you can  not combine DG items with non DG only.');
      return;
    }
    let totalWeight = 0;
    validProducts.forEach(product => {
      const quantity = parseInt(product.partialQuantity);
      const unitWeight = parseFloat(product.unitWeight);
      if (quantity > 0 && unitWeight > 0) {
        totalWeight += quantity * unitWeight;
      }
    })
    // Prepare the payload
    const payload = {
      ItemsInfo: validProducts,
      SpecialServices: {},
      Weightunits: '',
      Weight: totalWeight.toFixed(2),
      DimensionUnits: '',
      Sno: 1,
      IsInternal: true,
    };

    this.ShipNowService.packAllItems(payload).subscribe((response) => {
      console.log(response.ItemsInfo);
      // response.ItemsInfo.forEach(item => {
      //   const product = this.products.find(p => p.product === item.product);
      //   console.log('product', product);

      //   if (product) {
      //     if (!product.deducted) {
      //       product.deducted = true; // Mark as deducted for future saves
      //     } else if (product.balanceQuantity >= item.partialQuantity) {
      //       product.balanceQuantity -= item.partialQuantity;
      //     } else {
      //       console.log("from here packall");
      //       this.warningPopup.showWarning('Balance quantity cannot be negative.');
      //       // this.messageService.add({
      //       //   severity: 'error',
      //       //   summary: 'Error',
      //       //   detail: 'Balance quantity cannot be negative.',
      //       //   life: 3000
      //       // });
      //       return; // Stop further processing if any product is invalid
      //     }
      //   }
      // });

      // updating this field for shipping rates 
      this.UpdatePackage(response, 'packall');

      // Ensure Items (products) stay the same unless specifically updated
      delete this.shipment?.Items;

      console.log('Updated Shipment Data:', this.shipment);
      this.freightService.setShippingChargesData(this.shipment);
      // Process each item in the response

      if (packType == 'PackAll') {
        // Check if there's already a packed item with the same ID
        let existingPackedItem = this.packedItems.find(packedItem => packedItem.HU === response.HU);
        this.products.forEach(product => {
          product.balanceQuantity = 0; // Reset balance quantity after packing
          product.partialQuantity = 0; // Reset partial quantity
        });
        let productFilter = this.products.filter(x => x.product != '' && x.totalQuantity != '0');
        // Remove the filtered items from the original array
        this.products = this.products.filter(x => !(
          productFilter.some(filteredItem =>
            filteredItem.product === x.product && filteredItem.totalQuantity === x.totalQuantity
          )
        ));
        if (existingPackedItem) {
          // Merge ItemsInfo for existing packed item
          response.ItemsInfo.forEach(item => existingPackedItem.ItemsInfo.push(item));
        } else {
          // Add a new packed item if it doesn't exist
          this.packedItems.push({
            HU: response.HU,
            Weight: response.Weight || '11',
            WeightUnits: response.Weightunits,
            dimension: response.ItemsInfo?.[0]?.dimension || '',
            dimensionUnits: response.DimensionUnits,
            class: '', // You may need to adjust this field if needed
            tracking: response.tracking || '',
            ItemsInfo: response.ItemsInfo,
            id: response.id,  // Store the ID for future reference,
            isDG: false,
          });
          this.dataService.setPackingInfoData(this.packedItems);
          this.sharedService.updateinternationalHU(this.packedItems);
          console.log(this.packedItems);
          console.log(this.shipment);

        }
        this.dataService.setPackingInfoData(this.packedItems);
      }
      if (this.products.length === 0) {
        for (let i = 0; i < 1; i++) {
          this.products.push({
            product: '',
            description: '',
            totalQuantity: 0,
            balanceQuantity: 0,
            partialQuantity: 0,
            isSerial: false,
            isDG: false,
          });
        }
      }
      // Show success toast
      //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
    }, (error) => {
      // Show error toast
      this.warningPopup.showWarning('Failed to pack items. Please try again.');
      // this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to pack items. Please try again.', life: 3000 });
    });
  }

  onRowClick(rowIndex: number): void {
   if (rowIndex === this.products.length - 1 && this.products[rowIndex].product) {
      // If it's the last row, add a new row
      this.addNewRow();
    }
  }
  addNewRow(): void {
    const newRow = {
      sno: this.products.length + 1, // Automatically increment S.No
      product: '',
      description: '',
      totalQuantity: 0,
      balanceQuantity: 0,
      partialQuantity: 0
    };
    this.products.push(newRow);
  }
  
  validateInput(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.charCode);
    if (!/^[0-9]*$/.test(inputChar)) {
      event.preventDefault();
    }
  }

  validateInputWithoutDecimals(event: KeyboardEvent) {
    const charCode = event.key;
  
    // Check if the entered character is not a digit
    if (!/^[0-9]$/.test(charCode)) {
      event.preventDefault(); // Prevent invalid input
    }
  }
  

  unitValidateInput(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    let inputValue = inputElement.value;
  
    const pattern = /^[0-9]+(\.[0-9]{0,5})?$/;
  
    if (pattern.test(inputValue)) {
      inputValue = inputElement.value;
    } else {
      inputValue = inputValue.replace(/[^0-9.]/g, '');  
  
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

  // unitValidateInput(event: Event) {
  //   const inputElement = event.target as HTMLInputElement;
  //   let inputValue = inputElement.value;
  
  //   // Remove any non-numeric characters
  //   inputValue = inputValue.replace(/[^0-9]/g, ''); 
  
  //   // If the input value is greater than the allowed value (e.g., 10000), we reset it
  //   if (parseFloat(inputValue) > 10000) {
  //     inputValue = '10000'; // or any max value you want to set
  //   }
  
  //   // Update the value in the input field
  //   inputElement.value = inputValue;
  // }
  

  currencyInputUppercase(event: Event, index: number) {
    const inputElement = event.target as HTMLInputElement;
    let inputValue = inputElement.value;
  
    // Convert the input value to uppercase
    inputElement.value = inputValue.toUpperCase();
  
    // Only update the Currency of the product at the given index
    this.products[index].Currency = inputElement.value;
  
    // Optionally log the updated product
    console.log(this.products[index]);
  }
  
  

  dimensionValidateInput(event: Event, rowIndex, objectName) {
    const inputElement = event.target as HTMLInputElement;
      const inputValue = inputElement.value;
      const pattern = /^[0-9Xx]*$/;
      const filteredValue = inputValue.split('').filter(char => pattern.test(char)).join('');
      inputElement.value = filteredValue.toUpperCase();
      if(objectName=='packedItems'){
      this.packedItems[rowIndex]['dimension']=filteredValue.toUpperCase();
      }else if(objectName=='products'){
      this.products[rowIndex]['dimension']=filteredValue.toUpperCase();
      }
     
  }

  saveDimension() {
    this.dimensionNameFlag = false
    this.Dimensions.forEach((item) => {
      if (item.Name === this.dimensionForm.Name) {
        this.dimensionForm.Name = null
        this.dimensionNameFlag = true
      }
    })
    if (!this.dimensionNameFlag) {
      this.dimensionForm.LocationId = this.locationId
      const dimesionValue = String(this.dimensionForm.Length).trim() + 'X' + String(this.dimensionForm.Width).trim() + 'X' + String(this.dimensionForm.Height).trim()
      this.dimensionForm.dimensionvalue = dimesionValue
      this.erpService.postMasters('dimensions', this.dimensionForm).subscribe(
        (response) => {
          this.retrieveStoredItem(`${this.dimensionForm.Name} (${this.dimensionForm.dimensionvalue})`);
          this.dimensionOver.hide();
          this.defaultLocationService.refreshDefaultLocation(this.locationId);
        })

    }
  }

  cancelDimension() {
    this.dimensionOver.hide()
  }


  dimensionOnInputChange(field) {
    const value = this.dimensionForm[field];
    if (value < 0 || value > 999) {
      this.dimensionForm[field] = null
    }
    this.isdimensionFormValid();

  }
  restDimensionForm() {
    this.dimensionForm = { "LocationId": "", "Name": "", "Length": null, "Width": null, "Height": null, "Volume": null, "dimensionvalue": "", "IsActive": true, "id": null };
    this.dimensionNameFlag = false;

  }
  isdimensionFormValid(): boolean {
    return this.dimensionForm.Name &&
      this.dimensionForm.Length !== null &&
      this.dimensionForm.Width !== null &&
      this.dimensionForm.Height !== null;
  }
  addDimensionOpen(event: Event, i, tableArray) {
    if (this.dimensionOver) {
      this.dimensionOver.show(event);
      this.selectedProductRow = i
      this.selectedTableArray = tableArray
    }
  }
  receiveData(data: any) {
    this.packFinalColumns = structuredClone(data);
  }

  receiveColumnConfigpalletData(data: any) {
    this.palletGridFinalColumns = structuredClone(data);
  }
  
  UpdatePackage(response, type){
    if (response && response.ItemsInfo) {
      // Mapping ItemsInfo from response to package structure
      const newPackages = [{
        ItemsInfo: response.ItemsInfo.map(item => ({
          ItemNo: item.product,
          ProductNo: item.product,
          Description: item.description || '',
          IsDG: false,
          UnitCost: item.unitCost || item.UnitCost || '',  // Map UnitCost if needed
          UnitWeight: item.unitWeight || '',
          Dimension: item.dimension === 'Select' ? '' : (item.dimension?.match(/\(([^)]+)\)/)?.[1] || item.dimension),
          HTSCode: item.HTSCode || '',
          UN: '',
          Class: '50',
          NMFC: '',
          Category: '',
          IsSerial: null,
          IsBatch: null,
          IsStackable: null,
          IsActive: true,
          LocationId: '',
          id: item.id || 1,
          Sno: 1,
          Quantity: item.totalQuantity,
          Partial: type == 'pack' ? item.partialQuantity : item.balanceQuantity,
          Balance: 0,
          CountryofMFR: item?.CountryofMFR,
          Currency: item?.Currency,
          ECCN: item?.ECCN,
          LicenseNo: item?.LicenseNo,
          UOM: item?.UOM,
          epc: item?.epc,
        })),
        SpecialServices: {},  // Retain special services if needed
        Weightunits: response.Weightunits || '',
        DimensionUnits: response.DimensionUnits || '',
        Sno: 1,  // Adjust as needed
        HU: response.HU,
        Weight: response.Weight ? response.Weight.toString() : 2,
        Dimension: response.ItemsInfo?.[0]?.dimension,
        PackageSpecialServiceTyeps: []
      }];
      
      // Copying current shipment data
      console.log(this.shipment);
      console.log("newPackages",newPackages);

      // Append the new packages to the existing Packages
      if (!this.shipment){
        this.shipment=[]
      }

      if (!Array.isArray(this.shipment.Packages)) {
        this.shipment.Packages = [];
      }

      if(this.shipment?.Packages){

      this.shipment.Packages = [...this.shipment.Packages,...newPackages];
      }else{
        this.shipment.Packages = newPackages;
      }

  }
  }

  receivePalletData(data: any) {
    this.palletFinalColumns = structuredClone(data);
  }

  openMultilevelPackInfoDialog(): void {    
    const validProducts = this.products
      .filter(product =>
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0
      )
      .map(product => {
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          // partialQuantity: product.balanceQuantity,
        };
      });
    this.displayPalletPackDialog = true;
  }

  UpdateBox(response, type) {
    if (response && response.ItemsInfo) {
      // Mapping ItemsInfo from response to package structure
      const newPackages = [{
        ItemsInfo: response.ItemsInfo.map(item => ({
          ItemNo: item.product,
          ProductNo: item.product,
          Description: item.description || '',
          IsDG: false,
          UnitCost: item.unitCost || item.UnitCost || '',  // Map UnitCost if needed
          UnitWeight: item.unitWeight || '',
          Dimension: item.dimension === 'Select' ? '' : (item.dimension?.match(/\(([^)]+)\)/)?.[1] || item.dimension),
          HTSCode: item.HTSCode || '',
          ECCN: '',
          UN: '',
          Class: '50',
          NMFC: '',
          Category: '',
          IsSerial: null,
          IsBatch: null,
          IsStackable: null,
          IsActive: true,
          LocationId: '',
          id: item.id || 1,
          Sno: 1,
          Quantity: item.totalQuantity,
          Partial: type == 'pack' ? item.partialQuantity : item.balanceQuantity,
          Balance: 0
        })),
        SpecialServices: {},  // Retain special services if needed
        Weightunits: response.Weightunits || '',
        DimensionUnits: response.DimensionUnits || '',
        Sno: 1,  // Adjust as needed
        HU: response.HU,
        product: response.HU,
        description: response.HU + "_Box",
        totalQuantity: 1,
        balanceQuantity: 1,
        partialQuantity: 1,
        Weight: response.Weight ? response.Weight.toString() : 2,
        Dimension: response.ItemsInfo?.[0]?.dimension,
        PackageSpecialServiceTyeps: []
      }];

      // Copying current shipment data
      console.log(this.shipment);
      console.log("newPackages", newPackages);

      // Append the new packages to the existing Packages
      if (!this.shipment) {
        this.shipment = []
      }
      if (this.shipment?.BoxPackages) {
        this.shipment.BoxPackages = [...this.shipment.BoxPackages, ...newPackages];
      } else {
        this.shipment.BoxPackages = newPackages;
      }

    }
  }
  
  deleteBoxItem(box: PackedBoxItem): void {
    // Find the most recently added packed item (assuming the last item in packedItems is the most recent)
    // Proceed with deletion of the most recent packed item
    this.confirmPopup.showConfirm(
      'Are you sure you want to delete this packed item?',
      () => {
        //Check if there are any existing products with valid product and description
        const checkProducts = this.products.filter(x => x.product !== '' && x.description !== '');
        const checkProductExistFlag = checkProducts.length === 0;
        if (!box.autopack) {
          if (checkProductExistFlag) {
            // If no valid products exist, map the new item to products
            this.mapDataToProducts(box);
          } else {
            // Process each item in ItemsInfo
            box.ItemsInfo.forEach(info => {
              const product = this.products.find(p => p.product === info.product);

              if (product) {
                // Update quantities for an existing product
                product.balanceQuantity += info.partialQuantity;
                product.partialQuantity -= info.partialQuantity;
                // Ensure balanceQuantity does not exceed totalQuantity
                product.balanceQuantity = Math.min(product.balanceQuantity, product.totalQuantity);
                // Ensure partialQuantity does not go below zero
                product.partialQuantity = Math.max(product.partialQuantity, 0);
                // Map the updated product data
                this.mapDataToProducts(product);
              } else {
                // If the product is not found, map the new item to products
                this.mapDataToProducts(box);
              }
            });
          }
        }
        // Remove the processed item from packedItems and update data service
        this.packedItems = this.packedItems.filter(packedItem => packedItem !== box);
      }
    );
  }

  deleteAllBoxHU() {
    if(!this.disableFieldsFlag){
      if (this.packedItems.length === 0) {
        // Show error message if trying to delete when there is only one row
        this.warningPopup.showWarning('At least one H.U. is required to proceed with the deletion.');
      } else {
        this.confirmPopup.showConfirm(
          'Are you sure you want to delete all packed items?',
          () => {
            // Proceed with the deletion if confirmed
            // this.packedItems = [];
            let item: any = this.packedItems;
            const checkProducts = this.products.filter(x => x.product !== '' && x.description !== '');
            const checkProductExistFlag = checkProducts.length === 0;
            if (!item.autopack) {
              if (checkProductExistFlag) {
                // If no valid products exist, map the new item to products
               const package_item = this.packedItems.flatMap(pkg => pkg.ItemsInfo)
               const processed_items = this.processProducts(package_item)
              this.mapDataToProducts({ItemsInfo : processed_items});
              } else {
                // Process each item in ItemsInfo
                item?.[0]?.ItemsInfo.forEach(info => {
                  const product = this.products.find(p => p.product === info.product);
  
                  if (product) {
                    // Update quantities for an existing product
                    product.balanceQuantity += info.partialQuantity;
                    product.partialQuantity -= info.partialQuantity;
                    // Ensure balanceQuantity does not exceed totalQuantity
                    product.balanceQuantity = Math.min(product.balanceQuantity, product.totalQuantity);
                    // Ensure partialQuantity does not go below zero
                    product.partialQuantity = Math.max(product.partialQuantity, 0);
                    // Map the updated product data
                    this.mapDataToProducts(product);
                  } else {
                    // If the product is not found, map the new item to products
                    this.mapDataToProducts(item);
                  }
                });
              }
            }
            // Remove the processed item from packedItems and update data service
            this.packedItems = this.packedItems.filter(packedItem => packedItem !== item);
            this.packedItems = [];
          },
          // this.alertService.showInfo('Deleted', 'All items deleted successfully.');
          () => {
            // this.alertService.showInfo('Cancelled', 'Delete action cancelled.');
          }
        );
  
      }
    }
  }
  
  // Pallet Logic start here //  
  openPalletPackInfoDialog(packType: string) {
    const validBox = this.packedItems
      .filter(box => box.HU);
    if (validBox.length === 0) {
      this.warningPopup.showWarning('Please select at least one valid box.');
      return;
    }
    if (packType == "PackPallet") {
      this.PackPalletItem(); // Call packItem function after closing the dialog
    }
    else {
      this.PackAllPalletItems(); // Call packItem function after closing the dialog
    }
  }

  PackPalletItem(): void {
    const validBox = this.packedItems
      .filter(box => box.HU && box.selectRow);
    const payload = {
      ItemsInfo: validBox,
      SpecialServices: {},
      Weightunits: '',
      DimensionUnits: '',
      Sno: 1,
      IsInternal: true,
      NumberofBoxes: validBox.length
    };
    this.ShipNowService.packItem(payload).subscribe(
      (response) => {
        // Check if there's already a packed item with the same HU
       
        // Add a new packed item if it doesn't exist
        this.packedPalletItems.push({
          HU: response.HU,
          Weight: response.Weight || '11',
          WeightUnits: response.Weightunits,
          dimension: response.ItemsInfo?.[0]?.dimension || '',
          dimensionUnits: response.DimensionUnits,
          tracking: response.tracking || '',
          ItemsInfo: response.ItemsInfo,
          id: response.id,
          HTSCode: response?.HTSCode,
          unitCost: response?.unitCost,
          unitWeight: response?.unitWeight,
        });
      
        this.UpdatePallet(response, 'pack');
        this.dataService.setPackingPalletInfoData(this.packedPalletItems);
        // this.sharedService.updateinternationalHU(this.packedPalletItems);
        validBox.forEach(box=>{
         this.packedItems = this.packedItems.filter(item=>item.HU != box.HU )
        })
      },
      (error) => {
        this.warningPopup.showWarning('Failed to pack items. Please try again.');
      }
    );
  }

  PackAllPalletItems(): void {
    // Prepare valid products by updating partialQuantity to balanceQuantity
    const validItems = this.packedItems
      .filter(pack => pack.HU);
    if (validItems.length === 0) {
      this.warningPopup.showWarning('Please add partial quantity for at least one valid product.');
      return;
    }
    // Prepare the payload
    const payload = {
      ItemsInfo: validItems,
      SpecialServices: {},
      Weightunits: '',
      DimensionUnits: '',
      Sno: 1,
      IsInternal: true,
      NumberofBoxes: validItems.length
    };

    this.ShipNowService.packAllItems(payload).subscribe((response) => {
      console.log(response);

      // updating this field for shipping rates 
      this.UpdatePallet(response, 'packall');

      // Ensure Items (products) stay the same unless specifically updated
      delete this.shipment?.Items;

      console.log('Updated Shipment Data:', this.shipment);
      //this.freightService.setShippingChargesData(this.shipment);
      // Process each item in the response
      response.ItemsInfo.forEach(item => {
        const product = this.packedItems.find(p => p.product === item.product);

        if (product) {
          if (!product.deducted) {
            product.deducted = true; // Mark as deducted for future saves
          }
        }
      });

      // Check if there's already a packed item with the same ID
      let existingPackedItem = this.packedPalletItems.find(packedItem => packedItem.HU === response.HU);
     
      if (existingPackedItem) {
        // Merge ItemsInfo for existing packed item
        response.ItemsInfo.forEach(item => existingPackedItem.ItemsInfo.push(item));
      } else {
        // Add a new packed item if it doesn't exist
        this.packedPalletItems.push({
          HU: response.HU,
          Weight: response.Weight || '11',
          WeightUnits: response.Weightunits,
          dimension: response.ItemsInfo?.[0]?.dimension || '',
          dimensionUnits: response.DimensionUnits,
          class: '', // You may need to adjust this field if needed
          tracking: response.tracking || '',
          ItemsInfo: response.ItemsInfo,
          id: response.id,  // Store the ID for future reference,
          NumberofBoxes: response.NumberofBoxes,
          isDG: false,
        });
      }
      this.packedItems = [];
      this.dataService.setPackingPalletInfoData(this.packedPalletItems);
      console.log(this.packedPalletItems)
      // this.sharedService.updateinternationalHU(this.packedPalletItems);     
    }, (error) => {
      // Show error toast
      this.warningPopup.showWarning('Failed to pack items. Please try again.');
      // this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to pack items. Please try again.', life: 3000 });
    });
  }

  UpdatePallet(response, type) {
    if (response && response.ItemsInfo) {
      // Mapping ItemsInfo from response to package structure
      const newPackages = [{
        ItemsInfo: response.ItemsInfo.map(item => ({
          ItemNo: item.product,
          ProductNo: item.product,
          Description: item.description || '',
          IsDG: false,
          UnitCost: item.unitCost || item.UnitCost || '',  // Map UnitCost if needed
          UnitWeight: item.unitWeight || '',
          Dimension: item.dimension === 'Select' ? '' : (item.dimension?.match(/\(([^)]+)\)/)?.[1] || item.dimension),
          HTSCode: item.HTSCode || '',
          ECCN: '',
          UN: '',
          Class: '50',
          NMFC: '',
          Category: '',
          IsSerial: null,
          IsBatch: null,
          IsStackable: null,
          IsActive: true,
          LocationId: '',
          id: item.id || 1,
          Sno: 1,
          Quantity: item.totalQuantity,
          Partial: type == 'pack' ? item.partialQuantity : item.balanceQuantity,
          Balance: 0
        })),
        SpecialServices: {},  // Retain special services if needed
        Weightunits: response.Weightunits || '',
        DimensionUnits: response.DimensionUnits || '',
        Sno: 1,  // Adjust as needed
        HU: response.HU,
        Weight: response.Weight ? response.Weight.toString() : 2,
        Dimension: response.ItemsInfo?.[0]?.dimension,
        PackageSpecialServiceTyeps: []
      }];

      // Copying current shipment data
      console.log(this.shipment);
      console.log("newPackages", newPackages);

      // Append the new packages to the existing Packages
      if (!this.shipment) {
        this.shipment = []
      }
      if (this.shipment?.PalletPackages) {
        this.shipment.PalletPackages = [...this.shipment.PalletPackages, ...newPackages];
      } else {
        this.shipment.PalletPackages = newPackages;
      }

    }
  }
  
  deletePalletItem(pallet): void {
    // Find the most recently added packed item (assuming the last item in packedItems is the most recent)
    // Proceed with deletion of the most recent packed item
    this.confirmPopup.showConfirm(
      'Are you sure you want to delete this packed item?',
      () => {
        pallet.ItemsInfo.forEach(item => {
            if(item.HU){
              item.selectRow = false;
              this.packedItems.push(item)
          }
        });
        // Remove the processed item from packedItems and update data service
        this.packedPalletItems = this.packedPalletItems.filter(packedItem => packedItem !== pallet);
        this.shipment.PalletPackages = this.shipment?.PalletPackages?.filter(packedItem => packedItem.HU !== pallet.HU);
        this.dataService.setPackingPalletInfoData(this.packedPalletItems);
      }
    );
  }

  deleteAllPalletHU() {
    if (this.packedPalletItems.length === 0) {
      // Show error message if trying to delete when there is only one row
      this.warningPopup.showWarning('At least one H.U. is required to proceed with the deletion.');
    } else {
      this.confirmPopup.showConfirm(
        'Are you sure you want to delete all packed items?',
        () => {
          this.packedPalletItems.forEach(item=>{
            item.ItemsInfo.forEach(box=>{
              if (box.HU){
                box.selectRow = false;
                this.packedItems.push(box);
              }
            })
           
          })
          this.dataService.setPackingPalletInfoData(this.packedPalletItems);
          this.packedPalletItems = [];
        },
        // this.alertService.showInfo('Deleted', 'All items deleted successfully.');
        () => {
          // this.alertService.showInfo('Cancelled', 'Delete action cancelled.');
        }
      );
    }
  }

  getBoxs(item) {
    item.ItemsInfo.forEach(subItem => {
      subItem.totalProductQuantity = subItem.ItemsInfo.reduce((sum, box) => sum + box.partialQuantity, 0);
    });
    this.selectedProduct = item;
    this.displayBoxDetails = true;
  }
 
  ContinuePalletPack() {
    this.displayPalletPackDialog = false;
  }  
  // Pallet Logic ends here //

  receiveProductConfigData(data: any) {
    this.ProductFinalColumns = structuredClone(data);
  }

  processProducts(products: any[]): any[] {
    const result: any[] = [];
    products.forEach(product => {
      const existingProduct = result.find(p => p.product === product.product
         && p.partialQuantity < product.totalQuantity );
      if (existingProduct) {
        existingProduct.partialQuantity += product.partialQuantity;
      } else {
        result.push({ ...product });
      }
    });
    return result;
  }
  activeEditors: Set<number> = new Set();

  // Activate row editing mode

  // Focus handler to keep the row active
  onFocus(index: number): void {
    this.activeEditors.add(index);
  }

  // Blur handler to deactivate based on selection
  onBlur(index: number, event: FocusEvent): void {
    const input = event.target as HTMLInputElement;
    const selection = document.getSelection()?.toString();

    if (selection) {
      input.focus(); // Retain focus
    } else {
      this.activeEditors.delete(index); // Remove editor mode
    }
  }

  // Check if a row is in editing mode
  isEditing(index: number): boolean {
    const isActive = this.activeEditors.has(index);
    return isActive;
  }

  loadHUGrid(){
    this.sharedService.carrierDetails$.subscribe(carrier => {
      if(carrier){
        if( carrier?.CarrierType == 'LTL'){
          this.PalletGridFlag = true;
        this.filteredLTLClass = this.locationData.ltlclass.filter(item=>item.carrierName == carrier.CarrierName);
        this.filteredPackageType = this.locationData.packagetypes.filter(item=>item.CarrierName == carrier.CarrierName);
        }else{
          this.PalletGridFlag = false;
        }
      }
     
    });
  }

  highlightInput(event: FocusEvent) {
    const inputElement = event.target as HTMLInputElement;
    inputElement.select();
  }
   // Define the onMouseDown method
   onMouseDown(event: MouseEvent): void {
    console.log('Mouse Down', event);
    // Your logic here
  }

  // Define the onMouseUp method
  onMouseUp(event: MouseEvent): void {
    console.log('Mouse Up', event);
    // Your logic here
  }

  // Define the onInputBlur method
  onInputBlur(event: FocusEvent): void {
    console.log('Input Lost Focus', event);
    // Your logic here
  }

  updateShipmentNotes(notes){
    this.ShipmentNotes.unshift( {
      date: new Date().toISOString(),
      name: this.userContext.body.user_id,
      notes: notes
    });
  }

  onProductSearchChange(){
    if(this.productSearchFilter){
      this.productDetails = this.productDetails.filter(item=> (
      item?.ProductNo?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.Description?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.HTSCode?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.ECCN?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())
      || (item?.ItemNo?.toLowerCase())?.includes(this.productSearchFilter.toLowerCase())      
      );

      // Filter `dgGoodsDetails`
      this.dgGoodsDetails = this.dgGoodsDetailsBackup.filter(item => (
        item?.UN?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.Description?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.HazardId?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.ErgGuideNumber?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||  
        item?.HazardClass?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase())  ||
        item?.LabelsRequired?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase())  ||
        item?.AdditionalInfo?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase()) ||
        item?.PackingGroup?.toLowerCase()?.includes(this.productSearchFilter.toLowerCase())
      ));
    }
    else{
      this.productDetails = this.productDetailsBackup;
      this.dgGoodsDetails = this.dgGoodsDetailsBackup;
    }
  }
  dgproductsData : boolean = false;
  sanitizedUrl: SafeResourceUrl;

  // openImageModal(row)
  // {
    
  //   console.log(row);
  //   let response = row;
  //   this.base64Image = row.Image;
  //   if (this.base64Image.includes("hazmatcomplianceengine")) {
  //     this.sanitizedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  //     // const proxyUrl = `http://localhost:3000/luisdgEngine/fetch-image?url=${encodeURIComponent(this.base64Image)}`;
    
  //     // this.http.get(proxyUrl, { responseType: 'blob' }).subscribe(blob => {
  //     //   this.base64Image = URL.createObjectURL(blob);
  //     //   this.dgproductsData = true;
  //     //   return;
  //     // }, error => {
  //     //   console.error("Error fetching image:", error);
  //     // });
  //   }
    
  //   console.log("base64Image",this.base64Image);
  //   const weight = response.weight;
  //   let dimensionString = response?.Dimension ||response?.dimension; // "5X3X2"
  //   if (dimensionString) {
  //     // Use 'this' to refer to instance properties
  //     [this.phL, this.phW, this.phH] = dimensionString.split('X').map(Number); // Convert to numbers
  //     console.log(this.phL, this.phW, this.phH); // Now you have length, width, and height as numbers
  //   }
    
  //   this.phWe = row.Weight;
  //   this.displayPHDSolutionPackageData = true;

  // }f
  openImageModal(row: any) {
    console.log(row);
    this.base64Image = row.Image;
    
    if (this.base64Image.includes("hazmatcomplianceengine")) {
      this.sanitizedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.base64Image);
      this.dgproductsData = true;
      return;
    }
    
    console.log("base64Image", this.base64Image);
    
    let dimensionString = row?.Dimension || row?.dimension; // Ensure compatibility
    if (dimensionString && typeof dimensionString === 'string' && dimensionString.includes('X')) {
      [this.phL, this.phW, this.phH] = dimensionString.split('X').map(Number);
    } else {
      console.warn("Invalid dimension format:", dimensionString);
    }
  
    this.phWe = row.Weight || 0; // Handle undefined weight safely
    this.displayPHDSolutionPackageData = true;
  }
  
  onChangePartialQuantity(product){
    const balanceQuantity = product.balanceQuantity || 0;
    const partialQuantity = product.partialQuantity || 0;
    // Validate if partial quantity exceeds balance quantity
    if (partialQuantity > balanceQuantity) {
      // Show error toast notification
      this.warningPopup.showWarning('Partial quantity cannot be greater than balance quantity.');
      product.partialQuantity = 0;
    }
  }
}
