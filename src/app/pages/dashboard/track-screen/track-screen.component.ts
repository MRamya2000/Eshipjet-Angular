import { ChangeDetectorRef, Component, Input, SimpleChanges, ViewChild } from '@angular/core';
import { ERPSHIPService } from 'src/app/erpship.service';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { DefaultLocationService } from 'src/app/services/defaultLocation.service';
import { ZIndexService } from 'src/app/services/zindex.service';
import {
  formatTrackingData,
  GetDateTimeFromNumber,
  GetStatusImageData,
  GetStatusPayload,
  TableformatTime,
  TableformatDate,
  transformDataList
} from 'src/app/track-shipment/track-data/common-data';

@Component({
  selector: 'app-track-screen',
  templateUrl: './track-screen.component.html',
  styleUrl: './track-screen.component.scss'
})
export class TrackScreenComponent {
  @Input() shipment!: any;
  @Input() refreshFlag: boolean = false;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;

  columns = [
    {
      header: 'Location Name',
      fieldName: 'HeaderInfo.LocationName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Consolidation ID',
      fieldName: 'HeaderInfo.ConsolidationId',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Request ID / Label ID',
      fieldName: 'HeaderInfo.DocumentNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Created Date',
      fieldName: 'HeaderInfo.CreatedDate',
      fieldType: 'Date',
      editable: false,
      visible: true,
      datatype: 'date',
    },
    {
      header: 'Ship Date',
      fieldName: 'HeaderInfo.ShipDate',
      fieldType: 'Date',
      editable: false,
      visible: true,
      datatype: 'date',
    },
    {
      header: 'Shipment Type',
      fieldName: 'HeaderInfo.ShipmentType',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship Method',
      fieldName: 'CarrierDetails.Carrier',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Service Name',
      fieldName: 'ServiceName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Tracking Number',
      fieldName: 'Packages.TrackingNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'HeaderInfo.Status',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Ship To Contact',
      fieldName: 'ShipTo.CONTACT',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Company',
      fieldName: 'ShipTo.COMPANY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },

    {
      header: 'Ship To Address Line 1',
      fieldName: 'ShipTo.ADDRESS_LINE1',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To State / Province',
      fieldName: 'ShipTo.STATE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To City',
      fieldName: 'ShipTo.CITY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Zip / Postal code',
      fieldName: 'ShipTo.ZIPCODE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Country',
      fieldName: 'ShipTo.COUNTRY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Phone No',
      fieldName: 'ShipTo.PHONE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Email',
      fieldName: 'ShipTo.EMAIL',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Requester Name',
      fieldName: 'HeaderInfo.CreatedUser',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Connected To',
      fieldName: 'HeaderInfo.FeederSystem',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Order Type',
      fieldName: 'HeaderInfo.DocumentType',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'RFID',
      fieldName: 'HeaderInfo.Rfid',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    }
  ];

  mandatoryColumns = [
    'Location Name',
    'Request ID/Label ID',
    'Created Date',
    'Ship Date',
    'Ship Method',
    'Service Name',
    'Tracking Number',
    'Status',
    'Ship To Contact',
    'Ship To Company',
  ];
  finalColumns: any;
  ConfigKey = 'ship-now-track';
  isDataLoaded = false;
  trackDetails: any;
  carrierServices = [];
  filterShipment: { carrierName: any; trackingNumber: any; service: any; deliveredTo: any; shipDate: string; standardTransit: string; delivered: string; signedBy: any; status: string; };
  selectedShippingStatusData: any;
  loadAllTackStatusFlag: boolean;
  displayTrackStatusArray: any;
  filterEventData: any;
  showSidebarOverlay: boolean;
  displaySidebar: boolean;
  travelHistory: { data: { dateTime: string; }; children: any; }[];
  colorCache: { [key: string]: string } = {};
  
  trackingSteps = [
    { status: 'Cancelled', image: 'assets/images/statusProgress.png' }, // Arrow images for each status
    { status: 'Delivered', image: 'assets/images/statusProgress.png' },
    { status: 'In-Transit', image: 'assets/images/statusProgress.png' },
    { status: 'Shipped', image: 'assets/images/statusProgress.png' },
  ];
  locationDetails: any[];


  constructor(
    private zIndexService: ZIndexService,
    private cdr: ChangeDetectorRef,
    private xfservice: ERPSHIPService,
    private defaultLocationService: DefaultLocationService,

  ){}
 ngOnInit(): void {
  this.trackDetails = [];
  this.isDataLoaded = false;
  this.defaultLocationService.defaultLocation$.subscribe((data) => {
    if (Object.keys(data).length > 0) {
      data?.carrierconfiguration.forEach(item=>
        {
            item.carrierServices.forEach(service=>{
              service.CarrierName=item?.CarrierName
            });
          this.carrierServices=[...this.carrierServices,...item.carrierServices.filter(service=>service.IsActive)]
        }
        )
      this.locationDetails = data.location;
    }

  });
 }

 ngOnChanges(changes: SimpleChanges): void {
  if (changes['shipment'] && changes['shipment'].currentValue) { 
    this.trackDetails = [];
    this.shipment.HeaderInfo.LocationName = this.locationDetails.find(item => item?.LocationId ==  this.shipment?.HeaderInfo?.Location)?.LocationName;
    this.shipment.ServiceName = this.carrierServices.find(item => item?.ServiceCode ==  this.shipment?.CarrierDetails?.ServiceName)?.ServiceName;
    this.shipment?.Packages?.forEach(item=>{
      const data = JSON.parse(JSON.stringify((this.shipment)));
      data.Packages = item;
      this.trackDetails.push(data)
    })
    this.isDataLoaded = true;
    this.cdr.detectChanges();
  }
  if (changes['refreshFlag'] && changes['refreshFlag'].previousValue!=null) {
    this.ngOnInit();
  }
}

receiveData(data: any) {
  this.finalColumns = structuredClone(data);
}

closeSidebar() {
  this.displaySidebar = false;
  this.showSidebarOverlay=false;
  this.zIndexService.setZIndex(false);
}

loadTableData(value) {
  if (value == 'plus') {
    this.loadAllTackStatusFlag = true;
    this.displayTrackStatusArray = this.filterEventData;
  }
  else {
    this.loadAllTackStatusFlag = false;
    this.displayTrackStatusArray = this.getLatestRecords(this.filterEventData);
  }

  return this.displayTrackStatusArray;
}

getLatestRecords(data) {
  return data.map(function (entry) {
    const allSameTime = entry.details.every(function (detail) {
      return detail.time === entry.details[0].time;
    });

    if (allSameTime) {
      // If all records have the same time, return the first one
      return {
        date: entry.date,
        details: [entry.details[0]]
      };
    } else {
      // Otherwise, find the latest detail
      const latestDetail = entry.details.reduce(function (latest, current) {
        const latestTime = new Date(`1970-01-01T${latest.time}`);
        const currentTime = new Date(`1970-01-01T${current.time}`);
        return currentTime > latestTime ? current : latest;
      });
      return {
        date: entry.date,
        details: [latestDetail]
      };
    }
  });
}

OpenStatusbar = (shipRequest: any) => {
  this.zIndexService.setZIndex(true);
  const selectedCarrierType =
    shipRequest.CarrierDetails['Carrier']?.toLocaleLowerCase();
  const payload = GetStatusPayload(selectedCarrierType);
  const filteredService=this.carrierServices.find(item=>item.ServiceCode==shipRequest.CarrierDetails.ServiceName)
  this.filterShipment = {
    carrierName: shipRequest.CarrierDetails.Carrier,
    trackingNumber: shipRequest.Packages[0]?.TrackingNumber,
    service: filteredService?.ServiceName,
    deliveredTo: shipRequest.ShipTo.COMPANY,
    shipDate: shipRequest.HeaderInfo.ShipDate
      ? TableformatDate(shipRequest.HeaderInfo.ShipDate)
      : '',
    standardTransit: shipRequest.HeaderInfo.ShipDate
      ? TableformatDate(shipRequest.HeaderInfo.ShipDate) +
      ' before ' +
      TableformatTime(shipRequest.HeaderInfo.ShipDate)
      : '',
    delivered: shipRequest.HeaderInfo.ShipDate
      ? TableformatDate(shipRequest.HeaderInfo.ShipDate) +
      ' at ' +
      TableformatTime(shipRequest.HeaderInfo.ShipDate)
      : '',
    signedBy: shipRequest.ShipTo.CONTACT,
    status: 'Delivered',
  };
  this.xfservice
    .getTrackShippingStatus(payload, selectedCarrierType)
    .subscribe({
      next: (data: any) => {
        const dataResult = data[0].length > 0 ? data[0] : data;
        this.selectedShippingStatusData =
          dataResult &&
          dataResult.length > 0 &&
          dataResult.map((record: any) => ({
            ...record,
            documentNumber: shipRequest.HeaderInfo?.DocumentNumber,
            trackingNumber: shipRequest.Packages[0]?.TrackingNumber,
            carrierDetails: shipRequest.CarrierDetails,
            shipFrom: shipRequest.ShipFrom,
            shipTo: shipRequest.ShipFrom,
            shipperContact: shipRequest.Shipper['CONTACT'],
            shipDate: shipRequest.HeaderInfo['ShipDate'],
            statusImgData: GetStatusImageData(record.StatusCode),
            DateTime: GetDateTimeFromNumber(record.DateTime), // Update the 'date' column
          }));
        // this.selectedShippingStatusData = data[0];
        // this.shippingStatusData = shippingStatus;
        this.filterEventData = transformDataList(
          this.selectedShippingStatusData
        );
        this.displayTrackStatusArray = this.loadTableData('minus');
        if (this.selectedShippingStatusData.length > 0) {
          //
          Promise.resolve(
            formatTrackingData(this.selectedShippingStatusData)
          ).then((x) => {
            this.travelHistory = x;
            this.cdr.markForCheck();
          });
        }
        this.showSidebarOverlay=true;
        this.displaySidebar = true;
      },
      error: (err) => {
        console.error('Error fetching shipping status:', err);
        this.warningPopup.showWarning('Failed to fetch shipping status details');
        this.closeSidebar();
      },
    });
};

getRowBackgroundColor(date: string) {
  // if (!this.colorCache[date]) {
  //   if (this.lastDate !== date) {
  //     this.useAlternateColor = !this.useAlternateColor;
  //     this.lastDate = date;
  //   }
  //   this.colorCache[date] = this.useAlternateColor ? '#f0f0f0' : '#ffffff';
  // }
  // return this.colorCache[date];
}

getCurrentStepImage(status): string {
  const currentStep = this.trackingSteps.find(
    (step) => step.status === status
  );
  return currentStep ? currentStep.image : '';
}
}
