import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, NgZone, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import fedExFields, { FedExPopupFieldActionItems,fedExRequirePopupfields } from "./additional-info-details-data/fedExFields";
import upsFields, { UPSPopupFieldActionItems,upsRequirePopupfields } from "./additional-info-details-data/upsFields";
import uspsFields from "./additional-info-details-data/uspsFields";
import ltlGeneric from "./additional-info-details-data/ltlGeneric";
import dhlFields from "./additional-info-details-data/dhlFields";
import { ERPSHIPService } from '../../../../app/erpship.service';
import { GetAllDataService } from 'src/app/services/ship-now/get-all-data.service';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';
import { ShippingChargesService } from 'src/app/services/shipping-charges.service';
import { Subscription } from 'rxjs';
import blueDartFields from "./additional-info-details-data/blueDartFields";
import { SharedService } from 'src/app/services/ship-now/shared.service';
import otherFields from "./additional-info-details-data/otherFields";

@Component({
  selector: 'app-routing-billing-detail',
  templateUrl: './routing-billing-detail.component.html',
  styleUrl: './routing-billing-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RoutingBillingDetailComponent implements OnChanges, OnInit {
  @Input() shipment!: any;
  @Input() refreshFlag: boolean = false;
  @Input() returnLabel: any = {}
  @Input() shipRates: any = {}
  todayDate: Date = new Date();
  @Input() shipFromData: any = {};
  @Output() additionalOptPopupData = new EventEmitter<any>();
  @Output() additionalOptionsData = new EventEmitter<any>();
  @Input() shpReqSpecialServiceType: any = []
  @Output() showWarning = new EventEmitter<any>();
  Original_LocationMasterData: any;
  carrierData: any[] = [];
  allCarrierServicesData: any[] = [];
  carrierServiceData: any[] = [];
  detailsData: any = {};
  selectedCarrierData: any[] = [];


  selectedShipMethod: string = "";
  selectedServiceType: string = "";
  carrierId: string = "";
  selectedPaymentType: string = "";
  selectedCostCenter: string = "";
  poNo: string = "";
  invoiceNo: string = "";
  popupVisible: boolean = false;
  popupFields: any = [];
  popupHeader: string = "";
  popupCls: string = "";
  popupSubcontainer: any = {};
  additionalOptionsFormData: any = {
    returnLabel: this?.returnLabel.visible ?? false
  };
  additionalOptionPopupData: any = {};
  isConsLoaded: boolean = false;
  costCenter: any = [];
  thirdPartyFlag: boolean;
  selectedCarrier: any;
  returnLabelpopUpData: any = {};
  popupValidation: any = {};
  openedPopUp:string="";
  popupFieldActionItems :any= {
    'UPS':UPSPopupFieldActionItems,
    'FedEx':FedExPopupFieldActionItems
  }
  showSidebarOverlay: boolean;
  countryOptions: any;
  carrierAccounts: any=[];
  carrierConfigurationData: any;
  xLocationId: any;
  carrierServiceInputFieldFlag: boolean;
  disableFieldsFlag: boolean;
  constructor(private xfservice: ERPSHIPService, private dataService: GetAllDataService, private shipNowService: ShipNowService,private cdr: ChangeDetectorRef,
    private defaultLocationService: DefaultLocationService,private freightService : ShippingChargesService,private zone: NgZone,private cd: ChangeDetectorRef,
    private sharedService: SharedService

  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    console.log("this.shipment",this.shipment);
    if ((changes['shipment'] && this.shipment && this.isConsLoaded) || changes['shipFromData']) {
        if (changes['shipment'] && this.shipment?.CarrierDetails?.Carrier!=undefined) {
            // Clone to update the reference
            try{
              this.shipment = structuredClone(this.shipment);
            }catch (error) {
              this.shipment = JSON.parse(JSON.stringify(this.shipment));
            }
            this.additionalOptionsFormData={...this.shipment?.ShipmentLevelSpecialServices};
            if(this.shipment?.HeaderInfo?.Status == 'Shipped' || this.shipment?.HeaderInfo?.Status == 'Cancelled' ){
              this.disableFieldsFlag = true;
            }
            else{
              this.disableFieldsFlag = false;
            }
            // Process selected carrier details
            const carrierName = this.shipment['CarrierDetails']?.['Carrier'];
            const selectedCarrier = this.carrierData.find(item =>
                item.CarrierName === (typeof carrierName === 'object' ? carrierName.CarrierName : carrierName)
            );

            const paymentTypeValue = this.shipment['CarrierDetails']?.['PaymentType'];
            const selectedPayment = this.paymentTypes.find(item =>
                item.value === (typeof paymentTypeValue === 'object' ? paymentTypeValue.value : paymentTypeValue)
            );

            this.shipment.CarrierDetails.Carrier = selectedCarrier;
            this.shipment.CarrierDetails.PaymentType = selectedPayment || this.paymentTypes[0];

            // Call additional functions
            const serviceName = this.shipment?.CarrierDetails?.ServiceName;
            this.onCarrierChange(selectedCarrier);
            this.shipment.CarrierDetails.ServiceName = serviceName;
            // Update other fields
            if (selectedCarrier?.CarrierType.toLowerCase() != 'other'){
              this.shipment.CarrierDetails.ServiceName = this.carrierServiceData
                .find(item => item.ServiceCode === this.shipment.CarrierDetails.ServiceName)?.ServiceCode;
            }
            
            // Handle additional fields for UPS carrier
            if (selectedCarrier?.CarrierName === 'UPS' && this.thirdPartyFlag) {
                this.shipment.CarrierDetails.BillingAccount ??= '563260';
                this.shipment.CarrierDetails.BillingZipCode ??= '55441';
                this.shipment.CarrierDetails.BillingCountry ??= 'US';
            } else {
                this.shipment.CarrierDetails.BillingAccount = '';
                this.shipment.CarrierDetails.BillingZipCode = '';
                this.shipment.CarrierDetails.BillingCountry = '';
            }

            // Set data for additional options
            this.dataService.setRoutingAndBillingData(this.shipment);
            this.sharedService.updatecarrierAdditionalOptionsFormData({"carrierData":  this.shipment?.CarrierDetails, "additionalFormData":this.additionalOptionsFormData});
            this.cdr.detectChanges(); // Ensure view updates
        }

        if (changes['shipFromData'] && changes['shipFromData'].previousValue != null) {
            this.additionalOptionPopupData = {
              ...this.additionalOptionPopupData,
                returnLabel: structuredClone(this.shipFromData)
            };
            this.additionalOptPopupData.emit(this.additionalOptionPopupData);
            this.returnLabelpopUpData = structuredClone(this.shipFromData);
            this.cdr.detectChanges(); // Trigger view update
        }
    }

    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
        // Reset CarrierDetails fields on refresh
        this.carrierServiceInputFieldFlag = false;
        this.shipment.CarrierDetails = {
            Note: '',
            Reference2: '',
            Reference1: '',
            PaymentType: this.paymentTypes[0],
            ShippingAccount: '',
            ServiceName: '',
            Carrier: '',
            BillingAccount: '',
            BillingZipCode: '',
            BillingCountry: ''
        };

        // Reset other component-specific data
        this.selectedCarrierData = [];
        this.carrierServiceData = [];
        this.thirdPartyFlag = false;
        this.disableFieldsFlag = false;
        const carrierName = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.ShipMethod;
        const selectedCarrier = this.carrierData?.find(item =>
                item?.CarrierName === carrierName);
        this.shipment.CarrierDetails.Carrier=selectedCarrier;
        this.shipment.CarrierDetails.CostCenter = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.CostCenter ||'';
        this.additionalOptionsFormData= {
          returnLabel: this?.returnLabel.visible ?? false
        };
        const serviceName = this.shipment?.CarrierDetails?.ServiceName;
        this.onCarrierChange(this.shipment.CarrierDetails.Carrier);
        this.shipment.CarrierDetails.ServiceName = serviceName;
        // this.cdr.detectChanges(); // Update view
    }

    // Handle additional options for special service types
    if (this.shpReqSpecialServiceType.includes('RETURN')) {
        this.additionalOptionsFormData.returnLabel = true;
        this.onAdditionalInfoCheckbox({ name: 'returnLabel' }, '', true);
        this.cdr.detectChanges(); // Ensure view updates
    }
    if (changes['shipRates'] && this.shipRates) {
      const carrier=this.carrierData.find(item=>item.CarrierName==this.shipRates.Carrier)
      this.onCarrierChange(carrier);
      this.shipment.CarrierDetails.Carrier = carrier; // Ensure data.Carrier exists
      this.shipment.CarrierDetails.ServiceName = this.shipRates.serviceCode; // Ensure data.serviceCode exists
      this.cdr.detectChanges();
  }
}
onCarrierChange(event) {
  console.log(event);
  this.zone.run(() => {
    if (event != undefined) {
      this.shipment.CarrierDetails.ServiceName = null;
      const CarrierName = event?.value?.CarrierName || event?.CarrierName;
      const CarrierType = this.carrierData.find(item=>item.CarrierName)?.CarrierType;
      this.shipment.CarrierDetails.CarrierType= CarrierType;
      this.selectedCarrier = CarrierName;
      this.selectedCarrierData = this.detailsData[CarrierName] || [];
      this.additionalOptionPopupData = { ...this.popupFieldActionItems[CarrierName], ...this.additionalOptionPopupData };
     // this.filterAdditionalOptionPopupData();
      this.additionalOptionsFormData = this.selectedCarrier == 'Blue Dart' ? {...this.additionalOptionsFormData,origin:'HYD'}:this.additionalOptionsFormData;
      if (Object.keys(this.returnLabel).length && this.returnLabel && this.returnLabel?.name == "returnLabel") {
        this.additionalOptionsFormData.returnLabel = this.returnLabel?.visible;
        // this.onAdditionalInfoCheckbox({ name: "returnLabel" });
      }
      this.carrierServiceData=[];
      this.carrierServiceData = this.allCarrierServicesData.filter((rec) => rec.CarrierName == CarrierName);
      this.sortByField(this.carrierServiceData, 'ServiceName');
      const carrierDetails = this.carrierAccounts.find(item =>
        item.CarrierName == CarrierName && item.LocationId == this.xLocationId
      );
      if (carrierDetails) {
        this.shipment.CarrierDetails.CarrierType = carrierDetails?.CarrierType || '';
        this.shipment.CarrierDetails.ShippingAccount = carrierDetails?.Account || '';
        this.shipment.CarrierDetails.UserId = carrierDetails?.UserId || '';
        this.shipment.CarrierDetails.Password = carrierDetails?.Password || '';
        this.shipment.CarrierDetails.AccessKey =carrierDetails?.AccessKey || '';
        this.shipment.CarrierDetails.ConnectionType = carrierDetails?.ConnectionType || '';
        this.shipment.CarrierDetails.CostCenterName = carrierDetails?.CostCenterName || '';
        this.shipment.CarrierDetails.ShipURL = carrierDetails?.ShipURL || '';
        this.shipment.CarrierDetails.TrackURL = carrierDetails?.TrackURL || '';
        this.shipment.CarrierDetails.RateURL = carrierDetails?.RateURL || '';
        this.shipment.CarrierDetails.ShipToCountry = carrierDetails?.ShipToCountry || '';
        this.shipment.CarrierDetails.VoidURL = carrierDetails?.VoidURL || '';
        this.shipment.CarrierDetails.ShipfromCountry = carrierDetails?.ShipfromCountry || '';
        this.shipment.CarrierDetails.ERPCarrierID = carrierDetails?.ERPCarrierID || '';
        this.shipment.CarrierDetails.LocationId = carrierDetails?.LocationId || '';
        this.shipment.CarrierDetails.MeterId = carrierDetails?.MeterId || '';
      }
      this.thirdPartyFlag = this.shipment.CarrierDetails.PaymentType?.value === "THIRDPARTY" || this.shipment.CarrierDetails.PaymentType?.value === "Receipient";

      if (this.thirdPartyFlag) {
        if (this.shipment.CarrierDetails.Carrier?.CarrierName === 'UPS') {
          if (!this.shipment.CarrierDetails.BillingAccount) {
            this.shipment.CarrierDetails.BillingAccount = '563260';
          }
          this.shipment.CarrierDetails.BillingZipCode = '55441';
          this.shipment.CarrierDetails.BillingCountry = 'US';
        } else {
          this.shipment.CarrierDetails.BillingAccount = '';
          this.shipment.CarrierDetails.BillingZipCode = '';
          this.shipment.CarrierDetails.BillingCountry = '';
        }
      } else {
        this.shipment.CarrierDetails.BillingAccount = '';
        this.shipment.CarrierDetails.BillingZipCode = '';
        this.shipment.CarrierDetails.BillingCountry = '';
      }
      this.sharedService.updateCarrierDetails(carrierDetails);
      if (this.shipment.CarrierDetails.CarrierType?.toLowerCase() == 'other'){
        this.selectedCarrierData = this.detailsData['Other']
        this.shipment.CarrierDetails.ServiceName = '';
        this.additionalOptionsFormData.ApproveFreight = this.carrierConfigurationData.find(item=>item.CarrierName == CarrierName)?.ApproveFreight;
        if(!this.additionalOptionsFormData?.FreightApprovalStatus){
          this.additionalOptionsFormData.FreightApprovalStatus = 'NA';
        }
        if(!this.shipment?.CarrierDetails?.Freight){
          this.shipment.CarrierDetails.Freight = '';
        }
        this.carrierServiceInputFieldFlag = true;
      }else{
        this.carrierServiceInputFieldFlag = false;
      }
      this.sharedService.updatecarrierAdditionalOptionsFormData({"carrierData":  this.shipment?.CarrierDetails, "additionalFormData":this.additionalOptionsFormData});
      // Manually trigger change detection to update the UI
      this.cd.detectChanges();
    }
  });
}

onFreightChange(){
  this.sharedService.updatecarrierAdditionalOptionsFormData({"carrierData":  this.shipment?.CarrierDetails, "additionalFormData":this.additionalOptionsFormData});
  const matchedCarrier = this.Original_LocationMasterData.carrierconfiguration.find(item=>item.CarrierName == this.shipment?.CarrierDetails?.Carrier?.CarrierName);
  if(this.shipment?.CarrierDetails?.Freight > matchedCarrier.FreightThresoldValue){
    this.additionalOptionsFormData.FreightApprovalStatus = 'Pending';
  }else{
    this.additionalOptionsFormData.FreightApprovalStatus = 'NA';
  }
}

  onIconClick(event: any, fieldData: any) {
    this.showSidebarOverlay = true;
    this.popupHeader = fieldData.popupTitle
    this.popupVisible = true;
    this.popupFields = fieldData.popupFields;
    this.popupCls = fieldData.popupCls;
    this.popupSubcontainer = fieldData.formContainerRequirements || {
      cls: "",
      containerNames: []
    };
    this.returnLabelpopUpData = this.getDefaultPopupFieldsData(this.additionalOptionPopupData,true);
    this.openedPopUp = fieldData.name;
  };
  getDefaultPopupFieldsData(mainFields = {},isIconClick = false){
    let defaultObj = {};
    if(mainFields && Object.keys(mainFields).length){
      for(let mainField in mainFields ){
        defaultObj[mainField]={};
        if(Object.keys(mainField).length){
          for(let field in mainFields[mainField]){
            defaultObj[mainField][field] = isIconClick ? mainFields[mainField][field] : '';
          }
        }
      }
    }
    return defaultObj;
  }
  onPopUpHide(event: any) {
    this.showSidebarOverlay = false;
    this.popupHeader = "";
    this.popupVisible = false;
    this.popupFields = [];
    this.popupCls = "";
    this.openedPopUp = "";
    // this.returnLabelpopUpData = this.getDefaultPopupFieldsData(this.popupFieldActionItems[this.selectedCarrier]);
  }
  onAddDetailsDropdownChange(event, data: any) {
  };
  onAdditioanlOptInputChange(evt, data: any) {
  }
  shipMethods = [
    { label: 'Ship Method 1', value: 'Ship Method 1' },
    { label: 'Ship Method 2', value: 'Ship Method 2' }
  ];

  serviceTypes = [
    { label: 'Service 1', value: 'Service 1' },
    { label: 'Service 2', value: 'Service 2' }
  ];

  paymentTypes = [
    { label: 'Sender', value: 'Sender' },
    { label: 'Receipient', value: 'Receipient' },
    { label: 'Third Party', value: 'THIRDPARTY' },
    { label: 'Collect', value: 'Collect' }
  ];

  costCenters = [
    { label: 'Cost Centre 1', value: 'Cost Centre 1' },
    { label: 'Cost Centre 2', value: 'Cost Centre 2' }
  ];
  private carrierSubscription: Subscription;

  ngOnInit() {
    this.loadMasterData();
    this.carrierSubscription = this.freightService.getShippingCarrierData().subscribe(
      (data) => {
        if (data) {
          this.zone.run(() => {
            console.log('Received shipping carrier data:', data);
    
            this.shipment = data;
            this.shipment.CarrierDetails.Carrier = data.CarrierDetails.Carrier;
            this.onCarrierChange({ CarrierName: data.CarrierDetails.Carrier });
    
            const selectedCarrier = this.carrierData.find(item => item.CarrierName === data.CarrierDetails.Carrier);
            this.shipment.CarrierDetails.Carrier = selectedCarrier;
    
            const newServiceName = this.carrierServiceData.find(item => item.ServiceCode === data.CarrierDetails.ServiceCode)?.ServiceName;
    
            if (!this.shipment.CarrierDetails.ServiceName && newServiceName) {
              this.shipment.CarrierDetails.ServiceName = newServiceName;
            } else {
              console.warn('ServiceName not found, retaining existing value or setting to default:', this.shipment.CarrierDetails.ServiceName);
            }
    
            this.shipment.CarrierDetails.ShippingAccount = data.AccountNumber;
    
            console.log('Shipment after subscription:', this.shipment);
          });
        } else {
          console.warn('Received data is undefined or null.');
        }
      }
    );    
    this.shipment = {
      CarrierDetails: {
        Carrier: "",
        ServiceName: "",
        PaymentType: 'Sender',
        ShippingAccount: "",
        BillingAccount: "",
        BillingCountry: "",
        BillingZipCode: "",
        Reference1: "",
        Reference2: "",
        Reference3: "",
        Reference4: "",
        Note: "",
        UserId: "",
        Password: "",
        AccessKey: "",
        CostCenter: ""
      }
    }
    this.shipNowService.freightShopRowData.subscribe(data => {
      if (data) {
        this.onCarrierChange({ CarrierName: data.Carrier });
        const selectedCarrier = this.carrierData.find(item => item.CarrierName === data.Carrier);
        this.shipment.CarrierDetails.Carrier = selectedCarrier;
        this.shipment.CarrierDetails.ServiceName = this.carrierServiceData.find(item => item.ServiceCode === data.serviceCode);
        this.shipment.CarrierDetails.ShippingAccount = data.AccountNumber;
      }
    });
    this.thirdPartyFlag = false;
    this.shipment.CarrierDetails.PaymentType = this.paymentTypes[0];
  }
  getFormValues() {
    return this.shipment;
  }
  ngOnDestroy() {
    if (this.carrierSubscription) {
        this.carrierSubscription.unsubscribe();
    }
}

  sortByField<T>(array: T[], fieldName: keyof T, ascending: boolean = true): T[] {
    return array?.sort((a, b) => {
      const valueA = a[fieldName];
      const valueB = b[fieldName];

      if (valueA === undefined || valueB === undefined) {
        return 0;
      }

      if (typeof valueA === 'string' && typeof valueB === 'string') {
        return ascending ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
      }

      if (valueA < valueB) return ascending ? -1 : 1;
      if (valueA > valueB) return ascending ? 1 : -1;
      return 0;
    });
  }

  paymentTypeOnChange(value) {
    if (value.value === "THIRDPARTY" || value.value === "Receipient") {
      this.thirdPartyFlag = true
      if (this.shipment.CarrierDetails.Carrier?.CarrierName === 'UPS') {
        this.shipment.CarrierDetails.BillingAccount = '563260';
        this.shipment.CarrierDetails.BillingZipCode = '55441';
        this.shipment.CarrierDetails.BillingCountry = 'US';
      }else{
        this.clearBillingDetails();
      }
    } else {
      this.thirdPartyFlag = false;
      this.clearBillingDetails();
    }
  }

  clearBillingDetails() {
    this.shipment.CarrierDetails.BillingAccount = '';
    this.shipment.CarrierDetails.BillingZipCode = '';
    this.shipment.CarrierDetails.BillingCountry = '';
  }

  onAdditionalServicePopSave() {
    if (this.validatePopUpFields()) {
      this.additionalOptionPopupData = this.getDefaultPopupFieldsData(this.returnLabelpopUpData,true);
      this.additionalOptPopupData.emit(this.additionalOptionPopupData);
      this.popupVisible = false;
      this.showSidebarOverlay = false;
    }
  }
  onAdditioanlOptPopupInput(evt, fieldData) {
  }
  onAdditionalInfoCheckbox(field,val?,flag?) {
    this.additionalOptionsData.emit(this.additionalOptionsFormData);
    if(field?.name == 'returnLabel' && flag && Object.keys(this.returnLabelpopUpData).length == 0 ){
      this.returnLabelpopUpData = {...this.returnLabelpopUpData,returnLabel:this.shipFromData};
    }
  }
  validatePopUpFields() {
    let checkBoxActions = this.popupValidation?.[this.selectedCarrier]?.[this.openedPopUp],
      validFlag = true,
      warning = "";
    for (let field in checkBoxActions) {
      if(!this.returnLabelpopUpData[this.openedPopUp]?.[field]){
        validFlag = false;
        warning = checkBoxActions[field] + " is Required";
        break;
      }
    }
    !validFlag && warning && this.showWarning.emit(warning);
    return validFlag;
  }

  validateInput(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.charCode);
    if (!/^[0-9.]*$/.test(inputChar)) {
      event.preventDefault();
    }
  }
  filterAdditionalOptionPopupData(){
    let actionItems = this.popupFieldActionItems[this.selectedCarrier],
        requiredData = {};
    if(actionItems){
      Object.keys(actionItems).forEach(rec=>{
        requiredData[rec] = this.additionalOptionPopupData[rec];
      });
      this.additionalOptionPopupData = requiredData;
    }
    
  }

  loadMasterData(){
    this.todayDate = new Date();
    this.detailsData = {
      'UPS': upsFields,
      'FedEx': fedExFields,
      'USPS': uspsFields,
      'YRC': ltlGeneric,
      'DHL':dhlFields,
      'Blue Dart':blueDartFields,
      'Other': otherFields
    };
    this.popupValidation = {
      FedEx: fedExRequirePopupfields,
      UPS: upsRequirePopupfields
    }
    this.defaultLocationService.defaultLocation$.subscribe((data) => {
      if (Object.keys(data).length > 0) {
        this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
        this.xLocationId = this.Original_LocationMasterData?.xLocationId;
        this.countryOptions = this.Original_LocationMasterData.countrylist.map((item: any) => ({
          label: item.name,
          value: item.code,
          currency: item.currency,
        }));
        this.carrierConfigurationData = this.Original_LocationMasterData?.carrierconfiguration?.filter((x: any) => x.LocationId == data['xLocationId']);
        this.carrierData=this.carrierConfigurationData.map((item: any) => ({
          CarrierName: item.CarrierName,
          CarrierType: item.CarrierType,
        }));
        this.carrierData = this.sortByField(this.carrierData, 'CarrierName')
        this.costCenter = this.Original_LocationMasterData?.costcenter;
        this.allCarrierServicesData=[];
        this.carrierConfigurationData.forEach(item=>
          {
            this.carrierAccounts.push({
                  "LocationId": item?.LocationId,
                  "CarrierName": item?.CarrierName,
                  "Account": item?.Account || '',
                  "UserId": item?.UserId || '',
                  "Password": item?.Password || '',
                  "AccessKey": item?.AccessKey || '',
                  "MeterId": item?.MeterId || '',
                  "IsActive": true,
                  "id":'',
                  "CarrierType": item?.CarrierType || '',

              })
              item.carrierServices.forEach(service=>{
                service.CarrierName=item?.CarrierName
              });
              this.allCarrierServicesData=[...this.allCarrierServicesData,...item.carrierServices.filter(service=>service.IsActive)];
          }
          )
        // this.selectedCarrierData = fedExFields;
        // this.shipment.CarrierDetails.Carrier = this.carrierData.find((rec)=>rec.CarrierName == "FedEx");
        if(this.shipment?.CarrierDetails){
          if(!this.shipment?.CarrierDetails?.Carrier){
          this.shipment.CarrierDetails.Carrier= this.Original_LocationMasterData?.defaultconfiguration?.[0]?.ShipMethod;
          }
          this.shipment.CarrierDetails.CostCenter = this.Original_LocationMasterData?.defaultconfiguration?.[0]?.CostCenter ||'';

        }
        this.isConsLoaded = true
        // Method to manually trigger ngOnChanges
        const changes: SimpleChanges = {
          shipment: {
            previousValue: undefined,
            currentValue: this.shipment,
            firstChange: false,
            isFirstChange: () => false
          }
        }
        this.ngOnChanges(changes);
      }

    });
  }

  onServiceNameChange(event: any) {
    const regex = /^[a-zA-Z0-9 ]*$/;
    if (!regex.test(event.target.value)) {
      event.target.value = event.target.value.replace(/[^a-zA-Z0-9 ]/g, '');
      this.shipment.CarrierDetails.ServiceName = event.target.value;
    } else {
      this.shipment.CarrierDetails.ServiceName = event.target.value;
    }
  }
}
