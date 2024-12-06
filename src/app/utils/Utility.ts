import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  private rateAll:any;

  constructor() {}
  getRateAll(){
    return this.rateAll;
  }
  clearRateAll(){
    this.rateAll=null;
  }

  async makeFreightShopAPICall(params):Promise<any>{

    const todayDate = new Date().toISOString();
    let location = params.Original_LocationMasterData,
      locationId = location?.xLocationId,
      fedExAcc = '',
      CarrierDetails = [],
      fedExCarrierData:any={},
      shipFromAddr = {
        CITY: 'Harrison',
        STATE: 'AR',
        ZIPCODE: '72601',
      };
    console.log("params.carrierAccounts", params.carrierAccounts);
    const filterRateShopCarrier= params.carrierAccounts.filter(item=> item.RateShop)
    filterRateShopCarrier.forEach((xitem) => {
      if (xitem.CarrierName == 'FedEx Freight') {
        fedExAcc = xitem.Account;
      }
      if (xitem.CarrierName == 'FedEx') {
        fedExCarrierData = { ...xitem };
      }
      if (
        xitem.CarrierName == 'FedEx Freight' &&
        fedExCarrierData.CarrierName == 'FedEx'
      ) {
        CarrierDetails.push(
          this.createCarrierDetailsObject(xitem, fedExCarrierData)
        );
      } else {
        if (this.validateRateShopCarrier(xitem, locationId)) {
          CarrierDetails.push(this.createCarrierDetailsObject(xitem, {}));
        }
      }
    });
    let freightShopPayload = {};

    freightShopPayload = {
      HeaderInfo: {
        FeederSystem: params.shipment.HeaderInfo?.FeederSystem ?? '',
        DocumentNumber: params.shipment.HeaderInfo?.DocumentNumber ?? '',
        DocumentType: params.shipment.HeaderInfo?.DocumentType ?? '',
        ShipDate:  this.updateShipDate(params.shipment),
        CreatedDate: todayDate,
        ShipmentType: params.shipment.HeaderInfo?.ShipmentType ?? '',
        Location: params.shipment.HeaderInfo?.Location ?? '',
        ERP: params.shipment.HeaderInfo?.ERP ?? '',
        TotalWeight: params.shipment.Packages.reduce((sum, pack) => sum + parseFloat(pack.Weight), 0).toFixed(2),
        InsuranceAmount: params.shipment.HeaderInfo.InsuranceAmount ?? '',
        InsuranceCurrency: params.shipment.HeaderInfo.InsuranceCurrency ?? '',
        Currency: params.shipment.HeaderInfo.Currency ?? '',
        Incoterm: params.shipment.HeaderInfo.Incoterm ?? 'DDU',
        Notes: params.shipment.HeaderInfo.Notes ?? '',
        Description: params.shipment.HeaderInfo.Description ?? '',
        IsDutiable: params.shipment.HeaderInfo.IsDutiable ?? false,
        InvoiceNumber: params.shipment.HeaderInfoInvoiceNumber ?? '',
        SONumber: params.shipment.HeaderInfoSONumber ?? '',
        PONumber: params.shipment.HeaderInfoPONumber ?? '',
      },
      Shipper: {
        COMPANY: params.shipment?.ShipFrom?.COMPANY ?? null,
        CONTACT: params.shipment?.ShipFrom?.CONTACT ?? null,
        ADDRESS_LINE1: params.shipment?.ShipFrom?.ADDRESS_LINE1 ?? null,
        ADDRESS_LINE2: params.shipment?.ShipFrom?.ADDRESS_LINE2 ?? null,
        ADDRESS_LINE3: params.shipment?.ShipFrom?.ADDRESS_LINE3 ?? null,
        CITY: params.shipment?.ShipFrom?.CITY ?? null,
        STATE: params.shipment?.ShipFrom?.STATE ?? null,
        ZIPCODE: params.shipment?.ShipFrom?.ZIPCODE ?? null,
        COUNTRY: params.shipment?.ShipFrom?.COUNTRY ?? null,
        PHONE: params.shipment?.ShipFrom?.PHONE ?? null,
        EMAIL: params.shipment?.ShipFrom?.EMAIL ?? null,
        TAXID: params.shipment?.ShipFrom?.TAXID ?? null,
        VAT: params.shipment?.ShipFrom?.VAT ?? null,
        EORI: params.shipment?.ShipFrom?.EORI ?? null,
        LocationType: params.shipment?.ShipFrom?.LocationType ?? null,
      },
      ShipTo: {
        COMPANY: params.shipment?.ShipTo?.COMPANY ?? null,
        CONTACT: params.shipment?.ShipTo?.CONTACT ?? null,
        ADDRESS_LINE1: params.shipment?.ShipTo?.ADDRESS_LINE1 ?? null,
        ADDRESS_LINE2: params.shipment?.ShipTo?.ADDRESS_LINE2 ?? null,
        ADDRESS_LINE3: params.shipment?.ShipTo?.ADDRESS_LINE3 ?? null,
        CITY: params.shipment?.ShipTo?.CITY ?? null,
        STATE: params.shipment?.ShipTo?.STATE ?? null,
        ZIPCODE: params.shipment?.ShipTo?.ZIPCODE ?? null,
        COUNTRY: params.shipment?.ShipTo?.COUNTRY ?? null,
        PHONE: params.shipment?.ShipTo?.PHONE ?? null,
        EMAIL: params.shipment?.ShipTo?.EMAIL ?? null,
        TAXID: params.shipment?.ShipTo?.TAXID ?? null,
        VAT: params.shipment?.ShipFrom?.VAT ?? null,
        EORI: params.shipment?.ShipFrom?.EORI ?? null,
        LocationType: params.shipment?.ShipFrom?.LocationType ?? null,
      },
      SoldTo: {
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
        TAXID: params.shipment?.ShipFrom?.TAXID ?? null,
        VAT: params.shipment?.ShipFrom?.VAT ?? null,
        EORI: params.shipment?.ShipFrom?.EORI ?? null,
        LocationType: params.shipment?.ShipFrom?.LocationType ?? null,
      },
      Packages: params.shipment.Packages?.map((pkg) => ({
        ItemsInfo: pkg.ItemsInfo?.map((item) => ({
          ItemNo: item?.ItemNo ?? '',
          ProductNo: item?.ProductNo ?? '',
          Description: item?.Description ?? '',
          IsDG: item?.IsDG ?? false,
          UnitCost: item?.UnitCost ?? '',
          UnitWeight: pkg?.Weight ?? '',
          Dimension: pkg.Dimension ?? '',
          HTSCode: item?.HTSCode ?? '',
          ECCN: item?.ECCN ?? '',
          UN: item?.UN ?? '',
          Class: item?.Class ?? (params.defaultClassValue || 50),
          NMFC: item?.NMFC ?? '',
          Category: item?.Category ?? '',
          IsSerial: item?.IsSerial ?? null,
          IsBatch: item?.IsBatch ?? null,
          IsStackable: item?.IsStackable ?? null,
          IsActive: item?.IsActive ?? true,
          LocationId: item?.LocationId ?? '',
          id: item?.id ?? 1,
          Sno: item?.Sno ?? 1,
          Quantity: item?.Quantity ?? '',
          Partial: item?.Partial ?? '',
          Balance: item?.Balance ?? ''
        })) ?? [],
        SpecialServices: pkg.SpecialServices ?? {},
        Weightunits: pkg.Weightunits || 'LBS',
        DimensionUnits: pkg.DimensionUnits || 'IN',
        Sno: pkg.Sno ?? 1,
        HU: pkg.HU ?? null,
        Weight: pkg.Weight ?? '',
        Dimension: pkg.Dimension ?? '',
        PackageSpecialServiceTyeps: pkg.PackageSpecialServiceTyeps ?? []
      })) ?? [],
      ShipmentLevelServices: params.shipment.Packages?.ShipmentLevelServices ?? {},
      id: params.shipment.Packages?.id ?? 86,
      items: [],
      ShipmentSpecialServiceTyeps:
        params.shipment.Packages?.ShipmentSpecialServiceTyeps ?? [],
      InternationalDetails: params.shipment.HeaderInfo.IsDutiable ? params.shipment?.InternationalDetails : {
        ItemInfo: [
          {
            ItemNo: '',
            ProductNo: '',
            Description: '',
            IsDG: null,
            UnitCost: '',
            UnitWeight: '',
            Dimension: '',
            HTSCode: '',
            ECCN: '',
            UN: '',
            Class: '',
            NMFC: '',
            Category: '',
            IsSerial: null,
            IsBatch: null,
            IsStackable: null,
            IsActive: true,
            LocationId: params.locationId,
            id: 1,
            Sno: 1,
            Quantity: null,
            Partial: 1,
            Balance: null,
            UOM: null,
          },
        ],
        TermsofShipment: '',
        reasonforExport: '',
        customDecVal: '',
        dutiesAccountnumber: '',
        B13AFilingOption: '',
        Permitnumber: '',
        ITN: '',
        iNTDutiesTaxes: params?.shipment?.internationalAddInfoData?.INTDutiesTaxes ?? '',
        PayorZipCode: params?.shipment?.internationalAddInfoData?.PayorZipCode ?? '',
        ITNXTNSEDEEI: params?.shipment?.internationalAddInfoData?.ITNXTNSEDEEI ?? '',
        ATLASMRN: params?.shipment?.internationalAddInfoData?.ATLASMRN ?? '',
        IncoTermLocation: params?.shipment?.internationalAddInfoData?.IncoTermLocation ?? '',
        CustomDecValCurrency: params?.shipment?.internationalAddInfoData?.CustomDecValCurrency ?? '',
        DutiesAccount: params?.shipment?.internationalAddInfoData?.DutiesAccount ?? '',
        payorCountryCode: params?.shipment?.internationalAddInfoData?.PayorCountryCode ?? '',
        ShipFromTax: params?.shipment?.internationalAddInfoData?.ShipFromTax ?? '',
        bookingConfirmnumber: params?.shipment?.internationalAddInfoData?.BookingConfirm ?? '',
        ShipToTax: params?.shipment?.internationalAddInfoData?.ShipToTax ?? '',
        ReasonforExport: params?.shipment?.internationalAddInfoData?.ReasonForExport ?? '',
        FreightForwarderTax: params?.shipment?.internationalAddInfoData?.FreightForwarderTax ?? '',
        Permit: params?.shipment?.internationalAddInfoData?.Permit ?? '',
        CustomDecVal: params?.shipment?.internationalAddInfoData?.CustomDecVal ?? '',
        compliStatement: params?.shipment?.internationalAddInfoData?.CompliStatement ?? '',
        documentsContentType: params?.shipment?.internationalAddInfoData?.DocumentsContentType ?? '',
        InvoiceNumber: params.shipment.HeaderInfo?.DocumentNumber ?? '',
      },
    };
    console.log(freightShopPayload);
    for (let i = 0; i < CarrierDetails.length; i++) {
      if (CarrierDetails[i].Carrier == 'FedEx Freight') {
        CarrierDetails[i].BillingAccount = fedExAcc;
      }
    }
    let ShipFrom = {
      COMPANY: params.shipment?.ShipFrom?.COMPANY ?? null,
      CONTACT: params.shipment?.ShipFrom?.CONTACT ?? null,
      ADDRESS_LINE1: params.shipment?.ShipFrom?.ADDRESS_LINE1 ?? null,
      ADDRESS_LINE2: params.shipment?.ShipFrom?.ADDRESS_LINE2 ?? null,
      ADDRESS_LINE3: params.shipment?.ShipFrom?.ADDRESS_LINE3 ?? null,
      CITY: params.shipment?.ShipFrom?.CITY ?? null,
      STATE: params.shipment?.ShipFrom?.STATE ?? null,
      ZIPCODE: params.shipment?.ShipFrom?.ZIPCODE ?? null,
      COUNTRY: params.shipment?.ShipFrom?.COUNTRY ?? null,
      PHONE: params.shipment?.ShipFrom?.PHONE ?? null,
      EMAIL: params.shipment?.ShipFrom?.EMAIL ?? null,
    };
    ShipFrom = { ...ShipFrom, ...shipFromAddr };

      freightShopPayload = {
        ...freightShopPayload,
        CarrierDetails: CarrierDetails,
        ShipFrom,
      };

      const sendRateRequestPromise = (payload) => {
        return new Promise((resolve, reject) => {
          params.shipNowService.sendFreightShopRequest(payload).subscribe({
            next: (response) => {
              if (response.status === 'Error') {
                reject('Error occurred in response.');
              } else {
                resolve(response);
              }
            },
            error: (err) => {
              reject(`Error in API call: ${err}`);
            }
          });
        });
      };

      if (params.shipment) {
        await sendRateRequestPromise(freightShopPayload)
          .then((response:any) => {
            const FreightShopResult=response?.RateServices || [];
            if (FreightShopResult?.length) {
              FreightShopResult.forEach(item=>{
                const filteredService=params.carrierServices?.find(service=> service.CarrierName === item.Carrier 
                  && service?.ServiceCode === item?.serviceCode);
                if(filteredService){
                  item.serviceName= filteredService?.ServiceName;
                }
                item.transitDay=this.getTransitDays(item.expectedDeliveryDate);
              });
            }
            if(FreightShopResult){
              this.rateAll = {FreightShopResult,isFreightShopLastCarrierCall:true};
            }
          })
          .catch((err) => {
            this.rateAll={FreightShopResult:[],isFreightShopLastCarrierCall:false}
              params.selectedFreightProduct = null;
              console.log('No valid freight data available to select.');
          });
      }
  }

   createCarrierDetailsObject (xitem, data) {
    return {
      Carrier: xitem.CarrierName,
      ServiceName: '',
      PaymentType: 'Sender',
      ShippingAccount: xitem.Account,
      BillingAccount: xitem.BillingAccount || data?.Account || '',
      BillingCountry: xitem.BillingCountry,
      BillingZipCode: '',
      Reference1: '',
      Reference2: '',
      Reference3: '',
      Reference4: '',
      Note: '',
      UserId: xitem.UserId || data.UserId,
      Password: xitem.Password || data.Password,
      AccessKey: xitem.AccessKey || data.AccessKey,
      LocationId: xitem.LocationId,
      Account: xitem.Account
    };
  };
   validateRateShopCarrier (xitem, locationId) {
    if (
      ((xitem.CarrierName == 'FedEx' || xitem.CarrierName == 'UPS' || xitem.CarrierName == 'DHL' || xitem.CarrierName == 'USPS') || (xitem.Carrier == 'FedEx' || xitem.Carrier == 'UPS' || xitem.Carrier == 'DHL' || xitem.Carrier == 'USPS')) &&
      xitem.Password &&
      xitem.UserId &&
      xitem.Account &&
      xitem.LocationId == locationId
    ) {
      return true;
    }
    if (
      (xitem.CarrierName == 'ABF' || xitem.Carrier == 'ABF') &&
      xitem.Password &&
      xitem.UserId &&
      xitem.LocationId == locationId
    ) {
      return true;
    }
    if (
      (xitem.CarrierName == 'RL' || xitem.Carrier == 'RL') &&
      xitem.AccessKey &&
      xitem.LocationId == locationId
    ) {
      return true;
    }
    if (xitem.CarrierName == 'FedEx Freight' || xitem.Carrier == 'FedEx Freight') {
      return true;
    }
    return false;
  };
   updateShipDate(payload){
    let shipDate = new Date(payload.HeaderInfo.ShipDate);
    let currentTime = new Date();

    // Set the time of the specific date to the current time
    shipDate.setHours(currentTime.getHours());
    shipDate.setMinutes(currentTime.getMinutes());
    shipDate.setSeconds(currentTime.getSeconds());
    shipDate.setMilliseconds(currentTime.getMilliseconds());
    return shipDate;
  }
   getTransitDays(expectedDeliveryDate){
    const today = new Date();
    const expectedDate = new Date(expectedDeliveryDate);
    const timeDiff = expectedDate.getTime() - today.getTime(); // difference in milliseconds
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); // convert to days
    return dayDiff > 0 ? dayDiff : 5; // return 0 if negative (past date)
  }
}