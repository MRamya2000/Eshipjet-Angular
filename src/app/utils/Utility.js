const createCarrierDetailsObject = (xitem, data)=> {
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
  const validateRateShopCarrier = (xitem, locationId)=> {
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
  const updateShipDate=(payload)=>{
    let shipDate = new Date(payload.HeaderInfo.ShipDate);
    let currentTime = new Date();

    // Set the time of the specific date to the current time
    shipDate.setHours(currentTime.getHours());
    shipDate.setMinutes(currentTime.getMinutes());
    shipDate.setSeconds(currentTime.getSeconds());
    shipDate.setMilliseconds(currentTime.getMilliseconds());
    return shipDate;
  }
  const getTransitDays = (expectedDeliveryDate) => {
    const today = new Date();
    const expectedDate = new Date(expectedDeliveryDate);
    const timeDiff = expectedDate.getTime() - today.getTime(); // difference in milliseconds
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); // convert to days
    return dayDiff > 0 ? dayDiff : 5; // return 0 if negative (past date)
  }
export async function makeFreightShopAPICall(params,freightShopResult,isFreightShopLastCarrierCal){

    const todayDate = new Date().toISOString();
    let location = params.Original_LocationMasterData,
      locationId = location?.xLocationId,
      fedExAcc = '',
      CarrierDetails = [],
      fedExCarrierData={},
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
          createCarrierDetailsObject(xitem, fedExCarrierData)
        );
      } else {
        if (validateRateShopCarrier(xitem, locationId)) {
          CarrierDetails.push(createCarrierDetailsObject(xitem, {}));
        }
      }
    });
    let freightShopPayload = {};

    freightShopPayload = {
      HeaderInfo: {
        FeederSystem: params.shipment.HeaderInfo?.FeederSystem ?? '',
        DocumentNumber: params.shipment.HeaderInfo?.DocumentNumber ?? '',
        DocumentType: params.shipment.HeaderInfo?.DocumentType ?? '',
        ShipDate:  updateShipDate(params.shipment),
        CreatedDate: todayDate,
        ShipmentType: params.shipment.HeaderInfo?.ShipmentType ?? '',
        Location: params.shipment.HeaderInfo?.Location ?? '',
        ERP: params.shipment.HeaderInfo?.ERP ?? '',
        TotalWeight: params.shipment.HeaderInfo?.TotalWeight ?? '',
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
          Class: item?.Class ?? params.defaultClassValue,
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
      InternationalDetails: {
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
        termsofShipment: '',
        reasonforExport: '',
        customDecVal: '',
        documentsContentType: '',
        iNTDutiesTaxes: '',
        dutiesAccountnumber: '',
        bookingConfirmnumber: '',
        B13AFilingOption: '',
        Permitnumber: '',
        ITN: '',
        compliStatement: '',
        payorCountryCode: '',
      },
    };
    console.log(freightShopPayload);
    params.isFreightShopLastCarrierCall=false;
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
          .then((response) => {
            const FreightShopResult=response?.RateServices || [];
            if (FreightShopResult?.length) {
              FreightShopResult.forEach(item=>{
                const filteredService=params.carrierServices?.find(service=> service.CarrierName === item.Carrier 
                  && service?.ServiceCode === item?.serviceCode);
                if(filteredService){
                  item.serviceName= filteredService?.ServiceName;
                  freightShopResult.push(item)
                }
                item.transitDay=getTransitDays(item.expectedDeliveryDate);
              });
            }
            if(freightShopResult){
                params.isFreightShopLastCarrierCall=true; 
            }

            params.updateMinFreight(); // Update minimum freight after successful response
          })
          .catch((err) => {
            setTimeout(() => {
              console.log("inside settime", freightShopResult);
              params.updateMinFreight();; // Reset to 999 and fixed position
            }, 2500);
            // Handle error and still attempt to update minimum freight
            if (freightShopResult?.length > 0) {
                params.isFreightShopLastCarrierCall = true;
              setTimeout(() => {
                params.updateMinFreight();; // Reset to 999 and fixed position
              }, 2500);
            } else {
              params.selectedFreightProduct = null;
              console.log('No valid freight data available to select.');
            }
          });
      }
  }