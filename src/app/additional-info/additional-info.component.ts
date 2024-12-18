import { Component,Input, SimpleChanges } from '@angular/core';
import { DefaultLocationService } from '../services/defaultLocation.service';
import { SharedService } from '../services/ship-now/shared.service';

@Component({
  selector: 'app-additional-info',
  templateUrl: './additional-info.component.html',
  styleUrls: ['./additional-info.component.scss'],
})
export class AdditionalInfoComponent {
  @Input() shipment!: any;
  @Input() refreshFlag: boolean = false;
  referenceOptions: any[] = [];
  selectedReference: string = '';
  transportationModeOptions: any[] = [];
  selectedTransportationMode: string = '';
  moveCodeOptions: any[] = [];
  selectedMoveCode: string = '';
  shipmentMethodOptions: any[] = [];
  selectedShipmentMethod: string = '';
  referOptions: any[] = [];
  selectedRefer: string = '';
  TermsOfShipment = [{ value: '', label: 'Select' },
    { value: 'CFR', label: 'Cost and Freight' },
    { value: 'CIF', label: 'Cost Insurance and Freight' },
    { value: 'CIP', label: 'Carraige Insurance Paid' },
    { value: 'DDP', label: 'Delivered Duty Paid' },
    { value: 'DDU', label: 'Delivered Duty Unpaid' },
    { value: 'EXW', label: 'Ex Works' },
    { value: 'CPT', label: 'Carriage Paid To' },
    { value: 'DAP', label: 'Delivered at Place' },
    { value: 'DPU', label: 'Delivered at Place Unloaded' },
    { value: 'FAS', label: 'Free Alongside Ship' },
    { value: 'FOB', label: 'Free On Board' },
    { value: 'FCA', label: 'Free Carrier' }
  ];
  additionalInfo:any;
  defaultLocationDetails: any;
  invoiceNumberFromServiceFlag: boolean = false;
  disableFieldsFlag: boolean;

  constructor(
    private defaultLocationService: DefaultLocationService,
    private sharedService: SharedService){}

  ngOnInit(){
      this.resetForm();
      this.loadLocationMasterData();
      this.sharedService.invoiceNumber$.subscribe(number => {
        if (number){
          this.additionalInfo.InvoiceNo = number;
          this.invoiceNumberFromServiceFlag = true;
        }

      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log(this.shipment);
    if(this.additionalInfo && this.additionalInfo.InvoiceNo != undefined && !this.invoiceNumberFromServiceFlag)
    {
      this.additionalInfo.InvoiceNo = this.shipment?.HeaderInfo.InvoiceNo || "";
      console.log(this.additionalInfo.InvoiceNo);
    }
    else{
      this.invoiceNumberFromServiceFlag = false;
    }
    if (changes['shipment'] && this.shipment) {
      if(this.shipment.HeaderInfo.Status == 'Shipped' || this.shipment.HeaderInfo.Status == 'Cancelled' ){
        this.disableFieldsFlag = true;
      }
      else{
        this.disableFieldsFlag = false;
      }
      this.additionalInfo.InsuranceAmount= this.shipment?.HeaderInfo?.InsuranceAmount ?? '';
      this.additionalInfo.InsuranceCurrency= this.shipment?.HeaderInfo?.InsuranceCurrency ?? '';
      this.additionalInfo.Currency= this.shipment?.HeaderInfo?.Currency ?? this.defaultLocationDetails?.Currency;;
      this.additionalInfo.IncoTerm= this.shipment?.HeaderInfo?.IncoTerm ?? "DDU";
      this.additionalInfo.Notes= this.shipment?.HeaderInfo?.Notes ?? '';
      this.additionalInfo.Description= this.shipment?.HeaderInfo?.Description ?? '';
    }
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
      this.resetForm();
      this.invoiceNumberFromServiceFlag = false;
      this.disableFieldsFlag = false;
    }
  }

  resetForm(){
  this.additionalInfo={
    "PONo":"",
    "InvoiceNo":"",
    "SONo":"",
    "References":"",
    "Prefix":"",
    "TransportationMode":"",
    "MoveCode":"",
    "ShipmentMethod":"",
    "Refer":"",
    "InsuranceAmount":"",
    "InsuranceCurrency": "",
    "Currency": "",
    "Description":"",
    "IncoTerm":"DDU",
    "IncoTermLocation":"",
    "Notes":"",
  }
  }

  getFormValues() {
    return this.additionalInfo
  }

  loadLocationMasterData(){
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
        this.defaultLocationDetails = this.sharedService.getPlantedLocationDetail();
        this.additionalInfo.Currency = this.defaultLocationDetails?.Currency;
      }
    
    });
  }
}
