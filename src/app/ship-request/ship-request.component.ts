import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ERPSHIPService } from '../erpship.service';
import { ChangeDetectorRef } from '@angular/core';
import { saveAs } from 'file-saver-es';
import {
  FormGroup,
  FormControl,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ShipRequestToShipNowService } from '../services/ship-now/shiprequesttoshipnow.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ColumnConfigService } from '../services/column-config-service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { UserDataService } from '../services/user-data.service';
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
import * as pdfMake from 'pdfmake/build/pdfMake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import * as QRCode from 'qrcode';
import { DatePipe } from '@angular/common';
import { ZIndexService } from '../services/zindex.service';
import { ShipNowService } from '../services/ship-now/ship-now.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { CookieService } from 'ngx-cookie-service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';
import { OrderService } from '../services/order/order.service';

import { ShippingChargesService } from '../services/shipping-charges.service';
import { ShipRequestToShipRequestModalService } from '../services/ship-now/shipRequestToShipRequestModal.service';
import { ShipmentGeneratePDFService } from '../services/shipment_generate_PDF.service';
import { SharedPdfService } from '../shared/shared-pdf.service';
import { SharedService } from '../services/ship-now/shared.service';
import { TranslatePipe } from '../common/pipes/translate.pipe';
import { LanguageService } from '../services/language.service';
(pdfMake as any).vfs = pdfFonts.pdfMake?.vfs;
interface ModuleConfig {
  [key: string]: string[];
}
@Component({
  selector: 'app-ship-requestlist',
  templateUrl: './ship-request.component.html',
  styleUrls: ['./ship-request.component.scss'],
  providers: [DatePipe, TranslatePipe],
})
export class ShipRequestComponent implements OnInit  {
  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild('filterOverlay') filterOverlay: OverlayPanel;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;

  isDataLoaded: boolean = false;
  passingid: any = '';
  shipRequests: any[] = [];
  selectedShipRequest: any[] = [];
  items: any[] = [];
  totalRecords = 0;

  locationName: any;
  Carrier: any;
  shipFromDate: any;
  shipToDate: any;
  costCenter: any;
  deliveryno: any;
  Status: any;
  feederSystemOptions = [];
  displayedShipRequests: any[] = []; // Data to display in the table
  page: number = 0; // Current page index
  displayDialog: boolean = false;
  searchQuery: string = '';
  selectedColumns: any[] = [];
  scrollHeight = '400px';

  displayColumnPopup: boolean = false;
  filterShipment: any;
  filterEventData: any;
  //status sidebar
  displaySidebar: boolean = false;
  shippingStatusData: any = [];
  travelHistory: any;
  selectedShippingStatusData: any;
  selectedCarrierType: string;

  lastDate: string | null = null;
  useAlternateColor: boolean = false;
  colorCache: { [key: string]: string } = {};
  footerlenght: any = '';
  pdfserviceName: any = '';
  returnLableSidebar: boolean = false;
  isImageDialogVisible : boolean = false;
  previewUrl :any;
  refreshFlag = false;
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
      fieldName: 'Packages[0].TrackingNumber',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Quote Status',
      fieldName: 'HeaderInfo.QuoteStatus',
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
      header: 'Status',
      fieldName: 'HeaderInfo.Status',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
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
  isProgressDataAvl: boolean = false;

  postColumns: any[] = [];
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
  ConfigKey = 'shiprequest';
  loadAllTackStatusFlag: boolean;
  displayTrackStatusArray: any;
  baseImgUrl: string;
  defaultLocationId: any;
  totalRecordsPaginator: any;
  totalRecordsTile: any;
  thumbnailStatusOptions: any;
  loadAllDataFlag: boolean;
  shipToDateHeader: any;
  shipFromDateHeader: any;
  filterDays: number;
  start: number = 0;
  end: number = 50;


  columnConfig: any;
  userId: string;
  locationData: any;
  locationMasterData: any;
  statusOptions: any;
  carrierOptions: any;
  locationOptions: any;
  selectedLocation: any;
  selectedStatus: any;
  selectedCountry: any;
  selectedCarrier: any;
  filters: any = {};
  selectedCostCenter: any;
  costCenterOptions: any;
  showSidebarOverlay: boolean;

  trackingSteps = [
    { status: 'Cancelled', image: 'assets/images/statusProgress.png' }, // Arrow images for each status
    { status: 'Delivered', image: 'assets/images/statusProgress.png' },
    { status: 'In-Transit', image: 'assets/images/statusProgress.png' },
    { status: 'Shipped', image: 'assets/images/statusProgress.png' },
  ];
  carrierServices:any=[];
  refreshpaginatorFlag: boolean = true;

  constructor(
    private router: Router,
    private xfservice: ERPSHIPService,
    private cdr: ChangeDetectorRef,
    private rowDataService: ShipRequestToShipNowService,
    private ShipRequestDataConfigService: ShipRequestToShipRequestModalService,
    private columnConfigService: ColumnConfigService,
    private messageService: MessageService,
    private storageService: StorageService,
    private userContext: UserDataService,
    private cd: ChangeDetectorRef,
    private datePipe: DatePipe,
    private zIndexService: ZIndexService,
    private shipmentGeneratePDFService: ShipmentGeneratePDFService,
    private shipNowService: ShipNowService,
    private cookieService: CookieService,
    private sanitizer:DomSanitizer,
    private freightService : ShippingChargesService,
    private orderService: OrderService,
    private sharedPdfService : SharedPdfService,
    private SharedService : SharedService,
    private translatePipe : TranslatePipe,
    private languageService : LanguageService,
    private sharedService : SharedService


  ) {
    let data = this.userContext.getDecryptedCookie('usercontext');
    this.userId = data.body.user_id;
    this.xfservice.processAuth().subscribe(
      (data) => { },
      (error) => {
        console.log('No token found');
        this.router.navigate(['']);
      }
    );
  }

  viewShipRequest(shipRequest) {
    this.ShipRequestDataConfigService.setData('View-' + shipRequest.id);
    this.router.navigate(['/home/shiprequestmodal']);
  }

  viewShipNow(shipRequest) {
    if(shipRequest.HeaderInfo.DocumentType === 'Freight Quote Order')
      {
        if(shipRequest.HeaderInfo.Status === "Shipped" || shipRequest.HeaderInfo.Status === "Cancelled" )
        {
          shipRequest.isFooterEnabled = false;
          this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
          this.rowDataService.setShipFromData(shipRequest);
          this.router.navigate(['/home/shipnow'], {
            state: { data: JSON.stringify(shipRequest) },
          });
        }
        else
        {
          this.SharedService.setFreightSubmission(true); 
          this.edit(shipRequest);
        }
      }
      else{
        shipRequest.isFooterEnabled = false;
        this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
        this.rowDataService.setShipFromData(shipRequest);
        this.router.navigate(['/home/shipnow'], {
          state: { data: JSON.stringify(shipRequest) },
        });
      }
  }

  //Action from Table
  edit(shipRequest) {
    this.ShipRequestDataConfigService.setData(shipRequest.id);
   this.router.navigate(['/home/shiprequestmodal'], {
    state: { freightSubmission: true }
  });
  }

  status(shipRequest) {
    throw new Error('Method not implemented.');
  }

  copy(shipRequest) {
    this.ShipRequestDataConfigService.setData('COPY-' + shipRequest.id);

    this.router.navigate(['/home/shiprequestmodal']);
  }

  delete(shipRequest) {
    console.log('delete functionality ');
  }

  print(shipRequest) {
    //console.log('Shiprequest_log: ' + JSON.stringify(shipRequest));
    const serviceCodeToMatch = shipRequest.CarrierDetails.ServiceName;
    const carrier = this.locationData?.carrierconfiguration.find(item=>item.CarrierName==shipRequest?.CarrierDetails?.Carrier)
    // Find the matching service based on ServiceCode
    const matchedService = carrier?.carrierServices.find(
      (service) => service.ServiceCode === serviceCodeToMatch
    );

    if (matchedService) {
      this.pdfserviceName = matchedService.ServiceName;
    }
    if(!shipRequest?.Items){
      shipRequest.Items = shipRequest.Packages.flatMap (item=> item?.ItemsInfo)
    }
    this.shipmentGeneratePDFService.generatePDF(shipRequest, 'shiprequest');
    this.isDataLoaded = false;
    this.cdr.detectChanges();
    this.isDataLoaded = true;
  }

  ngOnInit(): void {
    console.log(this.userId);
    this.defaultLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;

    // this.locationData = this.storageService.getItem('data');
    // Call the service method to post the column conf
    const payload = {
      "locationid": this.defaultLocationId,
      "formname":"shiprequest",
      "type":"modules",
      "defaultmodules": [
        "location",
        "erp",
        "countrylist",
        "shipmentstatuses",
        "carrierconfiguration"
      ]
    }
    const requiredStatuses = [
      "Shipped",
      "Open",
      "Cancelled",
    ];
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.updateFilterOptions(data);
      this.thumbnailStatusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
      this.thumbnailStatusOptions = [{ id: null, description: 'Select' }, ...this.thumbnailStatusOptions.filter(status =>
        requiredStatuses.includes(status.description)
      )];

      this.thumbnailStatusOptions.push({
        "id": 23,
        "IsActive": true,
        "LocationId": "1001",
        "code": "TOL",
        "description": "Total",
        "colorpicker": "#1F98DE"
          })
      this.isProgressDataAvl = true;
      this.locationData = data;
      this.locationMasterData?.carrierconfiguration.forEach(item=>
        {
          
            item.carrierServices.forEach(service=>{
              service.CarrierName=item?.CarrierName
            });
          this.carrierServices=[...this.carrierServices,...item.carrierServices.filter(service=>service.IsActive)]
        }
        )
      if (this.locationData != undefined) {
        this.resetFilter();
        this.applyFilter();
      }
    });

    // let dataFromColumn = this.rowDataService.getShipFromData() || {},
    //   dataFromShipRequestCarrierDetails = dataFromColumn?.CarrierDetails ?? {};
    // this.dataFromColumn = dataFromColumn;
  
    // this.rowDataService.setShipFromData(null);
    // // let fromURL = this.rowDataService.getFromURLData();
    // this.isShippedRecord = !(
    //   dataFromColumn?.isOpenStatus 
    // )
    

    // this.voidPayload = this.isShippedRecord
    // ? this.constructVoidPayload(
    //   dataFromShipRequestCarrierDetails,
    //   dataFromColumn
    // )
    // : {};

    // this.languageService.activeLanguage$.subscribe(() => {
    //   this.cdr.detectChanges();
    // })
  }
  

  // fetchDocuments(url): void {
  //   console.log(url);
  //   this.sharedPdfService.configureUrl('https://eshipjetsatge.blob.core.windows.net/shipping-labels/');

  //   // Then, fetch the PDF data
  //   this.sharedPdfService.fetchPdfData(url).subscribe(
  //     (response) => {
  //       // Handle the response - set the PDF URL or data
  //       this.previewUrl = response; // Assuming response is the URL or PDF data
  //      // this.isPdfDialogVisible = true; // Show the dialog
  //     },
  //     (error) => {
  //       console.error('Error fetching PDF data:', error);
  //     }
  //   );
  // }

  returnLabel(shipRequest) {
    console.log('returnLabelClick', shipRequest);
    if (shipRequest?.isOpenStatus === false) {
      let carrierName = shipRequest?.CarrierDetails?.Carrier || "",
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
        ...shipRequest,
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

  ship(shipRequest) {
    this.sharedService.setSelectedTab(3);
    console.log('issue', shipRequest);
    this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
    this.rowDataService.setShipFromData(shipRequest);
    this.freightService.setShippingChargesData(shipRequest);
    this.router.navigate(['/home/shipnow'], {
      state: { data: JSON.stringify(shipRequest) },
    });

  }

  generateOpenItems = (shipRequest) => {
    // this.cdr.detectChanges();
    return [
      {
        label: this.translatePipe.transform('View'),
        command: () => {
          this.viewShipRequest(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Edit'),
        command: () => {
          this.edit(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Copy'),
        command: () => {
          this.copy(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Delete'),
        command: () => {
          this.delete(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Ship Request'),
        command: () => {
          this.print(shipRequest);
        },
      },
    ];

    
  };

  generateOpenItemsFreight  = (shipRequest) => {
    // this.cdr.detectChanges();
    return [
      {
        label: this.translatePipe.transform('Edit'),
        command: () => {
          this.edit(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Copy'),
        command: () => {
          this.copy(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Delete'),
        command: () => {
          this.delete(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Ship Request'),
        command: () => {
          this.print(shipRequest);
        },
      },
    ];
  };

  generateItems = (shipRequest) => {
    // this.cdr.detectChanges();
    let actionItems = [
      {
        label: this.translatePipe.transform('Copy'),
        command: () => {
          this.copy(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Ship Request'),
        command: () => {
          this.print(shipRequest);
        },
      },
      {
        label: this.translatePipe.transform('Carrier Label'),
        command: () => {
          this.showLabel(shipRequest);
        },
      }
    ];
    if (shipRequest) {
      let shipFromCountry = shipRequest?.ShipFrom?.COUNTRY,
        shipToCountry = shipRequest?.ShipTo?.COUNTRY,
        Status = shipRequest?.HeaderInfo.Status;
      if (Status == "Shipped") {
        actionItems.push({
          label: this.translatePipe.transform('Void'),
          command: () => {
            this.ConfirmPopup(shipRequest);
          },
        });
      }
      if (shipFromCountry == shipToCountry && Status == "Shipped") {
        actionItems.push({
          label: this.translatePipe.transform('Return Label'),
          command: () => {
            this.returnLabel(shipRequest);
          },
        });
      }

    }
    return actionItems;
  };
  getLabel:any;
  shippingDocuments : any;
  showLabel(shipRequest) {
    console.log("shippingDocuments array", shipRequest.shippingDocuments);
    this.zIndexService.setZIndex(true);
    
    // Filter the correct label from the shipping documents
    // this.getLabel = shipRequest.shippingDocuments.filter(
    //   x => x.contentType === 'LABEL' || x.contentType === 'Label'
    // )[0];
    const document = shipRequest.shippingDocuments?.find(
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
  
    // console.log("getLabel", this.getLabel);
  
    // if (this.getLabel.docName) {
    //    this.previewUrl = this.getLabel?.docName;
    //    this.isImageDialogVisible = true;
    //    this.showSidebarOverlay = true;
    // } else {
    //   this.previewUrl = `data:${this.getLabel.contentType};base64,${this.getLabel.encodedLabel}`;
    //   console.error("No valid label found!");
    // }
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

  ConfirmPopup = (shipRequest) =>{
      this.confirmPopup?.showConfirm(
        'Are you sure. You want to cancel the Order ?',
      () => {
        this.onVoidConfirm(shipRequest);
      },
      () => {

      }
      )
  }


  sendVoidShipment(shipRequest) {
    const voidShipmentPayL = { "DocumentNumber": shipRequest?.HeaderInfo?.DocumentNumber, "Status": "Cancelled" }
    this.shipNowService.sendVoidShipment(voidShipmentPayL).subscribe({
      next: (data) => {
        // this.triggerRefresh()
        this.applyFilter();
        // if (data?.HeaderInfo?.Status == 'Shipped') {
        //   shipRequest.updateAcumaticaData(data.HeaderInfo.Status, 'Cancelled').subscribe(
        //     (data) => {
                    
        //      });
            
        // }
      }
    })
  }
  


  

  onVoidConfirm(shipRequest) {

    this.sendVoidShipment(shipRequest);
    // this.shipNowService
    //   .sendVoidRequest(
    //     shipRequest,
    //     shipRequest?.CarrierDetails?.Carrier
    //   )
      // .subscribe({
      //   next: (data) => {
      //       const voidShipmentPayL = { "DocumentNumber": shipRequest?.HeaderInfo?.DocumentNumber, "Status": "Cancelled" }
      //       console.log(data?.HeaderInfo?.Status )
      //     this.shipNowService.sendVoidShipment(voidShipmentPayL).subscribe({
      //       next: (data) => {
      //         this.triggerRefresh()
      //         this.applyFilter();
      //         if (data?.HeaderInfo?.Status == 'Shipped') {
      //           shipRequest.updateAcumaticaData(data.HeaderInfo.Status, 'Cancelled').subscribe(
      //             (data) => {
                          
      //              });
      //             data?.HeaderInfo?.Status == 'Cancelled'
      //         }
      //       }
      //     })
          
      //     this.voidPopUpVisible = false;
      //     If no error, proceed to update the status and make the second API call
      //   },
      //   error: (err) => {
      //     console.error('Error in API call:', err);
      //     this.warningPopup.showWarning('Error processing request. Please try again.');
      //     // this.voidPopUpVisible = false;
      //   },
      // });
  }
  

  updateFilterOptions = (data) => {
    this.locationMasterData = data;
    this.statusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
    const requiredStatuses = [
      "Shipped",
      "Open",
      "Cancelled",
    ];
    this.statusOptions = [{ id: null, description: 'Select' }, ...this.statusOptions.filter(status =>
      requiredStatuses.includes(status.description)
    )];
    this.carrierOptions = [{ id: null, CarrierName: 'Select' }, ...data?.carrierconfiguration];
    this.locationOptions = [{ id: null, LocationName: 'Select' }, ...data?.location];
    this.costCenterOptions = [{ label: "Select", value: null }, { label: 'Cost Center 1', value: 'costcenter1' }];
    this.selectedCostCenter = null;
    // this.serviceNames = [{ id: null, name: 'Select' }, ...data?.carrierservices];
    this.selectedLocation = data?.xLocationId;
    // Set the default date to be one week back from today
    const currentDate = new Date();
    const oneWeekBack = new Date();
    oneWeekBack.setDate(currentDate.getDate() - 6);

    this.filters['shipDateFrom'] = oneWeekBack;
    this.filters['shipDateTo'] = currentDate;
    this.selectedStatus = null;
    this.selectedCarrier = null;
  }

  updateCarrierOptions(locationId: number): void {
    // Filter the carrier options based on the selected location
    this.carrierOptions = [
      { id: null, CarrierName: 'Select' },
      ...this.locationMasterData?.carrierconfiguration.filter((item) => item.LocationId === locationId)
    ];

    // Clear the selected carrier
    this.selectedCarrier = null;

    if (locationId === null) {
      this.selectedLocation = null;
    }
  }

  onLocationChange(event: any): void {
    const selectedLocationId = event.value;
    this.updateCarrierOptions(selectedLocationId);
  }

  showSelectedRecords(): void {
    alert(this.selectedShipRequest.length);
  }

  openNewShipRequest(): void {
    this.router.navigate(['/home/shipRequest']);
  }

  editShipRequest(data: any): void { }

  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  //DOWNLOAD NESTED OBJECT S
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

  iconClick(event) {
    let d = document.getElementById('columnConfig');
    d.style.display = 'block';
  }

  receiveData(data: any) {
    this.finalColumns = structuredClone(data);
  }

  modalOpenClick() {
    this.router.navigate(['/home/shiprequestmodal']);
  }

  getCurrentStepImage(status): string {
    const currentStep = this.trackingSteps.find(
      (step) => step.status === status
    );
    return currentStep ? currentStep.image : '';
  }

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

  OpenStatusbar = (shipRequest: any) => {
    // console.log(shipRequest);
    //
    this.zIndexService.setZIndex(true);
    this.selectedCarrierType =
      shipRequest.CarrierDetails['Carrier']?.toLocaleLowerCase();
    //
    const payload = GetStatusPayload(this.selectedCarrierType);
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
      .getTrackShippingStatus(payload, this.selectedCarrierType)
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
              this.cd.markForCheck();
            });
          }
          this.showSidebarOverlay=true;
          this.displaySidebar = true;
        },
        error: (err) => {
          let mockData:any = [
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "DELIVERED",
                "StatusCode": "9E",
                "DateTime": "11/26/2024 12:08 PM",
                "Location": "PORTLAND, OR, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Out For Delivery Today",
                "StatusCode": "OT",
                "DateTime": "11/26/2024 09:02 AM",
                "Location": "Portland, OR, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Loaded on Delivery Vehicle",
                "StatusCode": "OF",
                "DateTime": "11/26/2024 07:28 AM",
                "Location": "Portland, OR, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Processing at UPS Facility",
                "StatusCode": "YP",
                "DateTime": "11/26/2024 06:43 AM",
                "Location": "Portland, OR, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Arrived at Facility",
                "StatusCode": "AR",
                "DateTime": "11/25/2024 08:00 PM",
                "Location": "Portland, OR, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Departed from Facility",
                "StatusCode": "DP",
                "DateTime": "11/25/2024 07:45 PM",
                "Location": "Portland, OR, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Arrived at Facility",
                "StatusCode": "AR",
                "DateTime": "11/25/2024 11:18 AM",
                "Location": "Portland, OR, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Departed from Facility",
                "StatusCode": "DP",
                "DateTime": "11/21/2024 08:58 PM",
                "Location": "Kansas City, KS, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Arrived at Facility",
                "StatusCode": "AR",
                "DateTime": "11/21/2024 12:49 AM",
                "Location": "Kansas City, KS, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Departed from Facility",
                "StatusCode": "DP",
                "DateTime": "11/21/2024 12:23 AM",
                "Location": "Lenexa, KS, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "We were unable to dispatch the trailer on time. This may cause a delay. / Delivery will be delayed by one business day.",
                "StatusCode": "4K",
                "DateTime": "11/20/2024 11:30 PM",
                "Location": "Kansas City, KS, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Arrived at Facility",
                "StatusCode": "AR",
                "DateTime": "11/20/2024 10:44 PM",
                "Location": "Lenexa, KS, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Departed from Facility",
                "StatusCode": "DP",
                "DateTime": "11/20/2024 10:07 PM",
                "Location": "Kansas City, KS, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Arrived at Facility",
                "StatusCode": "OR",
                "DateTime": "11/20/2024 08:29 PM",
                "Location": "Kansas City, KS, US"
            },
            {
                "TrackingNumber": "1Z6825920390871345",
                "status": "Shipper created a label, UPS has not received the package yet.",
                "StatusCode": "MP",
                "DateTime": "11/20/2024 11:09 AM",
                "Location": "US"
            }
        ]
        const dataResult = mockData[0].length > 0 ? mockData[0] : mockData;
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
            this.cd.markForCheck();
          });
        }
        this.showSidebarOverlay=true;
        this.displaySidebar = true;
        },
      });
  };

  closeSidebar() {
    this.displaySidebar = false;
    this.showSidebarOverlay=false;
    this.zIndexService.setZIndex(false);
    // setTimeout(() => {
    //   this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
    // }, 1500); // 1500 milliseconds = 1.5 seconds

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

  handleReturnLableSidebar() {
    this.returnLableSidebar = false;
    this.showSidebarOverlay = false;
    this.zIndexService.setZIndex(false);
  }
  safePdfUrl: SafeResourceUrl | null = null; 
  
  applyFilter(defaultFlag:boolean = false) {
    if(defaultFlag){
      this.refreshpaginatorFlag = false;
      this.start = 0;
      this.end = 50;
      this.cdr.detectChanges();
      this.refreshpaginatorFlag = true;
      this.cdr.detectChanges();

    }
    const payload = {
      "user_id": this.userId,
      "filters": {
        "locationid": this.defaultLocationId,
        "fromdate": this.filters['shipDateFrom'],
        "todate": this.filters['shipDateTo'],
        "carrier": this.selectedCarrier !== 'Select' ? this.selectedCarrier : null,
        "status": this.selectedStatus !== 'Select' && this.selectedStatus !== 'Total' ? this.selectedStatus : null,
        "costcenter": null,
        "deliveryno": this.deliveryno,
        "rowstart": this.start == 0 ? this.start : this.start - 1,
        "rowend": this.end
      }
    }

    this.xfservice
      .getShipRequestFilters(payload)
      .subscribe((data: any) => {
        this.shipRequests = [];
        data.data.sort((a, b) => b.id - a.id);
        const validData = data.data.filter((item: any) => {
          const details = item.details;
          return details && Object.keys(details).length > 1; // Ensures 'details' contains more than just 'id'
        });
        validData.forEach((item: any) => {
          const details = item.details;
          const locationDetails = this.locationData.location.find(location => location.LocationId === details?.HeaderInfo?.Location);
          details.HeaderInfo.LocationName = locationDetails?.LocationName || null;

          // Handling Status and Open/Close logic
          if (details?.HeaderInfo?.Status === 'Open'  && details.HeaderInfo.DocumentType !== 'Freight Quote Order') {
            details.items = this.generateOpenItems(details);
            details.isOpenStatus = true;
          } 
          else  if (details?.HeaderInfo?.Status === 'Open' && details.HeaderInfo.DocumentType === 'Freight Quote Order') {
            details.items = this.generateOpenItemsFreight(details);
            details.isOpenStatus = true;
          } 
          
          else {
            details.items = this.generateItems(details);
            details.isOpenStatus = false;
          }

          if (details?.Packages && details?.Packages.length > 0) {
            // Loop through all packages to find the tracking number
            const trackingNumber = details.Packages.find(
              (pkg) => pkg.TrackingNumber
            )?.TrackingNumber;
            details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
          }

          if (details?.CarrierDetails) {
            // Assuming details contains a ServiceCode you want to match dynamically
            const carrier = this.locationData?.carrierconfiguration.find(item=>item.CarrierName==details?.CarrierDetails?.Carrier)
            const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
            // Find the matching service based on ServiceCode
            const matchedService = carrier?.carrierServices.find(
              (service) => service.ServiceCode === serviceCodeToMatch
            );

            if (matchedService) {
              const serviceName = matchedService.ServiceName;
              // Push the details with the matched service name
              this.shipRequests.push({
                ...details,
                TrackingNumber: details?.TrackingNumber,
                ServiceName: serviceName, // push the dynamically found ServiceName
              });
            } else {
              this.shipRequests.push({
                ...details,
                TrackingNumber: details?.TrackingNumber,
                ServiceName: details?.CarrierDetails.ServiceName, // push the dynamically found ServiceName
              });
            }
          }
        });
        this.shipToDateHeader = this.filters['shipDateTo'];
        this.shipFromDateHeader = this.filters['shipDateFrom'];
        const diffTime = Math.abs(this.filters['shipDateTo'].getTime() - this.filters['shipDateFrom'].getTime());
        this.filterDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        const Shipped = data.thumbnailcount.find(item => item.StatusDesc === 'Shipped')
        const Cancelled = data.thumbnailcount.find(item => item.StatusDesc === 'Cancelled')
        const Open = data.thumbnailcount.find(item => item.StatusDesc === 'Open')
        if (!payload.filters.status) {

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
          const borderColor = this.darkenColor(this.thumbnailStatusOptions.find(item=>item.description=='Total').colorpicker, 30)
          document.documentElement.style.setProperty('--totalProgress-border-color', borderColor);
          
          this.totalRecordsPaginator = Open.Count + Cancelled.Count + Shipped.Count;
          this.totalRecordsTile = this.totalRecordsPaginator;
          const countsMap = {
            "Total": this.totalRecordsPaginator,
            "Cancelled": Cancelled.Count,
            "Open": Open.Count,
            "Shipped": Shipped.Count,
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
          this.totalRecordsPaginator = Open.Count + Cancelled.Count + Shipped.Count;
          this.thumbnailStatusOptions.forEach(item => {
            item.active = item.description === this.selectedStatus ? 'active' : '';
          });
          this.loadAllDataFlag = true;
        }
        this.thumbnailStatusOptions = this.thumbnailStatusOptions.sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
        this.isDataLoaded = true;
        this.cdr.detectChanges();
      });

    this.filterOverlay.hide();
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
    this.start = event.start;
    this.end = event.end;
    this.applyFilter();
  }

  resetFilter() {
    this.selectedLocation = this.defaultLocationId;
    const currentDate = new Date();
    const oneWeekBack = new Date();
    oneWeekBack.setDate(currentDate.getDate() - 6);

    this.filters['shipDateFrom'] = oneWeekBack;
    this.filters['shipDateTo'] = currentDate;
    this.selectedStatus = 'Select';
    this.selectedCarrier = 'Select';
    this.deliveryno=null;
  }

}