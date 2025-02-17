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
import * as XLSX from 'xlsx';
import { LoadingService } from '../services/loading-service.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { ShipNowService } from '../services/ship-now/ship-now.service';
import { lastValueFrom } from 'rxjs';
import { DomSanitizer } from '@angular/platform-browser';
import { CookieService } from 'ngx-cookie-service';

(pdfMake as any).vfs = pdfFonts.pdfMake?.vfs;
interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-batch-shipping',
  templateUrl: './batch-shipping.component.html',
  styleUrl: './batch-shipping.component.scss'
})
export class BatchShippingComponent {

  @ViewChild('fileUploadInput') fileUploadInput: any;
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  @ViewChild('ot') overlayPanel: OverlayPanel;
  first = 0;
  rows = 50;
  isDataLoaded: boolean = false;
  passingid: any = '';
  shipRequests: any = [];
  selectedShipRequest: any[] = [];
  items: any[] = [];
  totalRecords = 0;
  batchShipment : boolean = false;
  locationName: any;
  Carrier: any;
  shipFromDate: any;
  shipToDate: any;
  costCenter: any;
  user: any;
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
  moreItems: any = [];
  travelHistory: any;
  selectedShippingStatusData: any;
  selectedCarrierType: string;

  lastDate: string | null = null;
  useAlternateColor: boolean = false;
  colorCache: { [key: string]: string } = {};
  footerlenght: any = '';
  pdfserviceName: any = '';
  columns = [
    {
      header: 'Batch ID',
      fieldName: 'HeaderInfo.BatchID',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Batch Description',
      fieldName: 'HeaderInfo.batchDescription',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Batch-Request ID',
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
      header: 'RF ID',
      fieldName: 'HeaderInfo.Rfid',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Updated',
      fieldName: 'HeaderInfo.updated',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'boolean',
    },
    {
      header: 'Shipmentwork flow',
      fieldName: 'Notes',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'boolean',
    },
  ];
  progressDetails: any = {
    pageTitle: 'Batch Shipping',
    buttonTitle: 'Create Batch',
    isButtonAvl: true,
  };
  isProgressDataAvl: boolean = false;

  postColumns: any[] = [];
  mandatoryColumns = [
    'Batch ID',
    'Batch Description',
    'Batch-Request ID',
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
  ConfigKey = 'batchship';
  loadAllTackStatusFlag: boolean;
  displayTrackStatusArray: any;
  carrierServices: any;

  constructor(
    private router: Router,
    private xfservice: ERPSHIPService,
    private cdr: ChangeDetectorRef,
    private rowDataService: ShipRequestToShipNowService,
    private columnConfigService: ColumnConfigService,
    private messageService: MessageService,
    private storageService: StorageService,
    private userContext: UserDataService,
    private cd: ChangeDetectorRef,
    private datePipe: DatePipe,
    private zIndexService: ZIndexService,
    private userdata:UserDataService,
    private loaderService : LoadingService,
    private ShipNowService:ShipNowService,
    private sanitizer:DomSanitizer,
    private shipNowService : ShipNowService,
    private cookieService: CookieService,

  ) {
    let data = this.userContext.getDecryptedCookie('usercontext');
    this.userId = data.body.user_id;
    this.xfservice.processAuth().subscribe(
      (data) => {},
      (error) => {
        console.log('No token found');
        this.router.navigate(['']);
      }
    );
  }
  viewShipRequest(shipRequest) {
    this.router.navigate(['/home/shiprequestmodal', 'View-' + shipRequest.id]);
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
    this.router.navigate(['/home/shiprequestmodal', shipRequest.id]);
    throw new Error('Method not implemented.');
  }
  status(shipRequest) {
    throw new Error('Method not implemented.');
  }
  copy(shipRequest) {
    this.router.navigate(['/home/shiprequestmodal', 'COPY-' + shipRequest.id]);
  }
  delete(shipRequest) {
    console.log('delete functionality ');
  }
  print(shipRequest) {
    //console.log('Shiprequest_log: ' + JSON.stringify(shipRequest));
    const serviceCodeToMatch = shipRequest.CarrierDetails.ServiceName;
    // Find the matching service based on ServiceCode
    const matchedService = this.carrierServices.find(
      (service) => service.ServiceCode === serviceCodeToMatch
    );

    if (matchedService) {
      this.pdfserviceName = matchedService.ServiceName;
    }
    this.generatePDF(shipRequest);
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
    } catch {}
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
          margin: [0, 30, 0, 20], // Margin around the table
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
                { text: 'Billing Information:', margin: [0, 10, 0, 0] },
              ],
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
          margin: [0, this.footerlenght, 0, 10], // Adds some margin around the line for spacing
        },
        {
          text: 'Copyright ©2025 eshipjet.ai, Inc. All rights reserved.',
          alignment: 'center',
          margin: [0, -5, 0, 0],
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
  /////////////////////////////////////////////
  ship(shipRequest) {
    console.log('issue', shipRequest);
    this.rowDataService.setData(shipRequest.HeaderInfo.DocumentNumber);
    this.rowDataService.setFromURLData('shiprequest');
    this.rowDataService.setShipFromData(shipRequest);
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
        label: 'Print',
        command: () => {
          this.print(shipRequest);
        },
      },
    ];
  };
  isImageDialogVisible : boolean = false;
  previewUrl :any;
  shippingDocuments : any;
  showLabel(shipRequest)
  {
   console.log(shipRequest.shippingDocuments);
   this.zIndexService.setZIndex(true);
   // let getLabel = shipRequest.shippingDocuments.filter(x => x.contentType === 'LABEL' ||  x.contentType === 'Label')[0];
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
  //  console.log(getLabel);
  //  this.isImageDialogVisible = true;
  //  this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`data:application/pdf;base64,${getLabel.encodedLabel}`); // Assuming base64 encoding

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
  downloadTemplate() {
    const link = document.createElement('a');
    link.href = 'assets/templates/BatchShipment.xlsx'; // Update the path to your template file
    link.download = 'BatchShipment.xlsx';
    link.click();
}

  onImageDialogHide()
  {
    this.isImageDialogVisible = false;
  }

  generateItems = (shipRequest) => {
    // this.cdr.detectChanges();
    return [
      {
        label: 'View Label',
        command: () => {
          this.showLabel(shipRequest);
        },
      },
      {
        label: 'Print',
        command: () => {
          this.print(shipRequest);
        },
      },
      {
        label: 'Copy',
        command: () => {
          this.copy(shipRequest);
        },
      },
    ];
  };
  columnConfig: any;
  userId: string;
  countVisibleTrue: number = 0;
  locationData: any;
  openRecordsCount;
  cancelledRecordsCount;
  shippedRecordsCount;
  documentCountList: any;

  locationMasterData:any;
  statusOptions:any;
  carrierOptions:any;
  locationOptions:any;
  selectedLocation:any;
  selectedStatus:any;
  selectedCountry:any;
  selectedCarrier:any;
  filters:any={};
  selectedCostCenter:any;
  costCenterOptions:any;
  // updateFilterOptions = (data)=>{
  //     this.locationMasterData = data;
  //     this.statusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
  //     const requiredStatuses = [
  //       "Shipped",
  //       "In-Transit",
  //       "Delivered",
  //       "Cancelled"
  //     ];
  //     this.statusOptions = [{ id: null, description: 'Select' },...this.statusOptions.filter(status => 
  //       requiredStatuses.includes(status.description)
  //     )];
  //     this.carrierOptions = [{ id: null, CarrierName: 'Select' }, ...data?.carriers];
  //     this.locationOptions = [{ id: null, LocationName: 'Select' }, ...data?.location];
  //     this.costCenterOptions = [{label:"Select", value: null},{ label: 'Cost Center 1', value: 'costcenter1' }];
  //     this.selectedCostCenter = null;
  //     // this.serviceNames = [{ id: null, name: 'Select' }, ...data?.carrierservices];
  //     this.selectedLocation = data?.xLocationId;
  //     // Set the default date to be one week back from today
  //   const currentDate = new Date();
  //   const oneWeekBack = new Date();
  //   oneWeekBack.setDate(currentDate.getDate() - 6);

  //   this.filters['shipDateFrom'] = oneWeekBack;
  //   this.filters['shipDateTo'] = currentDate;
  //   this.selectedStatus = null;
  //   this.selectedCarrier = null;
  // }
  updateFilterOptions(data){
    // this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
    //   this.configDataBackup = data.map(iten => item.details)
    // })
          this.statusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
      const requiredStatuses = [
        "Shipped",
        "In-Transit",
        "Delivered",
        "Cancelled"
      ];
      this.statusOptions = [{ id: null, description: 'Select' },...this.statusOptions.filter(status => 
        requiredStatuses.includes(status.description)
      )];
    this.locationMasterData = data;
    this.carrierOptions = [{ id: null, CarrierName: 'Select' }, ...data?.carrierconfiguration];
    // this.orderTypeOptions = [{ id: null, Name: 'Select' }, ...data?.ordertypes];
    // this.erpOptions = [{ id: null, Name: 'Select' }, ...data?.erp]
    // this.countryList = [{ code: null, name: 'Select' }, ...data?.countrylist];
  }
  updateCarrierOptions(locationId: number): void {
    // Filter the carrier options based on the selected location
    this.carrierOptions = [
      { id: null, CarrierName: 'Select' },
      ...this.locationMasterData?.carriers.filter((item) => item.LocationId === locationId)
    ];

    // Clear the selected carrier
    this.selectedCarrier = null;

    if(locationId === null){
      this.selectedLocation = null;
    }
  }
  defaultLocationId : any;
  onLocationChange(event: any): void {
    const selectedLocationId = event.value;
    this.updateCarrierOptions(selectedLocationId);
  }
  batchShipDetailsDropdown : any;
  shipfromLocationData : any;
  ngOnInit(): void {
    this.getLastBatchID();
    console.log(this.userId);
    this.defaultLocationId =  JSON.parse(this.cookieService.get('role'))?.LocationId;

    // this.locationData = this.storageService.getItem('data');
    // Call the service method to post the column conf
    // this.xfservice.getLocationMasterData().subscribe((data) => {
    //   this.updateFilterOptions(data);
     
    // });

    const payload = {
      "locationid": this.defaultLocationId,
      "formname": "profile",
      "type":"modules",
      "defaultmodules": [
        "location",
        "ordertypes",
        "erp",
        "countrylist",
        "shipmentstatuses",
        "carrierconfiguration",
      ]
    }

    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
        console.log(data);
        this.updateFilterOptions(data);
        this.progressDetails.shipmentState = data.shipmentstatuses;
        this.isProgressDataAvl = true;
        this.locationData = data;
        this.carrierServices = data?.carrierconfiguration?.flatMap(item => item.carrierServices);
        let limit = 50;
        let page = 50;
        this.locationData.carrierconfiguration.forEach(item=>
          {
            this.carrierAccounts.push({
                  "LocationId": item?.LocationId,
                  "CarrierName": item?.CarrierName,
                  "RateShop": item?.RateShop,
                  "Account": item?.Account || '',
                  "UserId": item?.UserId || '',
                  "Password": item?.Password || '',
                  "AccessKey": item?.AccessKey || '',
                  "IsActive": true,
                  "id":''
              })
              // item.carrierServices.forEach(service=>{
              //   service.CarrierName=item?.CarrierName
              // });
           // this.carrierServices=[...this.carrierServices,...item.carrierServices.filter(service=>service.IsActive)]
          }
          )

          let locationData =   this.locationData.location.filter(x => x.LocationId === this.locationData.xLocationId)
          if(locationData != undefined)
          {
            this.shipfromLocationData = locationData?.[0];
            console.log("this.locationData",this.shipfromLocationData);

          }
          console.log("this.carrierAccounts",this.carrierAccounts);
        if (this.locationData != undefined) {
         this.getDropdownData();
        }
    })
  }


  getDropdownData()
  {
    this.xfservice
    .getBatchShipmentDropdown()
    .subscribe((data: any) => {
    if(data.responseCode === 1000)
    {
      this.batchShipDetailsDropdown = data.results;
      //this.selectedBatchID = this.batchShipDetailsDropdown[0];
    //  console.log(" this.selectedBatchID ", this.selectedBatchID )
     // this.getBatchshipmentDatabasedonID( this.selectedBatchID);
    }
       // Filter out records that do not have a BatchID in HeaderInfo

    });
  }

  getUpdatedDropdownData()
  {
    this.xfservice
    .getBatchShipmentDropdown()
    .subscribe((data: any) => {
    if(data.responseCode === 1000)
    {
      this.batchShipDetailsDropdown = data.results;
      //this.selectedBatchID = this.batchShipDetailsDropdown[0];
    //  console.log(" this.selectedBatchID ", this.selectedBatchID )
    if (this.selectedBatchID) {
      console.log("this.selectedBatchID",this.selectedBatchID);
      this.getBatchshipmentDatabasedonID(this.selectedBatchID);
      // this.selectedBatchID =  this.selectedBatchID.value;
    }
    }
       // Filter out records that do not have a BatchID in HeaderInfo

    });
  }

  getBatchshipmentDatabasedonID(batchid : any)
  {
    // console.log(this.batchId,"this.batchId");
    // console.log(this.selectedBatchID,"this.selectedBatchID");

    this.shipRequests = [];
    this.filteredShipRequests = [];
    // if(this.selectedBatchID === undefined || this.selectedBatchID === '')
    // {
    //   this.selectedBatchID = this.batchId;
    // }
    // else
    // {
    //   this.selectedBatchID =this.selectedBatchID.value;
    // }
    this.xfservice
    .getBatchShippingByID(batchid)
    .subscribe((data: any) => {
    if(data.responseCode === 1000)
    {
      const validData = data.results.filter((item: any) => {
        const details = item.details;
        return (
          details &&
          Object.keys(details).length > 1 && // Ensure 'details' has more than just 'id'
          details.HeaderInfo?.BatchID // Ensure BatchID exists in HeaderInfo
        );
      });
              let openCount = 0;
              let shippedCount = 0;
              let cancelledCount = 0;
  
              validData.forEach((item: any) => {
                const details = item.details;
  
                // Handling Status and Open/Close logic
                if (details?.HeaderInfo?.Status === 'Open') {
                  details.items = this.generateOpenItems(details);
                  details.isOpenStatus = true;
                  openCount++; // Increment openCount if status is 'Open'
                } else if (details?.HeaderInfo?.Status === 'Shipped') {
                  details.items = this.generateItems(details);
                  details.isOpenStatus = false;
                  shippedCount++; // Increment shippedCount if status is 'Shipped'
                } else if (details?.HeaderInfo?.Status === 'Cancelled') {
                  details.items = this.generateItems(details);
                  details.isOpenStatus = false;
                  cancelledCount++; // Increment shippedCount if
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
                  const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
                  console.log("serviceCodeToMatch",serviceCodeToMatch);
                  console.log("this.locationData?.carrierconfiguration",this.carrierServices);
  
                  // Find the matching service based on ServiceCode
                  const matchedService = this.carrierServices.find(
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
              // Create a Set to keep track of unique BatchIDs and Descriptions
              const batchInfoMap = new Map<string, string>();
  
              this.shipRequests.forEach(record => {
                const batchID = record.HeaderInfo.BatchID;
                const batchDescription = record.HeaderInfo.batchDescription;
  
                // Add only unique BatchIDs with their description
                if (!batchInfoMap.has(batchID)) {
                  batchInfoMap.set(batchID, batchDescription);
                }
              });
             this.filteredShipRequests = this.shipRequests;
             console.log(" this.filteredShipRequests", this.filteredShipRequests);

             this.cdr.detectChanges();
              // Convert the Map into an array to use as dropdown options
              // this.batchShipDetailsDropdown = Array.from(batchInfoMap).map(([batchID, batchDescription]) => {
              //   return {
              //     label: `${batchID} - ${batchDescription}`,
              //     value: batchID
              //   };
              // });
              // console.log(this.batchShipDetailsDropdown);
              //this.selectedBatchID = this.batchShipDetailsDropdown?.[0]?.value; // Select the first BatchID by default
          // this.onBatchSelect({ value: this.selectedBatchID }); // Call the method to filter based on this selection
              this.totalRecords = validData.length;
              this.openRecordsCount = openCount; // Add this property to track open count
              this.shippedRecordsCount = shippedCount;
              this.cancelledRecordsCount = cancelledCount; // Add this property to track shipped count
              this.isDataLoaded = true;
                    this.documentCountList = {
        totalRecords: this.totalRecords || 0,
        openRecords: this.openRecordsCount || 0,
        shippedRecords: this.shippedRecordsCount || 0,
        cancelledRecords: this.cancelledRecordsCount || 0,
      };
    }
       // Filter out records that do not have a BatchID in HeaderInfo

    });
   
  }

//   updateDataonSave()
//   {
//     this.shipRequests = [];
//     this.xfservice
//     .getxFormRecordsByFromName('ShipRequest')
//     .subscribe((data: any) => {
//        // Filter out records that do not have a BatchID in HeaderInfo
// const validData = data.filter((item: any) => {
// const details = item.details;
// return (
//   details &&
//   Object.keys(details).length > 1 && // Ensure 'details' has more than just 'id'
//   details.HeaderInfo?.BatchID // Ensure BatchID exists in HeaderInfo
// );
// });

//       // data.sort((a, b) => b.id - a.id);
//       // const validData = data.filter((item: any) => {
//       //   const details = item.details;
//       //   return details && Object.keys(details).length > 1; // Ensures 'details' contains more than just 'id'
//       // });
//       // Initialize counters
//       let openCount = 0;
//       let shippedCount = 0;
//       let cancelledCount = 0;

//       validData.forEach((item: any) => {
//         const details = item.details;

//         // Handling Status and Open/Close logic
//         if (details?.HeaderInfo?.Status === 'Open') {
//           details.items = this.generateOpenItems(details);
//           details.isOpenStatus = true;
//           openCount++; // Increment openCount if status is 'Open'
//         } else if (details?.HeaderInfo?.Status === 'Shipped') {
//           details.items = this.generateItems(details);
//           details.isOpenStatus = false;
//           shippedCount++; // Increment shippedCount if status is 'Shipped'
//         } else if (details?.HeaderInfo?.Status === 'Cancelled') {
//           details.items = this.generateItems(details);
//           details.isOpenStatus = false;
//           cancelledCount++; // Increment shippedCount if
//         } else {
//           details.items = this.generateItems(details);
//           details.isOpenStatus = false;
//         }

//         if (details?.Packages && details?.Packages.length > 0) {
//           // Loop through all packages to find the tracking number
//           const trackingNumber = details.Packages.find(
//             (pkg) => pkg.TrackingNumber
//           )?.TrackingNumber;
//           details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
//         }

//         if (details?.CarrierDetails) {
//           // Assuming details contains a ServiceCode you want to match dynamically
//           const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
//           // Find the matching service based on ServiceCode
//           const matchedService = this.locationData?.carrierservices.find(
//             (service) => service.ServiceCode === serviceCodeToMatch
//           );

//           if (matchedService) {
//             const serviceName = matchedService.ServiceName;
//             // Push the details with the matched service name
//             this.shipRequests.push({
//               ...details,
//               TrackingNumber: details?.TrackingNumber,
//               ServiceName: serviceName, // push the dynamically found ServiceName
//             });
//           } else {
//             this.shipRequests.push({
//               ...details,
//               TrackingNumber: details?.TrackingNumber,
//               ServiceName: details?.CarrierDetails.ServiceName, // push the dynamically found ServiceName
//             });
//           }
//         }
//       });
//       // Create a Set to keep track of unique BatchIDs and Descriptions
//       const batchInfoMap = new Map<string, string>();

//       this.shipRequests.forEach(record => {
//         const batchID = record.HeaderInfo.BatchID;
//         const batchDescription = record.HeaderInfo.batchDescription;

//         // Add only unique BatchIDs with their description
//         if (!batchInfoMap.has(batchID)) {
//           batchInfoMap.set(batchID, batchDescription);
//         }
//       });

//       // Convert the Map into an array to use as dropdown options
//       this.batchShipDetailsDropdown = Array.from(batchInfoMap).map(([batchID, batchDescription]) => {
//         return {
//           label: `${batchID} - ${batchDescription}`,
//           value: batchID
//         };
//       });
//       // const batchIds = this.shipRequests.map(item => item.HeaderInfo.BatchID);  // Extract batch IDs
//       // this.batchShipDetailsDropdown = Array.from(new Set(batchIds)); // Remove duplicates
//       // this.batchShipDetailsDropdown = this.shipRequests;
//       // Store the counts in variables or use them as needed
//       console.log(this.batchShipDetailsDropdown);
//       this.selectedBatchID = this.selectedBatchID; // Select the first BatchID by default
//       console.log("selectedBatchID",this.selectedBatchID);

//  //this.onBatchSelect({ value: this.selectedBatchID }); // Call the method to filter based on this selection
//   this.getLastBatchID();
//       // this.totalRecords = validData.length;
//       // this.openRecordsCount = openCount; // Add this property to track open count
//       // this.shippedRecordsCount = shippedCount;
//       // this.cancelledRecordsCount = cancelledCount; // Add this property to track shipped count
//       // this.documentCountList = {
//       //   totalRecords: this.totalRecords || 0,
//       //   openRecords: this.openRecordsCount || 0,
//       //   shippedRecords: this.shippedRecordsCount || 0,
//       //   cancelledRecords: this.cancelledRecordsCount || 0,
//       // };
//       this.isDataLoaded = true;
//     });
//   }

  showSelectedRecords(): void {
    alert(this.selectedShipRequest.length);
  }

  openNewShipRequest(): void {
    this.router.navigate(['/home/shipRequest']);
  }

  editShipRequest(data: any): void {}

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
    console.log();
    this.batchShipment = true;
    //this.router.navigate(['/home/shiprequestmodal']);
  }

  trackingSteps = [
    { status: 'Cancelled', image: 'assets/images/statusProgress.png' }, // Arrow images for each status
    { status: 'Delivered', image: 'assets/images/statusProgress.png' },
    { status: 'In-Transit', image: 'assets/images/statusProgress.png' },
    { status: 'Shipped', image: 'assets/images/statusProgress.png' },
  ];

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
          this.displayTrackStatusArray=this.loadTableData('minus');
          if (this.selectedShippingStatusData.length > 0) {
            //
            Promise.resolve(
              formatTrackingData(this.selectedShippingStatusData)
            ).then((x) => {
              this.travelHistory = x;
              this.cd.markForCheck();
            });
          }
          this.displaySidebar = true;
        },
        error: (err) => {
          console.error('Error fetching shipping status:', err);
        },
      });
  };

  closeSidebar()
  {
    this.displaySidebar = false;
    this.batchShipment = false;
    // this.zIndexService.setZIndex(false);
    setTimeout(() => {
      this.zIndexService.setZIndex(false); // Reset to 999 and fixed position
  }, 1500); // 1500 milliseconds = 1.5 seconds

  }
  batchId: string = '';
  description: string = '';
  batchSource: string = '';
  onFileUpload(event: any) {
    // Handle file upload logic here
    console.log('File uploaded', event);
  }

  finishImport() {
    // Clear previous error messages or flags if necessary
    this.messageService.clear();

    if (!this.description || this.description.trim() === '') {
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Batch Shipment',
        detail: 'Please enter the Batch description.',
      });
      return;
    }

    // Validate File Upload (batchShipDetails)
    if (!this.batchShipDetails || this.batchShipDetails.length === 0) {
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Batch Shipment',
        detail: 'Please upload the file.',
      });
      return;
    }

    // If all validations pass, proceed with saving the shipment details
    this.SaveBatchShipment('save', this.batchShipDetails);

    // Close the batch shipment modal and refresh the component


  }
  
  
loadTableData(value){
  if(value=='plus'){
    this.loadAllTackStatusFlag=true;
    this.displayTrackStatusArray=this.filterEventData;
  }
  else{
    this.loadAllTackStatusFlag=false;
    this.displayTrackStatusArray=this.getLatestRecords(this.filterEventData);
  }

  return this.displayTrackStatusArray;
}

getLatestRecords(data) {
  return data.map(function(entry) {
      const allSameTime = entry.details.every(function(detail) {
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
          const latestDetail = entry.details.reduce(function(latest, current) {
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
onFileSelected(event: any) {
  const fileInput = event.target;
  let file = fileInput.files[0];

  if (file) {
    this.readExcelFile(file);
  }

  // Reset the file input to allow the same file to be selected again
  fileInput.value = ''; 
}
userDetails:any;
batchShipDetails : any;
expectedHeaders = [
  "REQUESTNO",
  "SHIPDATE",
  "SHIPTOCOMPANY",
  "SHIPTOCONTACT",
  "SHIPTOADDRESSLINE1",
  "SHIPTOADDRESSLINE2",
  "SHIPTOCITY",
  "SHIPTOSTATE",
  "SHIPTOCOUNTRY",
  "SHIPTOZIPCODE",
  "SHIPTOPHONE",
  "SHIPTOEMAIL",
  "CARRIER",
  "SERVICE",
  "TOTALWEIGHT",
  "SHIPMENTTYPE",
  "DIMENSIONS",
  "MATERIALID",
  "HTSCODE",
  "DESCRIPTION",
  "COUNTRYOFORIGIN",
  "WEIGHT",
  "LTLCLASS",
  "NMFCNO",
  "NOOFBOXES",
  "WEIGHTUNIT",
  "QTY",
  "QTYUNIT",
  "UNITVALUE",
  "ECCN",
  "ITNNUMBER",
  "FREIGHTCURRENCY"
];

ErrorfromExcel : boolean = false;
errorMessage : any;
readExcelFile(file: File) {
  const reader = new FileReader();
  reader.onload = (e: any) => {
    const binaryStr = e.target.result;
    const workbook = XLSX.read(binaryStr, { type: 'binary' });

    // Assuming you want to read the first sheet
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    // Map the data to a structured JSON format
    if (jsonData.length > 0) {
      const headers: any = jsonData[0]; // The first row contains the headers

      // Compare headers with expected headers
      const missingHeaders = this.expectedHeaders.filter(expected => !headers.includes(expected));
      const extraHeaders = headers.filter(header => !this.expectedHeaders.includes(header));

      if (missingHeaders.length > 0 || extraHeaders.length > 0) {
        this.ErrorfromExcel = true;
        console.error('Header mismatch found!');
        if (missingHeaders.length > 0) {
          console.error('Missing headers:', missingHeaders.join(', '));
          this.ErrorfromExcel = true;
        }
        if (extraHeaders.length > 0) {
          console.error('Unexpected headers:', extraHeaders.join(', '));
        }
         this.errorMessage = `Header mismatch found! \n\n Missing headers: ${missingHeaders.join(', ')} \n\n Unexpected headers: ${extraHeaders.join(', ')}`
        throw new Error('Header mismatch found! Please make sure the Excel file contains the correct headers.');
      }

      const rows = jsonData.slice(1); // The rest are data rows
      
      const structuredData = rows.map(row => {
        const rowData: { [key: string]: any } = {};
        headers.forEach((header: string, index: number) => {
          rowData[header] = row[index]; // Map header to row value
        });
        return rowData;
      });

      this.userDetails = this.userdata.getDecryptedCookie('userdetails');
      console.log(this.userDetails);
      console.log('Structured JSON Data:', structuredData);
      
      let payload = structuredData.map(element => {
        return this.formatJsonPayload(element); // Assuming formatJsonPayload returns a value
      });
      console.log(payload);
      this.batchShipDetails = payload;
      this.ErrorfromExcel = false;

    } else {
      console.error('No data found in the Excel file.');
    }
  };

  reader.readAsBinaryString(file);
}
carrierAccounts: any[] = [];

formatJsonPayload(sourceData: any): any {
  const currentDate = new Date();
  const formattedDate = currentDate.toISOString(); // Format to ISO string


  const carrier = this.carrierAccounts.find(service => service.CarrierName === sourceData.CARRIER);
  console.log(carrier);

  const payload = {
      HeaderInfo: {
          FeederSystem: "Manual",
          DocumentNumber: `${this.batchId}-${sourceData.REQUESTNO}`,
          DocumentType: "Delivery Order",
          ShipDate: formattedDate, // Use the SHIPDATE from the source
          ShipmentType: sourceData.SHIPMENTTYPE,
          CreatedDate: formattedDate,
          category: "",
          Location: this.selectedLocation,
          Status: "Open",
          CreatedUser:this.userId,
          sourceFrom: "Batch",
          BatchID : this.batchId,
          batchDescription : this.description
      },
      Shipper: {
        COMPANY: this.shipfromLocationData.LocationName,
        CONTACT: `${this.shipfromLocationData.FirstName} ${this.shipfromLocationData.LastName} || ''`, // From userDetails
        ADDRESS_LINE1: this.shipfromLocationData.AddressLine1 || '', // From userDetails
        ADDRESS_LINE2: this.shipfromLocationData.AddressLine2 || '', // From userDetails
        ADDRESS_LINE3: "",
        CITY: this.shipfromLocationData.City  || '', // From userDetails
        STATE: this.shipfromLocationData.State  || '', // From userDetails
        ZIPCODE: this.shipfromLocationData.ZipCode  || '', // From userDetails
        COUNTRY: this.shipfromLocationData.Country  || '', // From userDetails
        PHONE: this.shipfromLocationData.Phone.trim()  || '', // From userDetails, trimming whitespace
        EMAIL: this.shipfromLocationData.Email || '' // From userDetails
    },
      ShipTo: {
          COMPANY: sourceData.SHIPTOCOMPANY, // From source
          CONTACT: sourceData.SHIPTOCONTACT, // From source
          ADDRESS_LINE1: sourceData.SHIPTOADDRESSLINE1, // From source
          ADDRESS_LINE2: sourceData.SHIPTOADDRESSLINE2, // From source
          CITY: sourceData.SHIPTOCITY, // From source
          STATE: sourceData.SHIPTOSTATE, // From source
          ZIPCODE: sourceData?.SHIPTOZIPCODE.toString(), // From source, converted to string
          COUNTRY: sourceData.SHIPTOCOUNTRY, // From source
          PHONE: sourceData.SHIPTOPHONE, // From source
          EMAIL: sourceData.SHIPTOEMAIL, // From source
          IsActive: true,
          id: 23 // Assuming this is a static ID
      },
      ShipFrom: {
        COMPANY: this.shipfromLocationData.LocationName,
        CONTACT: `${this.shipfromLocationData.FirstName} ${this.shipfromLocationData.LastName}`, // From userDetails
        ADDRESS_LINE1: this.shipfromLocationData.AddressLine1  || '', // From userDetails
        ADDRESS_LINE2: this.shipfromLocationData.AddressLine2  || '', // From userDetails
        ADDRESS_LINE3: "",
        CITY: this.shipfromLocationData.City  || '', // From userDetails
        STATE: this.shipfromLocationData.State  || '', // From userDetails
        ZIPCODE: this.shipfromLocationData.ZipCode  || '', // From userDetails
        COUNTRY: this.shipfromLocationData.Country  || '', // From userDetails
        PHONE: this.shipfromLocationData.Phone.trim()  || '', // From userDetails, trimming whitespace
        EMAIL: this.userId  || '' // From userDetails
    },
      SoldTo: {
          COMPANY: "",
          CONTACT: "",
          ADDRESS_LINE1: "",
          ADDRESS_LINE2: "",
          ADDRESS_LINE3: "",
          CITY: "",
          STATE: "",
          ZIPCODE: "",
          COUNTRY: "",
          PHONE: "",
          EMAIL: ""
      },
      CarrierDetails: {
        Carrier: sourceData.CARRIER, // From source
        ServiceName: sourceData.SERVICE, // From source
        PaymentType: "Sender",
        ShippingAccount: carrier?.Account || "", // From carrierService
        BillingAccount: "",
        BillingCountry: "",
        BillingZipCode: "",
        Reference1: "",
        Reference2: "",
        Reference3: "",
        Reference4: "",
        Note: "",
        UserId: carrier?.UserId || "", // From carrierService
        Password: carrier?.Password || "", // From carrierService
        AccessKey: carrier?.AccessKey || null // From carrierService
    },
      Items: [
          {
              ItemNo: sourceData.MATERIALID, // Static; modify based on source
              ProductNo: sourceData.MATERIALID, // Static; modify based on source
              Description: sourceData.DESCRIPTION, // From source
              Quantity: sourceData.QTY, // From source, converted to string
              UnitCost: sourceData.UNITVALUE, // From source, converted to string
              UnitWeight: sourceData.WEIGHT, // From source, converted to string
              Dimension: sourceData.DIMENSIONS, // From source
              HTSCode: sourceData.HTSCODE, // From source, converted to string
              epc: "", // Assuming static; modify as needed
              IsActive: true,
          }
      ],
      Packages: [],
      ShipmentLevelServices: {},
      InternationalDetails: {}
  };

  return payload;
}

Save(type:any,data:any): void {
  // const isValid = this.validateProducts();
  if (this.validateForm(data)) {
    // this.batchShipDetails.Items = this.products.filter(
    //   (product) => product.ProductNo
    // );
    // this.batchShipDetails.HeaderInfo.Status = 'Open';
    // this.batchShipDetails.HeaderInfo.CreatedUser = this.userContext.body.user_id;
    if(type === 'save')
      this.xfservice.saveShipRequest(data).subscribe(
        {
          next: (response) => {
          
            this.triggerMail(response.DocumentNumber);
            if (response.id) {
              this.batchShipDetails = [];
              this.ngOnInit();
              // this.activeTabIndex = 1;
              // this.closeShipScreen();
            }else{
            this.warningPopup.showWarning('failed to save');
            }
            
            
          },
          error: (err) => {
            this.warningPopup.showWarning('failed to save');
          
          },
          });
  }
}

SaveBatchShipment(type:any,data:any){

        this.xfservice.SaveBatchShipment(data).subscribe(
          {
            next: (response) => {
            //  this.triggerMail(response.DocumentNumber);
              if (response) {
                this.batchShipDetails = [];
                this.batchShipment = false;
                this.description = '';
                this.selectedBatchID = this.batchId;
                console.log("this.selectedBatchID ",this.selectedBatchID );
                this.getUpdatedDropdownData();
              //  this.getBatchshipmentDatabasedonID(this.batchId);
                // this.activeTabIndex = 1;
                // this.closeShipScreen();
              }else{
              this.warningPopup.showWarning('failed to save');
              }
              
              
            },
            error: (err) => {
              this.warningPopup.showWarning('failed to save');
            
            },
            });
    
}

validateForm(data) {
  if (!data.HeaderInfo.DocumentType) {
    this.showError('Order Type is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.CONTACT) {
    this.showError('Ship From Contact Name is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.COMPANY) {
    this.showError('Ship From Company Name is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
 
  if (!data.ShipFrom.ADDRESS_LINE1) {
    this.showError('Ship From Address Line 1 is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.ADDRESS_LINE2) {
    this.showError('Ship From Address Line 2 is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.CITY) {
    this.showError('Ship From City is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.STATE) {
    this.showError('Ship From State is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.ZIPCODE) {
    this.showError('Ship From Zip Code is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.COUNTRY) {
    this.showError('Ship From Country is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.PHONE) {
    this.showError('Ship From Phone is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipFrom.EMAIL) {
    this.showError('Ship From Email is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.CONTACT) {
    this.showError('Ship To Contact Name is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.COMPANY) {
    this.showError('Ship To Company Name is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  
  if (!data.ShipTo.ADDRESS_LINE1) {
    this.showError('Ship To Address Line 1 is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.ADDRESS_LINE2) {
    this.showError('Ship To Address Line 2 is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.CITY) {
    this.showError('Ship To City is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.STATE) {
    this.showError('Ship To State is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.ZIPCODE) {
    this.showError('Ship To Zip Code is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.COUNTRY) {
    this.showError('Ship To Country is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.PHONE) {
    this.showError('Ship To Phone is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.ShipTo.EMAIL) {
    this.showError('Ship To Email is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.CarrierDetails.Carrier) {
    this.showError('Ship Method is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  if (!data.CarrierDetails.ServiceName) {
    this.showError('Service Name is required.');
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    return false;
  }
  // If all fields are valid
  // let isValid = this.validateProducts();
  // if (!isValid) {
  //   return false;
  // }
  // this.showSuccess('All fields are valid.');
  return true;
}

triggerMail(DocumentNumber){
  let email=this.batchShipDetails.ShipTo.EMAIL;
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  let emailValid = emailPattern.test(email)
  let payload = {
  "locationid": this.selectedLocation,
  "toemail":[
      {
          "email":email
      }
  ],
  "emailtype":"shiprequest",
  "name":this.batchShipDetails.ShipTo.CONTACT,
  "documentNumber" : DocumentNumber,
  "fromEmail": this.batchShipDetails.ShipFrom.EMAIL,
  "fromName":this.batchShipDetails.ShipFrom.CONTACT,
  "fromPhoneNo":this.batchShipDetails.ShipFrom.PHONE  
  };

  if(emailValid){
  this.batchShipDetails.sendMail(payload).subscribe(
  {
  next: (response) => {
    
  },
  error: (err) => {
  
  },
  });
  }
}

showError(detail: string) {
  // this.messageService.add({
  //   key: 'tc',
  //   severity: 'error',
  //   summary: 'Validation Error',
  //   detail,
  // });
  this.warningPopup.showWarning(detail);
}
validateProducts(): boolean {
  let hasAtLeastOneCompleteRow = false;

  // for (const [index, product] of this.batchShipmen.entries()) {
  //   // Check if all fields in the row are filled
  //   const isRowComplete =
  //     product.ProductNo && product.Quantity && product.UnitWeight;

  //   // If all fields are filled in this row, mark as having at least one complete row
  //   if (isRowComplete) {
  //     hasAtLeastOneCompleteRow = true;
  //   }

  //   // Check if the row has partial data (some fields are filled, but not all)
  //   const hasPartialData =
  //     product.ProductNo || product.Quantity || product.UnitWeight;

  //   // If there is partial data but the row isn't fully complete, return an error
  //   if (hasPartialData && !isRowComplete) {
  //     if (!product.ProductNo) {
  //       this.showError(`ProductNo is required at row ${index + 1}.`);
  //       return false;
  //     }
  //     if (!product.Quantity) {
  //       this.showError(`Quantity is required at row ${index + 1}.`);
  //       return false;
  //     }
  //     if (!product.UnitWeight) {
  //       this.showError(`Unit Weight is required at row ${index + 1}.`);
  //       return false;
  //     }
  //   }
  // }

  // If no complete row was found, show an error
  if (!hasAtLeastOneCompleteRow) {
    this.loaderService.updateLoaderText(
      'Please wait....'
    );
    this.showError(
      'At least one row must have all required fields (Product Code,Product Description, Quantity, Unit Weight).'
    );
    return false;
  }

  // If validation passes, return true
  return true;
}
  filteredShipRequests: any[] = []; // Filtered data array
  selectedBatchID: any = ''; // To store selected BatchID
  onBatchSelect(event: any) {
     this.selectedBatchID = event.value; // Get the selected BatchID
    console.log(this.selectedBatchID);
    console.log("selectedBatchID",this.shipRequests);
    this.getBatchshipmentDatabasedonID(this.selectedBatchID);
    // Filter the shipRequests based on the selected BatchID
  //   this.filteredShipRequests = this.shipRequests.filter(item => {
  //     return item.HeaderInfo.BatchID === this.selectedBatchID;
  //   });

  //  // this.shipRequests = this.filteredShipRequests;
  //  let openCount = this.filteredShipRequests.filter(x => x.HeaderInfo?.Status === 'Open').length;
  //  let shippedCount =this.filteredShipRequests.filter(x => x.HeaderInfo?.Status === 'Shipped').length;

  //  if(openCount == 0)
  //   {
  //    this.haveOpenOrders = true;
  //    this.cdr.detectChanges();
  //   }
  //   if(openCount > 0)
  //   {
  //     this.haveOpenOrders = false;
  //     this.cdr.detectChanges();
  //   }
  //  let cancelledCount = this.filteredShipRequests.filter(x => x.HeaderInfo?.Status === 'Cancelled').length;
  //  if(openCount === 0 && shippedCount === 0 )
  //   {
  //     this.haveOpenOrders = false;
  //     this.cdr.detectChanges();
  //   }
  //  this.totalRecords = this.filteredShipRequests.length;
  //  this.openRecordsCount = openCount; // Add this property to track open count
  //  this.shippedRecordsCount = shippedCount;
  //  this.cancelledRecordsCount = cancelledCount; // Add this property to track shipped count
  //  this.documentCountList = {
  //    totalRecords: this.totalRecords || 0,
  //    openRecords: this.openRecordsCount || 0,
  //    shippedRecords: this.shippedRecordsCount || 0,
  //    cancelledRecords: this.cancelledRecordsCount || 0,
  //  };
    // Log the filtered data to verify
  }

  // Call this method when your component loads data (already in your code)
  // loadData() {
  //   this.xfservice.getxFormRecordsByFromName('ShipRequest').subscribe((data: any) => {
  //     // Your existing data processing logic (filtering, mapping, etc.)
  //     // Filter data and push to shipRequests array

  //     // Filter the shipRequests initially if needed
  //     this.filteredShipRequests = [...this.shipRequests]; // Start with all data
  //   });
  // }

  // async shipBatchNow() {
  //  // console.log(this.filteredShipRequests);
  //   const packingResponses: any = await Promise.all(
  //     this.filteredShipRequests.map(async (shipmentData) => {
  //         console.log("Packing item for shipmentData:", shipmentData);
  //         const response = await this.packAllItems(shipmentData);
  //         console.log("Response for shipmentData:", shipmentData, response);
  //         return response;
  //     })
  // );

  // // Log all packing responses
  // console.log("Packing Responses:", packingResponses);

  //   const successfulResponses:any = packingResponses.filter(res => res !== null);
  //   if (successfulResponses.length > 0) {
  //     const getError:any = successfulResponses.filter(x => x.status === "Error")
  //     const getSuccess:any = successfulResponses.filter(x => x.status === "Success")
  //     for (let i = 0; i < getSuccess.length; i++) {
  //         await this.saveShippingRespone(getSuccess[i]);
  //     }
  //     this.messageService.add({
  //       key: 'tc',
  //       severity: 'success',
  //       summary: 'Shipment',
  //       detail: 'Batch Shipment Processed Successfully',
  //     });
  //   }
    
  // }

//   async packAllItems(shipmentData) {
//     // Filter valid products
//     const validProducts = shipmentData.Items.filter(product => 
//         product.ProductNo && product.Quantity > 0
//     ).map(product => ({
//         ...product,
//         partialQuantity: product.Quantity, // Update partialQuantity
//     }));

//     // Calculate total weight
//     const totalWeight = validProducts.reduce((sum, product) => {
//         const unitWeight = parseFloat(product.UnitWeight || 0);
//         return sum + unitWeight;
//     }, 0);

//     // Prepare payload for API
//     const payload = {
//         ItemsInfo: validProducts.map(product => ({
//             ...product,
//             partialQuantity: 0,  // Reset partialQuantity after packing
//             balanceQuantity: 0   // Reset balanceQuantity
//         })),
//         SpecialServices: {},
//         Weight: totalWeight,
//         Weightunits: "LBS",
//         id: shipmentData.id,  // Use shipment ID
//         IsInternal: true,
//     };

//         // API call to pack items
//         // const response = await axios.post('https://eshipjet-stg-srv-atembyaqgjanfdgg.eastus2-01.azurewebsites.net/hu', payload, {
//         //     headers: {
//         //         'X-Token': JWTtoken
//         //     }
//         // });
//         this.ShipNowService.packAllItems(payload).subscribe(async (response) => {
//         const res = JSON.parse(response);
//         if (res && res.ItemsInfo) {
//             // Mapping ItemsInfo from response to package structure
//             const newPackages = res.ItemsInfo.map(item => ({
//                 ItemsInfo: [{
//                     ItemNo: '',
//                     ProductNo: item.ProductNo,
//                     Description: item.Description || '',
//                     IsDG: false,
//                     UnitCost: '',
//                     UnitWeight: item.UnitWeight,
//                     Dimension: item.Dimension || '10X10X10',
//                     HTSCode: '',
//                     ECCN: '',
//                     UN: '',
//                     Class: '50',
//                     NMFC: '',
//                     Category: '',
//                     IsSerial: null,
//                     IsBatch: null,
//                     IsStackable: null,
//                     IsActive: true,
//                     LocationId: '',
//                     id: item.id || 1,
//                     Sno: 1,
//                     Quantity: item.Quantity,
//                     Partial: item.partialQuantity,
//                     Balance: item.balanceQuantity
//                 }],
//                 SpecialServices: {},
//                 Weightunits: res.Weightunits || '',
//                 DimensionUnits: res.DimensionUnits || '',
//                 Sno: 1,
//                 HU: res.HU,
//                 Weight: totalWeight.toString(),
//                 Dimension: '',
//                 PackageSpecialServiceTyeps: []
//             }));

//             // Copying current shipment data
//             // Append the new packages to the existing Packages
//             shipmentData.Packages = [...newPackages.slice(0, 1)]; // Keep only the first package

//             // Ensure Items (products) stay the same unless specifically updated
//             delete shipmentData.Items;

//             // Make API call with the updated shipmentData
//             // // console.log(("shipmentData",shipmentData);
//             const apiResponse = await this.makeAPICall(shipmentData);
//             return apiResponse; // Return the response from makeAPICall
//         } else {
//             throw new Error('Invalid response format from packing API');
//         }
//   });
// }
async shipBatchNow() {
  try {
      const packingResponses: any = await Promise.all(
          this.filteredShipRequests.map(async (shipmentData) => {
              console.log("Packing item for shipmentData:", shipmentData);
              this.updateShipmentNotes("Packing item for shipmentData",shipmentData);
              const response = await this.packAllItems(shipmentData);
              console.log("Response for shipmentData:", shipmentData, response);
              return response;
          })
      );

      console.log("Packing Responses:", packingResponses);

      //const successfulResponses: any = packingResponses.filter(res => res !== null);
      if (packingResponses.length > 0) {
          const getError: any = packingResponses.filter(x => x.status === "Error");
          const getSuccess: any = packingResponses.filter(x => x.status === "Success");
          console.log("getSuccess getSuccess:", getSuccess);

        let foundData = false; // Initialize flag
        for (let i = 0; i < getSuccess.length; i++) {
          let data = await this.saveShippingRespone(getSuccess[i]);
          console.log(data);
          if (data != undefined) {
            foundData = true; // Set flag if valid data is found
          }
        }
        for (let i = 0; i < getError.length; i++) {
          let data = await this.saveShippingResponeFailed(getError[i]);
          console.log(data);
          if (data != undefined) {
            foundData = true; // Set flag if valid data is found
          }
        }
        if (foundData) {
          // this.updateDataonSave(); // Call once after all iterations
          try {
            // Wait for getDropdownData to complete
            await this.getUpdatedDropdownData();
        
            // After dropdown data is populated, make the second API call
           
          } catch (error) {
            console.error('Error fetching data:', error);
          }
        }

          if(getError.length > 0)
          {
            this.messageService.add({
              key: 'tc',
              severity: 'error',
              summary: 'Batch Shipment',
              detail: `Batch shipping failed for ${getError.length} orders`,
          });
          return;
          }

          this.messageService.add({
              key: 'tc',
              severity: 'success',
              summary: 'Batch Shipment',
              detail: 'Batch Shipment Processed Successfully',
          });
      }
  } catch (error) {
      console.error("Error during batch shipment:", error);
      // Handle error appropriately, e.g., show an error message
  }
}

async packAllItems(shipmentData) {
  const validProducts = shipmentData.Items;
  this.updateShipmentNotes('Items Packed Successfully', shipmentData);

  const totalWeight = validProducts.reduce((sum, product) => {
      const unitWeight = parseFloat(product.UnitWeight || 0);
      return sum + unitWeight;
  }, 0);

  const payload = {
      ItemsInfo: validProducts.map(product => ({
          ...product,
          partialQuantity: 0,
          balanceQuantity: 0
      })),
      SpecialServices: {},
      Weight: totalWeight,
      Weightunits: "LBS",
      id: shipmentData.id,
      IsInternal: true,
  };

  // Wrap the observable in a Promise to await the result
  return new Promise((resolve, reject) => {
      this.ShipNowService.packAllItems(payload).subscribe(
          async (response) => {
            let res;
            try {
              // Check if response is already an object (parsed)
              res = typeof response === "string" ? JSON.parse(response) : response;
            } catch (error) {
              // If JSON parsing fails, handle the error (if needed)
              console.error("Error parsing response:", error);
              res = response; // Assign the original response if parsing fails
            }
              if (res && res.ItemsInfo) {
                  const newPackages = res.ItemsInfo.map(item => ({
                      ItemsInfo: [{
                          ItemNo: '',
                          ProductNo: item.ProductNo,
                          Description: item.Description || '',
                          IsDG: false,
                          UnitCost: '',
                          UnitWeight: item.UnitWeight,
                          Dimension: item.Dimension || '10X10X10',
                          HTSCode: '',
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
                          Quantity: item.Quantity,
                          Partial: item.Quantity,
                          Balance: 0
                      }],
                      SpecialServices: {},
                      Weightunits: res.Weightunits || '',
                      DimensionUnits: res.DimensionUnits || '',
                      Sno: 1,
                      HU: res.HU,
                      Weight: totalWeight.toString(),
                      Dimension: '',
                      PackageSpecialServiceTyeps: []
                  }));

                  shipmentData.Packages = [...newPackages.slice(0, 1)];
                  delete shipmentData.Items;

                  const apiResponse = await this.makeAPICall(shipmentData);
                  resolve(apiResponse);  // Return the final API response
              } else {
                  reject('Invalid response format from packing API');
              }
          },
          (error) => {
              reject(error);  // Handle API call failure
          }
      );
  });
}

haveOpenOrders : boolean = false;

// async makeAPICall(payload) {
//   // // // console.log(("payload", payload.details);
//   this.xfservice.BookShipment(payload, payload.CarrierDetails.Carrier).subscribe(shipresponse => {
//     // Existing BookShipment logic
//     console.log("Shipment_Response: " + JSON.stringify(shipresponse));
//     // if(shipresponse)
//     // {

//     // }
//     let error = "";
//     console.log("Shipment_Response: " + JSON.stringify(shipresponse));
//   });
// //   return new Promise((resolve, reject) => {
// //       let Userid;
// //       let Password;
// //       let accessKey;
// //       let billingAcc;
// //       const carrierDetails = payload.details.CarrierDetails;
// //       const carrierName = carrierDetails.Carrier;
// //       // Set ShipFrom address and other details
// //       if (carrierName === 'FedEx Freight') {
// //           payload.ShipFrom = { CITY: 'Harrison', STATE: 'AR', ZIPCODE: '72601' };
// //           carrierName = 'FedExFreight';
// //       }
      
  
// //       // Set the UserId and Password in the shipment object
// //       // payload.details.shipment.CarrierDetails.UserId = Userid;
// //       // payload.details.shipment.CarrierDetails.Password = Password;

// // // Update CarrierDetails based on carrier accounts

// // // Find the matching carrier account
// // const matchingAccount = carrieraccounts.find(account => account.CarrierName === carrierName);

// // // If a matching account is found, update CarrierDetails
// // if (matchingAccount) {
// //   payload.details.CarrierDetails.UserId = matchingAccount.UserId; // Update UserId
// //   payload.details.CarrierDetails.Password = matchingAccount.Password; // Update Password
// //   payload.details.CarrierDetails.ShippingAccount = matchingAccount.Account; // Update ShippingAccount
// // }

// // // Log the updated shipment data
// // // console.log(("Updated Shipment Data:",payload.details);

      


// //       // Add additional carrier-specific logic
// //       if (carrierName === 'ABF' || carrierName === 'RL') {
// //           packageClass = '50';
// //       }
// //       // // // console.log(("final Payload",payload.details);
// //       // API Call to external service
// //       // axios.post(`https://eshipjet-stg-scp-eqfjhwdvcef2edh6.eastus2-01.azurewebsites.net/${carrierName}`, payload.details, { 
// //       //     headers: {
// //       //        'X-Token': JWTtoken
// //       //     }
// //       // })
// //       .then(response => {
// //           // // // console.log(('Response:', response.data);
// //           resolve(response);
// //           return  response;// Resolve the promise with response data
// //       })
// //       .catch(error => {
// //           console.error('Error:', error.response ? error.response.data : error.message);
// //           reject(new Error('API call failed: ' + (error.response ? error.response.data : error.message)));
// //       });
// //   });
// }
async makeAPICall(payload) {
        // Check if ShipFrom and ShipTo countries are different for International shipment
        const shipFromCountry = payload.ShipFrom.COUNTRY;
        const shipToCountry = payload.ShipTo.COUNTRY;
  
        if (shipFromCountry && shipToCountry && shipFromCountry !== shipToCountry) {
          // International shipment - add InternationalDetails to the payload
          payload.InternationalDetails = {
            ItemInfo: payload.Packages.map((pkg) => ({
              HU: pkg.HU,
              ItemNo: pkg.ItemsInfo[0].ItemNo,
              ProductNo: pkg.ItemsInfo[0].ProductNo,
              Description: pkg.ItemsInfo[0].Description,
              IsDG: pkg.ItemsInfo[0].IsDG,
              UnitCost: pkg.ItemsInfo[0].UnitCost || "23.77",
              UnitWeight: pkg.ItemsInfo[0].UnitWeight,
              HTSCode: pkg.ItemsInfo[0].HTSCode || "900400",
              ECCN: pkg.ItemsInfo[0].ECCN,
              UN: pkg.ItemsInfo[0].UN,
              Class: pkg.ItemsInfo[0].Class || '50',
              NMFC: pkg.ItemsInfo[0].NMFC,
              Category: pkg.ItemsInfo[0].Category,
              IsSerial: pkg.ItemsInfo[0].IsSerial,
              IsBatch: pkg.ItemsInfo[0].IsBatch,
              IsStackable: pkg.ItemsInfo[0].IsStackable,
              IsActive: pkg.ItemsInfo[0].IsActive,
              LocationId: pkg.ItemsInfo[0].LocationId,
              id: pkg.ItemsInfo[0].id,
              Sno: pkg.ItemsInfo[0].Sno,
              Quantity: pkg.ItemsInfo[0].Quantity,
              Partial: Number(pkg.ItemsInfo[0].Quantity),
              Balance: pkg.ItemsInfo[0].Balance,
              UOM: pkg.ItemsInfo[0].UOM || '',
              Harmonized: pkg.ItemsInfo[0].Harmonized || "900400",
              LicenseNo: "",
              CountryofMFR: shipFromCountry,
              Currency: pkg.ItemsInfo[0].Currency || ""
            })),
            termsofShipment: "DDU",
            reasonforExport: "SOLD",
            customDecVal: payload.InternationalDetails.customDecVal || "",
            iNTDutiesTaxes: "Recipient",
          };
        }
  
        // Ensure dimensions are provided in Packages
        payload.Packages = payload.Packages.map(pkg => {
          if (!pkg.Dimension || pkg.Dimension === "") {
            // Set default dimensions if missing (replace with actual default values)
            pkg.Dimension = "10x10x10";
          }
          return pkg;
        });
        // Handle DHL specific cases
        if (payload.CarrierDetails.Carrier === "DHL") {
          payload.CarrierDetails.Carrier = "mydhl";
          if (!payload.Packages[0].Dimension) {
            console.error("Error: Missing dimensions for DHL shipment.");
          }
        }
        console.log("final Payload", payload)
  
  return new Promise((resolve, reject) => {
      this.xfservice.BookShipment(payload, payload.CarrierDetails.Carrier).subscribe(
          (shipresponse) => {
              console.log("Shipment_Response:", JSON.stringify(shipresponse));
              resolve(shipresponse);  // Return response on success
          },
          (error) => {
              console.error("Shipment API call failed:", error);
              reject(error);  // Reject on error
          }
      );
  });
}


// async saveShippingRespone(payload)
// {
//   payload.HeaderInfo.Status = "Shipped"
//   this.xfservice
//   .SaveShipment(payload)
//   .subscribe((sdata) => {
//     let successmsg = 'Shipment Processed Successfully';
//     return sdata;
 
//   });
// }
async saveShippingResponeFailed(payload) {
  console.log(payload);
  try {
    let error = payload.Errors;

    payload.shippingCharges = [error[0]];
    payload.shippingDocuments = [];
    payload.status = "Open";
    console.log("Final Payload",payload);
    this.updateShipmentNotes(`Shipped Failed because ${error[0]}`, payload);

    const sdata = await lastValueFrom(this.xfservice.SaveShipment(payload));
    let successmsg = 'Shipment Processed Successfully';
    return sdata;
  } catch (error) {
    console.error('Error while saving shipment', error);
    return undefined; // return undefined in case of error
  }
}
async saveShippingRespone(payload) {
  this.updateShipmentNotes('Shipped Successfully', payload);
  payload.HeaderInfo.Status = "Shipped";
  try {
    const sdata = await lastValueFrom(this.xfservice.SaveShipment(payload));
    let successmsg = 'Shipment Processed Successfully';
    return sdata;
  } catch (error) {
    console.error('Error while saving shipment', error);
    return undefined; // return undefined in case of error
  }
}

async cancelShipment() {
  // Ensure both arrays have data before processing
  if (this.filteredShipRequests && this.locationData && this.carrierServices) {
    
    // Loop through each item in filteredShipRequests
    for (let request of this.filteredShipRequests) {
      
      // Check if carrier services are available and process them
      if (this.carrierServices.length > 0) {
        
        for (let carrierService of this.carrierServices) {
          
          // Match the ServiceCode and ServiceName
          if (carrierService.ServiceCode === request.CarrierDetails.ServiceName) {
            console.log('Matched Carrier Service:', carrierService);

            // Construct data payload
            let data = {
              "CarrierDetails": carrierService,
              "Packages": [
                {
                  "TrackingNumber": request.TrackingNumber
                }
              ]
            };

            // Document number payload
            let docNo = {
              "DocumentNumber": request.HeaderInfo.DocumentNumber,
              "Status": "Open"
            };

            // Call the method to confirm the void request and pass the payload
            await this.onVoidConfirm(data, docNo);
            console.log("Final Payload:", data);
          }
        }
      } else {
        console.log('No carrier services available.');
      }
    }
    
    // Call updateDataonSave after the for loop completes
   // this.updateDataonSave();

  } else {
    console.log('No data available.');
  }
}


// Function to handle void confirmation and sending requests
// onVoidConfirm(payload: any, docNo: any) {
//   return new Promise((resolve, reject) => {
//     this.shipNowService.sendVoidRequest(payload,payload.CarrierDetails.CarrierName)
//       .subscribe({
//         next: (response) => {
//           this.shipNowService.sendVoidShipment(docNo).subscribe({
//             next: (data) => {
//               resolve(data);
//             },
//             error: (err) => {
//               console.error('Error in void shipment:', err);
//               this.warningPopup.showWarning('Error processing shipment cancellation. Please try again.');
//               reject(err);
//             }
//           });
//         },
//         error: (err) => {
//           console.error('Error in void request API call:', err);
//           this.warningPopup.showWarning('Error processing void request. Please try again.');
//           reject(err);
//         }
//       });
//   });
// }
lastBatchID : any;
getLastBatchID() {
  this.shipNowService.getLastBatchNumber().subscribe({
    next: (data) => {
      console.log("Batch ID from API:", data.batchid);

      const currentBatchID = data.batchid; // Assume this is like 'BS0000001'

      // Extract the prefix (e.g., 'BS')
      const prefix = currentBatchID.substring(0, 2);

      // Extract the numeric part (e.g., '0000001')
      const numericPart = currentBatchID.substring(2);

      // Convert the numeric part to a number, increment it, and pad it with leading zeros
      const incrementedNumericPart = (parseInt(numericPart, 10) + 1).toString().padStart(numericPart.length, '0');

      // Combine the prefix with the incremented numeric part
      this.lastBatchID = prefix + incrementedNumericPart;

      // Assign the new batch ID
      this.batchId = this.lastBatchID;

      console.log("Incremented Batch ID:", this.lastBatchID);
    }
  });
}


onVoidConfirm(payload: any, docNo: any) {
  return new Promise((resolve, reject) => {
          this.shipNowService.sendVoidShipment(docNo).subscribe({
            next: (data) => {
              resolve(data);
            },
            error: (err) => {
              console.error('Error in void shipment:', err);
              this.warningPopup.showWarning('Error processing shipment cancellation. Please try again.');
              reject(err);
            }
          });
      });
}


updateShipmentNotes(notes,data){
  const newNote = [{
    date: new Date().toISOString(),
    name: this.userId,
    notes: notes
  }];
  if(!data.Notes){
    data.Notes = newNote;
  console.log( data.Notes)

  }
  else{
    data.Notes.unshift(newNote[0]);
    console.log( data.Notes)
  }
}


}


