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
} from '../track-shipment/track-data/common-data';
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
(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;
interface ModuleConfig {
  [key: string]: string[];
}
@Component({
  selector: 'app-ship-requestlist',
  templateUrl: './ship-request.component.html',
  styleUrls: ['./ship-request.component.scss'],
  providers: [DatePipe],
})
export class ShipRequestComponent implements OnInit {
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
    private shipNowService: ShipNowService,
    private cookieService: CookieService,
    private sanitizer:DomSanitizer,
    private freightService : ShippingChargesService,
    private orderService: OrderService,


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
    shipRequest.isFooterEnabled = false;
    this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
    this.rowDataService.setShipFromData(shipRequest);
    this.router.navigate(['/home/shipnow'], {
      state: { data: JSON.stringify(shipRequest) },
    });
  }

  //Action from Table
  edit(shipRequest) {
    this.ShipRequestDataConfigService.setData(shipRequest.id);
    this.router.navigate(['/home/shiprequestmodal']);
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
    this.generatePDF(shipRequest);
  }

  ngOnInit(): void {
    console.log(this.userId);
    this.defaultLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;

    // this.locationData = this.storageService.getItem('data');
    // Call the service method to post the column conf
    const payload = {
      "locationid": this.defaultLocationId,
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
  }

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
          this.zIndexService.setZIndex(true);

          let shipDoc = responses?.shippingDocuments || [],
            returnLbl = shipDoc.find(rec => rec?.contentType == 'Return Label');
          this.baseImgUrl = ("data:image/png;base64," + returnLbl?.encodedLabel) || "";
          let updateReturnPayload = {
            "DocumentNumber": responses?.HeaderInfo?.DocumentNumber,
            "id": responses?.id,
            "shippingDocuments": responses?.shippingDocuments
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

  //////////////Generate PDF///////////////////
  // Function to generate the PDF and open it in a new tab
  async generatePDF(shipRequest) {
    //console.log('ShipRequest1: ' + JSON.stringify(shipRequest));
    //console.log('ShipRequest_delno: ' + shipRequest.HeaderInfo.DocumentNumber);

    const qrCodeUrl = await this.generateQRCode(
      shipRequest.HeaderInfo.DocumentNumber,
      shipRequest
    );

    //const docDefinition = this.getDocDefinition(section);
    const docDefinition = this.getDocDefinition(shipRequest, qrCodeUrl);
    // Generate the PDF and open it in a new tab
    try {
      pdfMake.createPdf(docDefinition).getBlob((blob) => {
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank'); // Open the generated PDF in a new tab
      });
    } catch { }
  }

  // Function to generate QR Code
  async generateQRCode(data: string, shipRequest): Promise<string> {
    return new Promise((resolve, reject) => {
      QRCode.toDataURL(data, { errorCorrectionLevel: 'H' }, (err, url) => {
        if (err) {
          console.error('Error generating QR Code', err);
          reject(err);
        } else {
          resolve(url);
        }
      });
    });
  }

  getTotalUnitWeight(shipRequest): number {
    const totalWeight = shipRequest.Items.reduce((total, item) => {
      // Ensure that UnitWeight is treated as a number and add it to the total
      return total + parseFloat(item.UnitWeight);
    }, 0);
    // Round the total to 2 decimal places and return it as a number
    return parseFloat(totalWeight.toFixed(2));
  }

  formatPhoneNumber(phoneNumber: string): string {
    // Check if the phone number exists
    if (!phoneNumber) {
      return ''; // Return an empty string or handle as needed if no phone number is provided
    }

    // Remove all non-digit characters to normalize the phone number
    const cleanedPhoneNumber = phoneNumber.replace(/\D/g, '');

    // Check if the phone number is 10 digits long
    if (cleanedPhoneNumber.length !== 10) {
      return phoneNumber; // Return the original if the phone number is not 10 digits
    }

    // Format the phone number to (XXX) XXX XXXX
    const formattedPhoneNumber = cleanedPhoneNumber.replace(
      /(\d{3})(\d{3})(\d{4})/,
      '($1) $2 $3'
    );

    return formattedPhoneNumber;
  }

  getDocDefinition(shipRequest, qrCodeUrl: string) {
    const formattedDate = this.datePipe.transform(
      shipRequest.HeaderInfo.ShipDate,
      'MM/dd/yyyy h:mm a'
    );

    if (shipRequest.Items.length < 4) {
      this.footerlenght = 70;
    } else {
      this.footerlenght = 40;
    }

    const totalWeight = this.getTotalUnitWeight(shipRequest);
    return {
      content: [
        // Header Section with the QR code and the red line
        {
          columns: [
            //{ text: 'JPMorgan Chase & Co.', style: 'header' },
            { text: shipRequest.Shipper.COMPANY, style: 'header' },
            {
              text: 'SHIP REQUEST FORM',
              //style: 'header',
              margin: [50, 0, 0, 0],
              alignment: 'left',
              fontSize: 18,
              bold: true,
              color: '#000084',
            },
          ],
        },
        // Adding a red horizontal line below the header
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 0,
              x2: 515, // Width of the page to span the entire width
              y2: 0,
              lineWidth: 1,
              lineColor: 'red',
            },
          ],
          margin: [0, 10, 0, 10], // Adds some margin around the line for spacing
        },
        // QR Code and Shipment Type Information side by side
        {
          columns: [
            {
              //width: 'auto',
              image: qrCodeUrl,
              width: 140,
              margin: [15, -10, 0, 0], // Margin around the Order ID box
              alignment: 'left',
            },
            {
              width: '*',
              table: {
                widths: ['auto', '*'],
                body: [
                  [{ text: 'Shipment Date' }, { text: formattedDate }],
                  [
                    { text: 'Shipment Type', margin: [0, 5, 0, 0] },
                    {
                      text: shipRequest.HeaderInfo.ShipmentType,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  [
                    { text: 'Shipment Category', margin: [0, 5, 0, 0] },
                    {
                      text: shipRequest.HeaderInfo.category,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  [
                    { text: 'Paid By', margin: [0, 5, 0, 0] },
                    { text: 'John', margin: [0, 5, 0, 0] },
                  ],
                  [
                    { text: 'Ship Method', margin: [0, 5, 0, 0] },
                    {
                      text: shipRequest.CarrierDetails.Carrier,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  [
                    { text: 'Service Name', margin: [0, 5, 0, 0] },
                    {
                      text: this.pdfserviceName,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  // [
                  //   { text: 'Dimensions', margin: [0, 5, 0, 0] },
                  //   { text: '40X50X60', margin: [0, 5, 0, 0] },
                  // ],
                  [
                    { text: 'Weight(lbs)', margin: [0, 5, 0, 0] },
                    { text: totalWeight, margin: [0, 5, 0, 0] },
                  ],
                  [
                    { text: 'Total Packages', margin: [0, 5, 0, 0] },
                    { text: shipRequest.Items.length, margin: [0, 5, 0, 0] },
                  ],
                ],
              },
              layout: 'noBorders',
              margin: [160, 0, 0, 0], // Adds spacing between the QR code and the text
            },
          ],
          margin: [0, 10, 0, 0], // Margin to add space between the QR code and the content
        },

        // Order ID in a Box
        {
          table: {
            widths: ['auto'],
            body: [
              [
                {
                  stack: [
                    {
                      text:
                        'Ship Request ID: ' +
                        shipRequest.HeaderInfo.DocumentNumber,
                      bold: true,

                      margin: [20, 13, 0, 5],
                    },
                  ],
                  border: [false, false, false, false], // Add borders around the cell
                  margin: [0, 0, 0, 0],
                },
              ],
            ],
          },
          layout: {
            hLineWidth: function () {
              return 1; // Set the line width for the horizontal borders
            },
            vLineWidth: function () {
              return 1; // Set the line width for the vertical borders
            },
          },
          margin: [0, -40, 0, 0], // Margin around the Order ID box
        },

        // Sender and Recipient Information Table
        {
          table: {
            widths: ['50%', '50%'],
            body: [
              [
                {
                  text: 'Sender Information',
                  style: 'tableHeader',
                  fillColor: '#eeeeee',
                  color: 'black',
                  alignment: 'left',
                },
                {
                  text: 'Recipient Information',
                  style: 'tableHeader',
                  fillColor: '#eeeeee',
                  color: 'black',
                  alignment: 'left',
                },
              ],
              [
                {
                  stack: [
                    {
                      text: 'Contact Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.CONTACT,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Company Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.COMPANY,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },

                    {
                      text: 'Address1: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.ADDRESS_LINE1,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'City, State Zip: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text:
                        shipRequest.Shipper.CITY +
                        ', ' +
                        shipRequest.Shipper.STATE +
                        ' ' +
                        shipRequest.Shipper.ZIPCODE,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Phone: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: this.formatPhoneNumber(shipRequest.Shipper.PHONE),
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Email: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.EMAIL,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                  ],

                  // { text: 'Contact Name: David' },
                  // { text: 'Address1: 3695 Peachtree Pkwy' },
                  // { text: 'Address2: St 678' },
                  // { text: 'City, State Zip: Suwanee, GA 30024' },
                  // { text: 'Phone: 8888888888' },
                  // { text: 'Email: info@jpmorgan.com' },
                },
                {
                  stack: [
                    {
                      text: 'Contact Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.CONTACT,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Company Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.COMPANY,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },

                    {
                      text: 'Address1: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.ADDRESS_LINE1,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'City, State Zip: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text:
                        shipRequest.ShipTo.CITY +
                        ', ' +
                        shipRequest.ShipTo.STATE +
                        ' ' +
                        shipRequest.ShipTo.ZIPCODE,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Phone: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: this.formatPhoneNumber(shipRequest.ShipTo.PHONE),
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Email: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.EMAIL,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                  ],
                },
              ],
            ],
          },
          layout: {
            hLineWidth: function () {
              return 1; // Set the line width for the horizontal borders
            },
            vLineWidth: function () {
              return 1; // Set the line width for the vertical borders
            },
            hLineColor: function () {
              return '#000'; // Black color for the borders
            },
            vLineColor: function () {
              return '#000'; // Black color for the borders
            },
          },
          margin: [0, 20, 0, 20], // Margin around the table
        },

        {
          text: 'Item Details',
          style: 'subheader',
        },
        // Shipment Details Table
        {
          table: {
            headerRows: 1,
            margin: [0, 10, 0, 0],
            // fillColor: '#eeeeee',
            // color: 'black',
            widths: ['auto', '*', '*', 'auto', 'auto', 'auto'],
            body: this.getBodyContent(shipRequest),
          },
        },

        // Special Instructions and Services Section
        {
          text: 'Special Instructions and Services',
          style: 'subheader',
          margin: [0, 25, 0, 10],
        },
        {
          columns: [
            {
              width: '*',
              text: [
                { text: 'Signature Required on Delivery ' },
                { text: '[   ]  ' },
                { text: 'Fragile ' },
                { text: '[   ]  ' },
                { text: 'Perishable ' },
                { text: '[   ]  ' },
                { text: 'Hazmat Materials ' },
                { text: '[   ]' },
              ],
            },
          ],
          margin: [0, 0, 0, 10],
        },

        // Other Instructions Section with a Box
        { text: 'Other Instructions', margin: [0, 10, 0, 0] },
        {
          table: {
            widths: ['*'],
            body: [
              [
                {
                  text: '', // Empty space to create the appearance of an input box
                  border: [true, true, true, true],
                  margin: [0, 15, 0, 15],
                },
              ],
            ],
          },
          layout: {
            hLineWidth: function () {
              return 1;
            },
            vLineWidth: function () {
              return 1;
            },
          },
          margin: [0, 5, 0, 20], // Margin around the other instructions box
        },

        // Payment Information Section
        {
          text: 'Payment Information',
          style: 'subheader',
          margin: [0, 0, 0, 0],
        },
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: 'Account Number:', margin: [0, 10, 0, 0] },
                { text: 'Billing Information:', margin: [0, 10, 0, 10] },
              ],
            },
          ],
        },
        // Payment Information Section
        {
          text: shipRequest.HeaderInfo.Requester == "On Behalf" ? 'Shipment Booked by - ' + shipRequest.Shipper.CONTACT + '  (On behalf of ' + shipRequest.ShipFrom.CONTACT + ')' : 'Shipment Booked by - ' + shipRequest.Shipper.CONTACT,
          style: 'subheader',
          margin: [0, 2, 0, 2],
        },

        // Adding a red horizontal line below the header
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 0,
              x2: 515, // Width of the page to span the entire width
              y2: 0,
              lineWidth: 1,
              lineColor: 'red',
            },
          ],
          margin: [0, this.footerlenght, 0, 10], // Adds some margin around the line for spacing
        },
        {
          text: 'Copyright ©2024 eshipjet.ai, Inc. All rights reserved.',
          alignment: 'center',
          margin: [0, -5, 0, -5],
        },
      ],
      styles: {
        header: { fontSize: 16, bold: false },
        subheader: { fontSize: 12, bold: false, margin: [0, 10, 0, 5] },
        tableHeader: {
          bold: false,
          fontSize: 10,
          fillColor: '#eeeeee',
          color: 'black',
          margin: [0, 5, 0, 5],
        },
      },
      defaultStyle: {
        fontSize: 9,
      },
    };
  }

  formatDimension(dimension) {
    return dimension
      .split('X')
      .map((num) =>
        parseInt(num, 10) < 10 && num.length === 1 ? '0' + num : num
      )
      .join('X');
  }

  getBodyContent(shipRequest) {
    // Add the header row
    const body = [
      [
        { text: '#', style: 'tableHeader' },
        { text: 'Product Code', style: 'tableHeader' },
        { text: 'Description', style: 'tableHeader' },
        { text: 'Quantity', style: 'tableHeader' },
        { text: 'Dimensions', style: 'tableHeader' },
        { text: 'Weight(lbs)', style: 'tableHeader' },
      ],
    ];

    // Add rows dynamically based on the items
    shipRequest.Items.forEach((item, index) => {
      body.push([
        (index + 1).toString(), // Serial number
        item.ProductNo, // Product Code
        item.Description, // Description
        { text: item.Quantity, alignment: 'right' }, // Quantity aligned right
        this.formatDimension(item.Dimension), // Dimensions
        { text: item.UnitWeight, alignment: 'right' }, // Weight aligned center
      ]);
    });

    return body;
  }

  ship(shipRequest) {
    console.log('issue', shipRequest);
    this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
    this.rowDataService.setFromURLData('shiprequest');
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
        label: 'View',
        command: () => {
          this.viewShipRequest(shipRequest);
        },
      },
      {
        label: 'Edit',
        command: () => {
          this.edit(shipRequest);
        },
      },
      {
        label: 'Copy',
        command: () => {
          this.copy(shipRequest);
        },
      },
      {
        label: 'Delete',
        command: () => {
          this.delete(shipRequest);
        },
      },
      {
        label: 'Ship Request',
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
        label: 'Copy',
        command: () => {
          this.copy(shipRequest);
        },
      },
      {
        label: 'Ship Request',
        command: () => {
          this.print(shipRequest);
        },
      },
      {
        label: 'Carrier Label',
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
          label: 'Void',
          command: () => {
            this.ConfirmPopup(shipRequest);
          },
        });
      }
      if (shipFromCountry == shipToCountry && Status == "Shipped") {
        actionItems.push({
          label: 'Return Label',
          command: () => {
            this.returnLabel(shipRequest);
          },
        });
      }

    }
    return actionItems;
  };
  getLabel:any;
  showLabel(shipRequest)
  {
   console.log(shipRequest.shippingDocuments);
   this.zIndexService.setZIndex(true);
    this.getLabel = shipRequest.shippingDocuments.filter(x => x.contentType === 'LABEL' ||  x.contentType === 'Label')[0]
   console.log(this.getLabel);
   this.isImageDialogVisible = true;
   this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`data:application/pdf;base64,${this.getLabel?.encodedLabel}`); // Assuming base64 encoding
   console.log("shippingDocuments",this.getLabel);

  }

  onImageDialogHide()
  {
    this.isImageDialogVisible = false;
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

  onVoidConfirm(shipRequest) {
    this.shipNowService
      .sendVoidRequest(
        shipRequest,
        shipRequest?.CarrierDetails?.Carrier
      )
      .subscribe({
        next: (response) => {
            const voidShipmentPayL = { "DocumentNumber": shipRequest?.HeaderInfo?.DocumentNumber, "Status": "Cancelled" }

          this.shipNowService.sendVoidShipment(voidShipmentPayL).subscribe({
            next: (data) => {
              // this.triggerRefresh()
              this.applyFilter();
              if (data?.HeaderInfo?.Status == 'Shipped') {
                shipRequest.updateAcumaticaData(data.HeaderInfo.Status, 'Cancelled').subscribe(
                  (data) => {
                          
                   });
                  
              }
            }
          })
          
          // this.voidPopUpVisible = false;
          // If no error, proceed to update the status and make the second API call
        },
        error: (err) => {
          console.error('Error in API call:', err);
          this.warningPopup.showWarning('Error processing request. Please try again.');
          // this.voidPopUpVisible = false;
        },
      });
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
    this.finalColumns = data;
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
    this.filterShipment = {
      carrierName: shipRequest.CarrierDetails.Carrier,
      trackingNumber: shipRequest.Packages[0]?.TrackingNumber,
      service: shipRequest.CarrierDetails.ServiceName,
      deliveredTo: shipRequest.ShipTo.COMPANY,
      shipDate: shipRequest.HeaderInfo.ShipDate
        ? this.TableformatDate(shipRequest.HeaderInfo.ShipDate)
        : '',
      standardTransit: shipRequest.HeaderInfo.ShipDate
        ? this.TableformatDate(shipRequest.HeaderInfo.ShipDate) +
        ' before ' +
        this.TableformatTime(shipRequest.HeaderInfo.ShipDate)
        : '',
      delivered: shipRequest.HeaderInfo.ShipDate
        ? this.TableformatDate(shipRequest.HeaderInfo.ShipDate) +
        ' at ' +
        this.TableformatTime(shipRequest.HeaderInfo.ShipDate)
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
          this.filterEventData = this.transformDataList(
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
          console.error('Error fetching shipping status:', err);
        },
      });
  };

  TableformatDate(input: string): string {
    const date = new Date(input);
    const options: Intl.DateTimeFormatOptions = {
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
    };
    return date.toLocaleDateString('en-US', options).replace(/\//g, '/');
  }

  TableformatTime(input: string): string {
    const date = new Date(input);
    const options: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    };
    return date.toLocaleTimeString('en-US', options);
  }

  // Function to transform and sort data
  transformDataList(inputList: any[]): any[] {
    const filteredInputList = inputList.filter(
      (item) => item.DateTime !== undefined
    );
    const groupedData = this.groupByDate(filteredInputList);

    return Object.keys(groupedData)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime()) // Sort by date
      .map((date) => ({
        date: this.formatDate(new Date(date)),
        details: this.sortByTime(
          groupedData[date].map((entry) => ({
            time: this.formatTime(new Date(entry.DateTime)),
            location: entry.Location || '', // Handle optional location
            status: entry.status,
          }))
        ),
      }));
  }

  groupByDate(inputList: any[]): { [key: string]: any[] } {
    return inputList.reduce((acc, item) => {
      if (!this.isISO8601Format(item.DateTime)) {
        item.DateTime = this.convertToISO8601(item.DateTime);
      }
      const dateKey = new Date(item.DateTime).toISOString().split('T')[0]; // Group by date in YYYY-MM-DD format
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(item);
      return acc;
    }, {} as { [key: string]: any[] });
  }

  convertTo24HourTime(time: string): Date {
    const [timePart, period] = time.split(' ');
    let [hours, minutes] = timePart.split(':').map(Number);

    if (period === 'PM' && hours !== 12) {
      hours += 12;
    }
    if (period === 'AM' && hours === 12) {
      hours = 0;
    }

    return new Date(1970, 0, 1, hours, minutes);
  }

  sortByTime(details: any[]): any[] {
    return details.sort((a, b) => {
      const timeA = this.convertTo24HourTime(a.time);
      const timeB = this.convertTo24HourTime(b.time);
      return timeA.getTime() - timeB.getTime();
    });
  }

  isISO8601Format(dateStr) {
    // Regular expression to check for ISO 8601 format
    const iso8601Pattern =
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+\-]\d{2}:\d{2})$/;
    return iso8601Pattern.test(dateStr);
  }

  convertToISO8601(dateStr) {
    // Parse the date and time string
    const [datePart, timePart, period] = dateStr.split(/[\s:]+/);
    const [month, day, year] = datePart.split('/').map(Number);
    const [hours, minutes] = [parseInt(timePart, 10), parseInt(timePart, 10)];

    // Adjust hours for AM/PM
    let hour24 = hours;
    if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }

    // Create a Date object
    const date = new Date(year, month - 1, day, hour24, minutes);

    // Convert to ISO string
    let isoString = date.toISOString();

    // Adjust to local time zone offset (replace with actual timezone if known)
    const offset = new Date().getTimezoneOffset() * -1;
    const offsetHours = String(Math.floor(offset / 60)).padStart(2, '0');
    const offsetMinutes = String(offset % 60).padStart(2, '0');
    const offsetSign = offset >= 0 ? '+' : '-';

    // Format ISO 8601 with timezone offset
    isoString = isoString.replace(
      'Z',
      `${offsetSign}${offsetHours}:${offsetMinutes}`
    );

    return isoString;
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }

  closeSidebar() {
    this.displaySidebar = false;
    this.showSidebarOverlay=false;
    // this.zIndexService.setZIndex(false);
    setTimeout(() => {
      this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
    }, 1500); // 1500 milliseconds = 1.5 seconds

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
    this.zIndexService.setZIndex(false);
  }
  safePdfUrl: SafeResourceUrl | null = null; 
  
  applyFilter() {
      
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
          if (details?.HeaderInfo?.Status === 'Open') {
            details.items = this.generateOpenItems(details);
            details.isOpenStatus = true;
          } else {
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
      this.applyFilter();
      this.loadAllDataFlag = true;
    }
    else if (!status && this.loadAllDataFlag) {
      this.selectedStatus = null;
      this.applyFilter();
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