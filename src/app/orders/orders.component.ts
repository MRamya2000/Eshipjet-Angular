import { Component, HostListener, OnInit, Renderer2, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ERPSHIPService } from '../erpship.service';
import { ChangeDetectorRef } from '@angular/core';
import { ShipRequestToShipNowService } from '../services/ship-now/shiprequesttoshipnow.service';
import { ColumnConfigService } from '../services/column-config-service'
import { OverlayPanel } from 'primeng/overlaypanel';
import { OrderService } from '../services/order/order.service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { lastValueFrom } from 'rxjs';
import { ZIndexService } from '../services/zindex.service';
import { DomSanitizer } from '@angular/platform-browser';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import { ShipNowService } from '../services/ship-now/ship-now.service';
import {
  formatTrackingData,
  GetDateTimeFromNumber,
  GetStatusImageData,
  GetStatusPayload,
  TableformatTime,
  TableformatDate,
  transformDataList
} from 'src/app/track-shipment/track-data/common-data';
import shippingStatus from '../track-shipment/track-data/shippingStatus.json';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss'
})
export class OrdersComponent {
  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild('filterOverlay') filterOverlayPanel: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
  scrollHeight = '400px';
  isDataLoaded: boolean = false;
  shipments: any[] = [];
  selectedShipRequest: any[] = [];
  items: any[] = [];
  totalRecords = 0;
  locationName: any;
  Carrier: any;
  shipFromDate: Date;
  shipToDate: any;
  Status: any;
  feederSystemOptions = [];
  displayDialog: boolean = false;
  searchQuery: string = '';
  feederSystem: any;

  columns = [
    {
      header: 'Order ID',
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
      fieldName: 'CarrierDetails.ServiceName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Tracking Number',
      fieldName: 'Packages[0].TrackingNumber',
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
      header: 'Ship To City',
      fieldName: 'ShipTo.CITY',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To State',
      fieldName: 'ShipTo.STATE',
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
      header: 'Ship To Zipcode',
      fieldName: 'ShipTo.ZIPCODE',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Phone',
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
      header: 'Priority Level',
      fieldName: 'HeaderInfo.PriorityLevel',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Freight Approval Status',
      fieldName: 'ShipmentLevelSpecialServices.FreightApprovalStatus',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Approve Freight',
      fieldName: 'ShipmentLevelSpecialServices.ApproveFreight',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Shipment Workflow',
      fieldName: 'Notes',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    }
  ];
  mandatoryColumns = [
    'Order ID',
    'Created Date',
    'Ship Date',
    'Ship Method',
    'Service Name',
    'Tracking Number',
    'Status',
    'Ship To Contact',
    'Ship To Company',

  ];
  locationOption: any;
  locationData: any;
  finalColumns: any;
  ConfigKey = 'orders';
  defaultLocationId: any;
  filters: any;
  startRow: number = 0;
  endRow: number = 50;
  thumbnailStatusOptions: any;
  totalRecordsPaginator: any;
  totalRecordsTile: any;
  loadAllDataFlag: boolean;
  selectedStatus: any;
  statusOptions: any[];
  selectedDeliveryNo: any;
  selectedOrderType: string;
  showSidebarOverlay: boolean;
  previewUrl: any;
  baseImgUrl: string;
  returnLableSidebar: boolean;
  getLabel:any;
  isImageDialogVisible : boolean = false;
  selectedShippingStatusData: any;
  filterShipment: { carrierName: any; trackingNumber: any; service: any; deliveredTo: any; shipDate: string; standardTransit: string; delivered: string; signedBy: any; status: string; };
  loadAllTackStatusFlag: boolean;
  displayTrackStatusArray: any;
  filterEventData: any;
  displaySidebar: boolean;
  travelHistory: { data: { dateTime: string; }; children: any; }[];
  columnConfig: any;
  userId: any;
  gridFeederSystem: any;
  gridFilter: any;
  gridDocumentNo: any;
  selectedCarrierType: string;
  shippingStatusData: any = [];
  carrierServices:any=[];
  refreshpaginatorFlag: boolean = true;
  
  constructor(
    private router: Router,
    private xfservice: ERPSHIPService,
    private cdr: ChangeDetectorRef,
    private rowDataService: ShipRequestToShipNowService,
    private orderService: OrderService,
    public messageService: MessageService,
    private zIndexService: ZIndexService,
    private sanitizer:DomSanitizer,
    private shipNowService: ShipNowService,
  ) {
    this.xfservice.processAuth().subscribe(
      (data) => {
      },
      (error) => {
        console.log('No token found');
        this.router.navigate(['']);
      }
    );
  }

  viewShipNow(shipment) {
    shipment.isFooterEnabled = false;
    if(shipment.HeaderInfo.DocumentType.startsWith('SAP')){
      this.rowDataService.setData(
        {'orderType':shipment.HeaderInfo.DocumentType,
          'FeederSystem': shipment.HeaderInfo.FeederSystem,
          'docNo': shipment.HeaderInfo.DocumentNumber
        }
      );
    }else{
    this.rowDataService.setData(shipment.HeaderInfo.DocumentNumber);
    }
    this.rowDataService.setShipFromData(shipment);
    this.router.navigate(['/home/shipnow'], {
      state: { data: JSON.stringify(shipment) },
    });
  }

  
  copyShipNow(shipment) {
    shipment.isFooterEnabled = false;
    if(shipment.HeaderInfo.DocumentType.startsWith('SAP')){
      this.rowDataService.setData(
        {'orderType':shipment.HeaderInfo.DocumentType,
          'FeederSystem': shipment.HeaderInfo.FeederSystem,
          'docNo': shipment.HeaderInfo.DocumentNumber,
          'type': 'copy'
        }
      );
    }else{
    this.rowDataService.setData({
      'docNo': shipment.HeaderInfo.DocumentNumber,
      'type': 'copy'
      });
    };
    this.rowDataService.setShipFromData(shipment);
    this.router.navigate(['/home/shipnow'], {
      state: { data: JSON.stringify(shipment) },
    });
  }
  
  ngOnInit(): void {
    // this.locationData = this.storageService.getItem('data');
    const dtoken: any = JSON.stringify(
      JSON.parse(
        window.atob(window.sessionStorage.getItem('X-Token')!.split('.')[1])
      )
    );
    this.defaultLocationId = JSON.parse(dtoken).LocationId;

    // Call the service method to post the column conf
    const payload = {
      "locationid": this.defaultLocationId,
      "formname":"orders",
      "type":"modules",
      "defaultmodules": [
        "shipmentstatuses",
        "erp",
        "location",
        "carrierconfiguration",
        "ordertypes",
        "defaultconfiguration"
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      data?.carrierconfiguration.forEach(item=>{
          item.carrierServices.forEach(service=>{
            service.CarrierName=item?.CarrierName
          });
          this.carrierServices=[...this.carrierServices,...item.carrierServices.filter(service=>service.IsActive)]
        })
      this.thumbnailStatusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
      const requiredStatuses = [
        "Shipped",
        "Open",
        "Cancelled",
      ];
      this.thumbnailStatusOptions = [{ id: null, description: 'Select' }, ...this.thumbnailStatusOptions.filter(status =>
        requiredStatuses.includes(status.description)
      )];
      this.statusOptions = structuredClone(this.thumbnailStatusOptions);

      this.thumbnailStatusOptions.unshift({
        "id": 23,
        "IsActive": true,
        "LocationId": this.defaultLocationId,
        "code": "TOL",
        "description": "Total",
        "colorpicker": "#1F98DE"
      })
      this.feederSystemOptions = [{'Name': 'Select'}, ... data.erp];
      this.locationOption = data.location;
      this.locationData = data;
      const sortFilter =data.ordertypes.sort((a, b) => a.Name - b.Name);
      this.gridFeederSystem = data?.defaultconfiguration?.[0]?.ConnectTo || '';
      this.gridFilter = data?.defaultconfiguration?.[0]?.OrderType || '';
      this.filters =[{'Name': 'Select'}, ... sortFilter];
      let rowdata = data.location.filter((item: any) =>
        item.LocationId == data['xLocationId'])
      this.locationName = rowdata[0];
      if (this.locationData != undefined) {
        this.resetFilter();
        this.applyFilter();
      }
    });
  }

  downloadFile(): void {
    alert('DOWNLAOD STARTED');
    console.log(this.toCsv(this.pivot(this.shipments)));
  }

  pivot(arr: any) {
    var mp = new Map();
    function setValue(a: any, path: any, val: any) {
      if (Object(val) !== val) {
        // primitive value
        var pathStr = path.join('.');
        var i = (mp.has(pathStr) ? mp : mp.set(pathStr, mp.size)).get(pathStr);
        a[i] = val;
      } else {
        for (var key in val) {
          setValue(a, key == '0' ? path : path.concat(key), val[key]);
        }
      }
      return a;
    }
    var result = arr.map((obj: any) => setValue([], [], obj));
    return [[...mp.keys()], ...result];
  }

  toCsv(arr: any) {
    return arr
      .map((row: any) =>
        row
          .map((val: any) => (isNaN(val) ? JSON.stringify(val) : +val))
          .join(',')
      )
      .join('\n');
  }

  showFilterOverlay(event: Event) {
    if (this.filterOverlayPanel) {
      this.filterOverlayPanel.show(event);
    }
  }

  closeFilterOverlay() {
    this.filterOverlayPanel.hide();
  }

  receiveData(data: any) {
    this.finalColumns = structuredClone(data);
  }

  async applyFilter(defaultFlag:boolean = false) {
    if(defaultFlag){
      this.refreshpaginatorFlag = false;
      this.startRow = 0;
      this.endRow = 50;
      this.cdr.detectChanges();
      this.refreshpaginatorFlag = true;
      this.cdr.detectChanges();
    }
    let res = await this.fetchDafaultOrderData();
    if(res){
     this.loadData(res,'default')
     }
    // }
    this.cdr.detectChanges();
    if(this.filterOverlayPanel){
      this.filterOverlayPanel.hide();
    }
  }

  darkenColor(color: string, percentage: number): string {
    let r: number, g: number, b: number;

    // Check if the color is a hex code
    if (color.startsWith('#')) {
      const hex = color.slice(1);
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      // Assume it's an RGB string
      const match = color.match(/rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/);
      if (!match) {
        throw new Error("Invalid color format");
      }
      r = parseInt(match[1], 10);
      g = parseInt(match[2], 10);
      b = parseInt(match[3], 10);
    }

    const darken = (value: number): number => {
      return Math.max(0, Math.min(255, Math.round(value * (1 - percentage / 100))));
    };

    const darkenedR = darken(r);
    const darkenedG = darken(g);
    const darkenedB = darken(b);

    // Convert back to hex
    return `#${((1 << 24) + (darkenedR << 16) + (darkenedG << 8) + darkenedB).toString(16).slice(1)}`;
  }

  changeStatus(status) {
    if (status) {
      this.thumbnailStatusOptions.forEach(item => {
        item.active = '';
      })
      status.active = 'active'
      // Implement your change status logic here
      this.selectedStatus = status.description;
      this.applyFilter(true);
      this.loadAllDataFlag = true;
    }
    else if (!status && this.loadAllDataFlag) {
      this.selectedStatus = null;
      this.applyFilter(true);
      this.loadAllDataFlag = false

    }

  }

  handlePageRangeChange(event: { start: number, end: number }) {
    this.startRow = event.start;
    this.endRow = event.end;
    this.applyFilter();
  }

  resetFilter() {
    const currentDate = new Date();
    const oneWeekBack = new Date();
    oneWeekBack.setDate(currentDate.getDate() - 6);
    this.selectedStatus = 'Select';
    this.feederSystem = 'Select';
    this.selectedOrderType = '';
    this.selectedDeliveryNo = '';
    this.shipToDate = currentDate;
    this.shipFromDate = oneWeekBack;
    this.locationName = this.defaultLocationId;
  }

  async fetchAcumaticaData(){
      const orderCode=this.filters.find(item=>item.Name==this.selectedOrderType)?.code;
      const param={
        ErpName:'SAPS4Hana',
        Environment:'Qa',
        Operation:'GetDeliveryInfo',
        DeliveryNo: this.selectedDeliveryNo,
        OrderType: orderCode
      }
      try{
        const response= await lastValueFrom(this.orderService.getOrderAcumaticaData(param));
        return response;
      }catch{
        this.warningPopup.showWarning('Request ID not found');
      }
    }
  async fetchDafaultOrderData(){
      const orderCode=this.filters.find(item=>item.Name==this.selectedOrderType)?.code;
      const payload = {
        "user_id": this.userId,
        "filters": {
          "locationid": this.defaultLocationId,
          "fromdate": this.shipFromDate,
          "todate": this.shipToDate,
          "feedersystem": this.feederSystem !== 'Select' ? this.feederSystem : null,
          "status": this.selectedStatus !== 'Select' && this.selectedStatus !== 'Total' ? this.selectedStatus : null,
          "deliveryno": this.selectedDeliveryNo || null,
          "ordertype": orderCode || null,
          "rowstart": this.startRow == 0 ? this.startRow : this.startRow - 1,
          "rowend": this.endRow
        }
      }
      try{
        const response= await lastValueFrom(this.xfservice.getOrderFilters(payload));
        return response;
      }catch{
        this.warningPopup.showWarning('Request ID not found');
      }
    }

  loadData(data, type){
    this.shipments = [];
    
    const validData = data.data.filter((item: any) => {
      const details = item.details;
      return details && Object.keys(details).length > 1; // Ensures 'details' contains more than just 'id'
    });
    validData.forEach((item: any) => {
      this.shipments.push(this.loadShipmentData(item?.details));
    });
    const Shipped = data?.thumbnailcount?.find(item => item.StatusDesc === 'Shipped')
    const Cancelled = data?.thumbnailcount?.find(item => item.StatusDesc === 'Cancelled')
    const Open = data?.thumbnailcount?.find(item => item.StatusDesc === 'Open')
   
    if (type == "default" && (this.selectedStatus == 'Select' || this.selectedStatus == 'Total')) {
      if (Cancelled) {
        const borderColor = this.darkenColor(Cancelled?.StatusColor, 30)
        document.documentElement.style.setProperty('--cancelProgress-border-color', borderColor);
      }
      if (Shipped) {
        const borderColor = this.darkenColor(Shipped?.StatusColor, 30)
        document.documentElement.style.setProperty('--shippedProgress-border-color', borderColor);
      }
      if (Open) {
        const borderColor = this.darkenColor(Open?.StatusColor, 30)
        document.documentElement.style.setProperty('--openProgress-border-color', borderColor);
      }
      const borderColor = this.darkenColor(this.thumbnailStatusOptions.find(item => item.description == 'Total').colorpicker, 30)
      document.documentElement.style.setProperty('--totalProgress-border-color', borderColor);

      this.totalRecordsPaginator = Open?.Count + Cancelled?.Count + Shipped?.Count ;
      this.totalRecordsTile = this.totalRecordsPaginator;
      const countsMap = {
        "Total": this.totalRecordsPaginator,
        "Cancelled": Cancelled?.Count,
        "Open": Open?.Count,
        "Shipped": Shipped?.Count,
      };
      this.thumbnailStatusOptions = this.thumbnailStatusOptions.map(status => {
        return {
          ...status,
          count: countsMap[status.description] || 0 // Add count if available, otherwise default to 0
        };
      });
      this.thumbnailStatusOptions.forEach(item => {
        item.active = '';
      });
    } else {
      this.totalRecordsPaginator = Open?.Count;
      this.thumbnailStatusOptions.forEach(item => {
        item.active = item.description === this.selectedStatus ? 'active' : '';
      });
      this.loadAllDataFlag = true;
    }
    this.thumbnailStatusOptions = this.thumbnailStatusOptions.sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
    // this.thumbnailStatusOptions = this.thumbnailStatusOptions.filter(item=> item.code=='TOL');

    this.isDataLoaded = true;
  }

  mapAcuamaticData(data) {
    let processedData:any={};
    // Map ShipTo Address
    const shipTo = data.addresses.find(address => address.addressType === "ShipTo");
    if (shipTo) {
      processedData.ShipTo = {
        id: '',
        CITY: shipTo.city,
        EMAIL: shipTo.email,
        PHONE: shipTo.phone,
        STATE: shipTo.state,
        COMPANY: shipTo.company,
        CONTACT: shipTo.contact,
        COUNTRY: shipTo.country,
        ZIPCODE: shipTo.zipCode,
        IsActive: true,
        AddressLine3: shipTo.streetLine3,
        ADDRESS_LINE1: shipTo.streetLine1,
        ADDRESS_LINE2: shipTo.streetLine2
      };
    }

    // Map Items
    processedData.Items = data.items.filter(item=>!item?.huid).map(item => ({
      LocationId: '',
      ItemNo: item.itemId,
      ProductNo: item.itemId,
      Description: item.itemDescription,
      Quantity: item?.shippedQuantity || item?.totalQuantity,
      UnitCost: item.unitPrice,
      UnitWeight: item.unitWeight,
      Dimension: '',
      HTSCode: '',
      epc: '',
      IsActive: true,
      id: ''
    }));
  
    // Map Carrier Details
    processedData.CarrierDetails = {
      Carrier: data.shipmentInformation.carrier,
      ServiceName: data.shipmentInformation.service,
      PaymentType: data.shipmentInformation.freightPayorType,
      ShippingAccount: data.shipmentInformation.freightPayorAccountNumber,
      BillingAccount: "",
      BillingCountry: "",
      BillingZipCode: "",
      Reference1: data.shipmentInformation.carrierReference1,
      Reference2: data.shipmentInformation.carrierReference2,
      Reference3: "",
      Reference4: "",
      Note: data.shipmentInformation.shippingNotes,
      UserId: "",
      Password: "",
      AccessKey: ""
    };
    processedData.HeaderInfo = {Status:'Open',
      'FeederSystem': this.gridFeederSystem,
      'DocumentType': this.gridFilter,
      'DocumentNumber': this.gridDocumentNo
    };
    return processedData
  }

  generateOpenItems = (shipment) => {
    return [
      {
        label: 'Edit',
        command: () => {
          this.viewShipNow(shipment);
        },
      },
      {
        label: 'Copy',
        command: () => {
          this.copyShipNow(shipment);
        },
      },
    
    ];
  };

  generateItems = (shipment) => {
    // this.cdr.detectChanges();
    let actionItems = [
     
      {
        label: 'Carrier Label',
        command: () => {
          this.showLabel(shipment);
        },
      }
    ];
    if (shipment) {
       let Status = shipment?.HeaderInfo.Status;
      if (Status == "Shipped") {
        actionItems.push({
          label: 'Void',
          command: () => {
            this.ConfirmPopup(shipment);
          },
        });
      }
    }
    return actionItems;
  };
  shippingDocuments : any;
  showLabel(shipment){
    console.log(shipment.shippingDocuments);
    this.zIndexService.setZIndex(true);
    //this.getLabel = shipment.shippingDocuments.filter(x => x.contentType === 'LABEL' ||  x.contentType === 'Label')[0];
    const document = shipment.shippingDocuments?.find(
      doc => doc.contentType?.toLowerCase() === 'label'
    );
    if (!document) {
      console.error('No label document found in response');
      return;
    }
    this.shippingDocuments = document;
  
    // Handle document types
    const { docType, docLabel, docName, contentType,encodedLabel } = this.shippingDocuments;
  
    if (docType === 'PDF') {
      this.handlePdfDocument(encodedLabel, docLabel, contentType,docName);
    } else if (['PNG', 'GIF', 'JPG'].includes(docType)) {
      this.handleImageDocument(docName, contentType,encodedLabel);
    } else {
      console.error('Unsupported document type:', docType);
    }
  
    // console.log(this.getLabel);
    // this.isImageDialogVisible = true;
    // this.showSidebarOverlay = true;
    // this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`data:application/pdf;base64,${this.getLabel?.encodedLabel}`); // Assuming base64 encoding
    // console.log("shippingDocuments",this.getLabel);
  }
  private handlePdfDocument(encodedLabel: any, docLabel: any, contentType: any,docName) {
    if (docName) {
      this.previewUrl = docName;
     // this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(docName);
    } else {
      this.previewUrl = `data:${contentType};base64,${encodedLabel}`;
    }
    this.isImageDialogVisible = true;
  }
  
  private handleImageDocument(docName: string, contentType: string,encodedLabel) {
    if (docName) {
      this.previewUrl = docName;
    } else {
      this.previewUrl = `data:${contentType};base64,${encodedLabel}`;
    }
    this.isImageDialogVisible = true;
  }

  onImageDialogHide()
  {
    this.isImageDialogVisible = false;
    this.showSidebarOverlay = false;
  }

  ConfirmPopup = (shipment) =>{
    this.confirmPopup?.showConfirm(
      'Are you sure. You want to cancel the Order ?',
    () => {
      this.sendVoidShipment(shipment);
    },
    () => {

    }
    )
}



sendVoidShipment(shipment) {
  const voidShipmentPayL = { "DocumentNumber": shipment?.HeaderInfo?.DocumentNumber, "Status": "Cancelled" }
  this.shipNowService.sendVoidShipment(voidShipmentPayL).subscribe({
    next: (data) => {
      this.applyFilter();
    }
  })
}

returnLabel(shipment) {
  console.log('returnLabelClick', shipment);
  if (shipment?.isOpenStatus === false) {
    let carrierName = shipment?.CarrierDetails?.Carrier || "",
      endPoint = carrierName + "Return",
      ShipmentLevelSpecialServices = {},
      ShipmentSpecialServiceTypes = [];

    if (carrierName == 'FedEx' || carrierName == 'UPS') {
      ShipmentLevelSpecialServices = {
        RETURN_SHIPMENT_merchantPhoneNumber: '9999999999',
        RETURN_SHIPMENT_allowedSpecialService: 'SATURDAY_DELIVERY',
        RETURN_SHIPMENT_reason: '111',
        RETURN_SHIPMENT_shipDatestamp: '111',
        RETURN_SHIPMENT_trackingNumber: '',
        RETURN_SHIPMENT_returnType: 'PRINT_RETURN_LABEL',
      };
      ShipmentSpecialServiceTypes = ['RETURN'];
    }
    let payload = {
      ...shipment,
      ShipmentLevelSpecialServices,
      ShipmentSpecialServiceTypes
    }
    let returnLbl;
    if (payload?.shippingDocuments?.length) {
      returnLbl = payload?.shippingDocuments.find(rec => rec?.contentType == 'Return Label');
      if (returnLbl) {
        this.baseImgUrl = ("data:image/png;base64," + returnLbl?.encodedLabel);
        this.returnLableSidebar = true;
        this.showSidebarOverlay = true;
        this.zIndexService.setZIndex(true);
        return;
      }
    }
    this.shipNowService?.sendCarrierRequest(payload, endPoint).subscribe({
      next: (response) => {
        // Check if the status is 'Error'
        let responses = Array.isArray(response) ? response[0] : response;
        if (responses.status === 'Error') {
          const errorMessage = responses.Errors
            ? responses.Errors.join(', ')
            : 'Unknown error occurred.';
          this.warningPopup.showWarning(errorMessage);
          return; // Exit the function without making the second API call
        }
        this.returnLableSidebar = true;
        this.showSidebarOverlay = true;
        this.zIndexService.setZIndex(true);

        let shipDoc = responses?.shippingDocuments || [],
          returnLbl = shipDoc.find(rec => rec?.contentType == 'Return Label');
        this.baseImgUrl = ("data:image/png;base64," + returnLbl?.encodedLabel) || "";
        payload.shippingDocuments = [...payload?.shippingDocuments,...shipDoc ];
        let updateReturnPayload = {
          "DocumentNumber": responses?.HeaderInfo?.DocumentNumber,
          "id": responses?.id,
          "shippingDocuments": payload?.shippingDocuments
        }
        this.shipNowService?.updateReturnLabel(updateReturnPayload).subscribe({
          next: (response) => {
            // Check if the status is 'Error'
            let responses = Array.isArray(response) ? response[0] : response;
            if (responses.status === 'Error') {
              const errorMessage = responses.Errors
                ? responses.Errors.join(', ')
                : 'Unknown error occurred.';
              this.warningPopup.showWarning(errorMessage);
              return; // Exit the function without making the second API call
            }
          },
          error: (err) => {
            console.error('Error in updateReturnLabel API call:', err);
          }
        })
      },
      error: (err) => {
        console.error('Error in ' + endPoint + ' API call:', err);
      }
    })
  }
}

OpenStatusbar = (shipment: any) => {
  this.zIndexService.setZIndex(true);
  this.selectedCarrierType = shipment.CarrierDetails['Carrier']?.toLocaleLowerCase();
  const payload = GetStatusPayload(this.selectedCarrierType);
  const filteredService=this.carrierServices.find(item=>item.ServiceCode==shipment.CarrierDetails.ServiceName)
  this.filterShipment = {
    carrierName: shipment.CarrierDetails.Carrier,
    trackingNumber: shipment.Packages[0]?.TrackingNumber,
    service: filteredService?.ServiceName,
    deliveredTo: shipment.ShipTo.COMPANY,
    shipDate: shipment.HeaderInfo.ShipDate
      ? TableformatDate(shipment.HeaderInfo.ShipDate)
      : '',
    standardTransit: shipment.HeaderInfo.ShipDate
      ? TableformatDate(shipment.HeaderInfo.ShipDate) +
      ' before ' +
      TableformatTime(shipment.HeaderInfo.ShipDate)
      : '',
    delivered: shipment.HeaderInfo.ShipDate
      ? TableformatDate(shipment.HeaderInfo.ShipDate) +
      ' at ' +
      TableformatTime(shipment.HeaderInfo.ShipDate)
      : '',
    signedBy: shipment.ShipTo.CONTACT,
    status: 'Delivered',
  };
  this.xfservice
    .getTrackShippingStatus(payload, this.selectedCarrierType)
    .subscribe({
      next: (data: any) => {
        const dataResult = data[0].length > 0 ? data[0] : data;
        this.selectedShippingStatusData =
          dataResult &&
          dataResult.length > 0 &&
          dataResult.map((record: any) => ({
            ...record,
            documentNumber: shipment.HeaderInfo?.DocumentNumber,
            trackingNumber: shipment.Packages[0]?.TrackingNumber,
            carrierDetails: shipment.CarrierDetails,
            shipFrom: shipment.ShipFrom,
            shipTo: shipment.ShipFrom,
            shipperContact: shipment.Shipper['CONTACT'],
            shipDate: shipment.HeaderInfo['ShipDate'],
            statusImgData: GetStatusImageData(record.StatusCode),
            DateTime: GetDateTimeFromNumber(record.DateTime), // Update the 'date' column
          }));
        // this.selectedShippingStatusData = data[0];
        this.shippingStatusData = shippingStatus;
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
colorCache: { [key: string]: string } = {};
lastDate: string | null = null;
useAlternateColor: boolean = false;
trackingSteps = [
  { status: 'Cancelled', image: 'assets/images/statusProgress.png' }, // Arrow images for each status
  { status: 'Delivered', image: 'assets/images/statusProgress.png' },
  { status: 'In-Transit', image: 'assets/images/statusProgress.png' },
  { status: 'Shipped', image: 'assets/images/statusProgress.png' },
];



getRowBackgroundColor(date: string): string {
  if (!this.colorCache[date]) {
    if (this.lastDate !== date) {
      this.useAlternateColor = !this.useAlternateColor;
      this.lastDate = date;
    }
    this.colorCache[date] = this.useAlternateColor ? '#f0f0f0' : '#ffffff';
  }
  return this.colorCache[date];
}

getCurrentStepImage(status): string {
  const currentStep = this.trackingSteps.find(
    (step) => step.status === status
  );
  return currentStep ? currentStep.image : '';
}

closeSidebar() {
  this.displaySidebar = false;
  this.showSidebarOverlay=false;
  this.zIndexService.setZIndex(false);
}

searchFilter() {
  let searchTerm = this.gridDocumentNo;
  searchTerm = typeof searchTerm == 'string' ? searchTerm.trim() : searchTerm;
  if (!searchTerm) {
    this.warningPopup.showWarning('Please Enter Document Number');
  } else {
    if(this.gridFeederSystem){
      if (!this.gridFeederSystem.startsWith('Ship Request') && ! this.gridFeederSystem.startsWith('Manual')) {
        const orderCode=this.filters.find(item=>item.Name==this.gridFilter)?.code;
         const selectedERP = this.feederSystemOptions.find(item=> item.Name == this.gridFeederSystem);
        const param={
          ErpName: selectedERP?.code,
          Environment:'Qa',
          Operation:'GetDeliveryInfo',
          DeliveryNo:searchTerm,
          OrderType: orderCode
        }
        
        this.orderService.getOrderAcumaticaData(param).subscribe(
          (data) => {
            if (data) {
              let res = this.mapAcuamaticData(data)
              if(res){
                this.shipments = [];
                this.shipments.push(this.loadShipmentData(res));
              }
            }
            else {
              this.warningPopup.showWarning('Request ID not found');
            }
          },
          (error) => {
            this.warningPopup.showWarning(error.error.Message);
          }
        );
      }
      else {
        this.filterHistoryShipment(searchTerm);
      };
    }
    else {
      this.filterHistoryShipment(searchTerm);
    };
  }
}

filterHistoryShipment(search) {
  this.xfservice.getShippedShipmentByDocumentNo(search).subscribe({
    next: (response: any) => {
      if (Array.isArray(response) && response.length > 0) {
        this.shipments = [];
        this.shipments.push(this.loadShipmentData(response[0].details));
      }
      else {
        this.warningPopup.showWarning('Request ID not found');
        return;
      }
    },
    error: (err) => {

    },
  });
  if(this.overlayPanel){
  this.overlayPanel.hide();
  }
}

loadShipmentData(details){
  const locationDetails = this.locationData?.location.find(location => location.LocationId === details?.HeaderInfo?.Location);
  if(details.HeaderInfo){
  details.HeaderInfo.LocationName = locationDetails?.LocationName || null;
  }
  if (details?.HeaderInfo?.Status === 'Open') {
    if( details?.CarrierDetails?.CarrierType=="Other" && (details?.ShipmentLevelSpecialServices?.ApproveFreight == 'Yes' && details?.ShipmentLevelSpecialServices?.FreightApprovalStatus == 'Pending')){
      details.isOpenStatus = false;
    }
    else{
      details.isOpenStatus = true;
    }
    details.items = this.generateOpenItems(details);
  } else {
    details.items = this.generateItems(details);
    details.isOpenStatus = false;
  }

  if (details?.Packages && details?.Packages.length > 0) {
    const trackingNumber = details.Packages.find(
      (pkg) => pkg.TrackingNumber
    )?.TrackingNumber;
    details.TrackingNumber = trackingNumber || '';
  }
  if (details?.CarrierDetails) {
    const carrier = this.locationData?.carrierconfiguration.find(item => item.CarrierName == details?.CarrierDetails?.Carrier)
    const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
    const matchedService = carrier?.carrierServices.find(
      (service) => service.ServiceCode === serviceCodeToMatch
    );
    if (matchedService) {
      const serviceName = matchedService.ServiceName;
      details.CarrierDetails.ServiceName = serviceName;
    } 
    return details;
  }
}

}