import { Component, HostListener, OnInit, ViewChild,NgZone, AfterContentInit, AfterViewInit, ElementRef } from '@angular/core';
import { ActivatedRoute, NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { saveAs } from 'file-saver-es';
import {
  FormGroup,
  FormControl,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { retry } from 'rxjs/operators';

import * as pdfMake from 'pdfmake/build/pdfMake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import * as QRCode from 'qrcode';
import { DatePipe } from '@angular/common';
import * as XLSX from 'xlsx';
import { lastValueFrom } from 'rxjs';
import { DomSanitizer } from '@angular/platform-browser';
import { ERPSHIPService } from 'src/app/erpship.service';
import { ShipRequestToShipNowService } from 'src/app/services/ship-now/shiprequesttoshipnow.service';
import { ColumnConfigService } from 'src/app/services/column-config-service';
import { MessageService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { LoadingService } from 'src/app/services/loading-service.service';
import { StorageService } from 'src/app/services/storage.service';
import { UserDataService } from 'src/app/services/user-data.service';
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
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import { ThemeService } from 'src/app/theme.service';
import { CookieService } from 'ngx-cookie-service';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ShipRequestToShipRequestModalService } from 'src/app/services/ship-now/shipRequestToShipRequestModal.service';

(pdfMake as any).vfs = pdfFonts.pdfMake?.vfs;
interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-quick-ship',
  templateUrl: './quick-ship.component.html',
  styleUrl: './quick-ship.component.scss'
})
export class QuickShipComponent implements AfterViewInit {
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
  @ViewChild('filterOverlay') filterOverlay: OverlayPanel;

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
      header: 'SAP Shipment ID',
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
    // {
    //   header: 'Priority Level',
    //   fieldName: 'HeaderInfo.PriorityLevel',
    //   fieldType: 'Textbox',
    //   editable: false,
    //   visible: true,
    //   datatype: 'string',
    // },
    // {
    //   header: 'RF ID',
    //   fieldName: 'HeaderInfo.Rfid',
    //   fieldType: 'Textbox',
    //   editable: false,
    //   visible: true,
    //   datatype: 'string',
    // },
    // {
    //   header: 'Updated',
    //   fieldName: 'HeaderInfo.updated',
    //   fieldType: 'Textbox',
    //   editable: false,
    //   visible: true,
    //   datatype: 'boolean',
    // },
    // {
    //   header: 'Notes',
    //   fieldName: 'shippingCharges',
    //   fieldType: 'Textbox',
    //   editable: false,
    //   visible: true,
    //   datatype: 'boolean',
    // },
  ];
  progressDetails: any = {
    pageTitle: 'Batch Shipping',
    buttonTitle: 'Create Batch',
    isButtonAvl: true,
  };
  isProgressDataAvl: boolean = false;

  postColumns: any[] = [];
  mandatoryColumns = [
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
  ConfigKey = 'quickShip';
  loadAllTackStatusFlag: boolean;
  displayTrackStatusArray: any;
  currentTheme: string = 'dark'; // Default theme
  defaultLocationId: any;
  carrierServices: any;
  shipRequestPayloadData: any;
  consolidateId: any;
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
    private sanitizer:DomSanitizer,
    private shipNowService : ShipNowService,
    private themeService: ThemeService,
    private cookieService: CookieService,
    private ngZone: NgZone,
    private ShipNowService : ShipNowService,
    private http: HttpClient,
    private ShipRequestDataConfigService: ShipRequestToShipRequestModalService,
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

  ngAfterViewInit(): void {
    // Subscribe to the theme observable to ensure the component reflects the current theme
    this.themeService.currentTheme$.subscribe((theme) => {
      this.currentTheme = theme;
      console.log("this.currentTheme",this.currentTheme);
      // Apply the theme manually on body tag
      
      document.body.setAttribute('data-theme', theme);  // Ensure theme is applied to body
    });

    // Ensure the theme is applied if not already done
    const savedTheme = window.localStorage.getItem('theme');
    console.log("savedTheme",savedTheme);

    if (this.currentTheme !== savedTheme) {
      this.themeService.setTheme(savedTheme); // Apply theme if it's not already set
    }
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
    this.ShipRequestDataConfigService.setData('COPY-' + shipRequest.id);

    this.router.navigate(['/home/shiprequestmodal']);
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
  
  isDarkTheme(): boolean {
    return this.currentTheme === 'dark';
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
                      text: 'Company Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.COMPANY,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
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
                      text: 'Company Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.COMPANY,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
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
  isPdfDialogVisible : boolean = false;
  shippingDocuments : any;
  showLabel(shipRequest) {
    this.zIndexService.setZIndex(true);
    console.log(shipRequest.shippingDocuments);
    
   // let getLabel = shipRequest.shippingDocuments.filter(x => x.contentType === 'LABEL' || x.contentType === 'Label')[0];
     // Filter shipping documents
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
  
    // Trigger UI updates
    // this.ngZone.run(() => {
    //   this.displaybuyPopup = false;
    //   this.displayLabel = true;
    //   this.showSidebarOverlay = true;
    // });
  
    
    // if (getLabel.docType === "PDF") {
    //   console.log("here");
    //   this.isPdfDialogVisible = true;
    //   this.isImageDialogVisible = false;
  
    //   // Setting the base64 PDF data
    //    this.previewUrl = this.getLabel?.docLabel;
    //    this.isImageDialogVisible = true;
    // } else {
    //   console.log(getLabel);
    //   this.isPdfDialogVisible = false;
    //   this.isImageDialogVisible = true;
  
    //   // Handle image case if needed
    //   this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`data:image/png;base64,${getLabel.encodedLabel}`);
    // }
  }
  getLabel : any;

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
    this.isPdfDialogVisible =false;
    this.zIndexService.setZIndex(false); 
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
  updateFilterOptions = (data)=>{
      this.locationMasterData = data;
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
      this.carrierOptions = [{ id: null, CarrierName: 'Select' }, ...data?.carrierconfiguration];
      this.carrierServices = data?.carrierconfiguration?.flatMap(item => item.carrierServices);
      this.locationOptions = [{ id: null, LocationName: 'Select' }, ...data?.location];
      this.costCenterOptions = [{label:"Select", value: null}, ...data?.costcenter];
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
      ...this.locationMasterData?.carriers.filter((item) => item.LocationId === locationId)
    ];

    // Clear the selected carrier
    this.selectedCarrier = null;

    if(locationId === null){
      this.selectedLocation = null;
    }
  }
  onLocationChange(event: any): void {
    const selectedLocationId = event.value;
    this.updateCarrierOptions(selectedLocationId);
  }
  batchShipDetailsDropdown : any;
  shipfromLocationData : any;
  ngOnInit(): void {
    this.defaultLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    // this.themeService.currentTheme$.subscribe((theme) => {
    //   this.currentTheme = theme;
    //   console.log("theme", this.currentTheme);
    //   document.body.classList.toggle('dark-theme', theme === 'dark');
    //   document.body.classList.toggle('light-theme', theme === 'light');
    // });
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        // Update the loader text on route change start
        this.loaderService.updateLoaderText('please wait...');
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Optionally hide or reset loader text after navigation is complete
        this.loaderService.updateLoaderText('please wait...');
        // You can also stop the loader here if needed
      }
    });
    console.log(this.userId);
    // this.locationData = this.storageService.getItem('data');
    // Call the service method to post the column conf
    const payload = {
      "locationid": this.defaultLocationId,
      "formname":"quickship",
      "type":"modules",
      "defaultmodules": [
        "costcenter",
        "location",
        'carrierconfiguration',
        "shipmentstatuses"
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.updateFilterOptions(data);
      this.progressDetails.shipmentState = data.shipmentstatuses;
      this.isProgressDataAvl = true;
      this.locationData = data;
      
      let locationData =   this.locationData.location.filter(x => x.LocationId === this.locationData.xLocationId)
      if(locationData != undefined)
      {
        this.shipfromLocationData = locationData?.[0];
        console.log("this.locationData",this.shipfromLocationData);

      }
      if (this.locationData != undefined) {
        this.loadStoredResponses();
        this.isDataLoaded = true;

        // this.xfservice
        //   .getxFormRecordsByFromName('ShipRequest')
        //   .subscribe((data: any) => {
        //   });
      }
    });
    if (this.currentTheme === 'dark'){
      this.themeService.setsideMenuDarkTheme(true);
    }
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.themeService.setsideMenuDarkTheme(false);
      }
    });
  }

  updateDataonSave()
  {
    this.shipRequests = [];
    this.xfservice
    .getxFormRecordsByFromName('ShipRequest')
    .subscribe((data: any) => {
       // Filter out records that do not have a BatchID in HeaderInfo
// const validData = data.filter((item: any) => {
// const details = item.details;
// return (
//   details &&
//   Object.keys(details).length > 1 && // Ensure 'details' has more than just 'id'
//   details.HeaderInfo?.BatchID // Ensure BatchID exists in HeaderInfo
// );
// });

      data.sort((a, b) => b.id - a.id);
      const validData = data.filter((item: any) => {
        const details = item.details;
        return details && Object.keys(details).length > 1; // Ensures 'details' contains more than just 'id'
      });
      // Initialize counters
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

      // Convert the Map into an array to use as dropdown options
      this.batchShipDetailsDropdown = Array.from(batchInfoMap).map(([batchID, batchDescription]) => {
        return {
          label: `${batchID} - ${batchDescription}`,
          value: batchID
        };
      });
      this.filterShipRequests()
      this.isDataLoaded = true;
    });
  }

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
    console.log("finalcolumns", this.finalColumns);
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
      this.colorCache[date] = this.useAlternateColor ? '#212121' : '#212121';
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
          // this.shippingStatusData = shippingStatus;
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
  
    // Validate Batch ID
    if (!this.batchId || this.batchId.trim() === '') {
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Batch Shipment',
        detail: 'Please enter the Batch ID',
      });
      return;
    }
  
    // Check if Batch ID already exists
    this.xfservice.checkBatchID(this.batchId).subscribe((sdata) => {
      let exists = sdata[0]?.exists;
      if (exists) {
        this.messageService.add({
          key: 'tc',
          severity: 'error',
          summary: 'Batch Shipment',
          detail: `Batch ID ${this.batchId} already exists, please use a different Batch ID.`,
        });
        return;
      }
  
      // Continue the validation after checking Batch ID existence
  
      // Validate Description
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
  
    });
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

      this.userDetails = this.userdata.getDecryptedCookie('details');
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
formatJsonPayload(sourceData: any): any {
  const currentDate = new Date();
  const formattedDate = currentDate.toISOString(); // Format to ISO string
  const carrier = this.locationData?.carrierconfiguration.find(service => service.CarrierName === sourceData.CARRIER);
  console.log(carrier);

  const payload = {
      HeaderInfo: {
          FeederSystem: "Manual",
          DocumentNumber: `${this.batchId}-${sourceData.REQUESTNO}`,
          DocumentType: "Delivery Order",
          ShipDate: sourceData.SHIPDATE, // Use the SHIPDATE from the source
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
        CONTACT: `${this.shipfromLocationData.FirstName} ${this.shipfromLocationData.LastName}`, // From userDetails
        ADDRESS_LINE1: this.shipfromLocationData.Address1, // From userDetails
        ADDRESS_LINE2: this.shipfromLocationData.Address2, // From userDetails
        ADDRESS_LINE3: "",
        CITY: this.shipfromLocationData.City, // From userDetails
        STATE: this.shipfromLocationData.State, // From userDetails
        ZIPCODE: this.shipfromLocationData.ZipCode, // From userDetails
        COUNTRY: this.shipfromLocationData.Country, // From userDetails
        PHONE: this.shipfromLocationData.Phone.trim(), // From userDetails, trimming whitespace
        EMAIL: this.shipfromLocationData.Email // From userDetails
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
        ADDRESS_LINE1: this.shipfromLocationData.Address1, // From userDetails
        ADDRESS_LINE2: this.shipfromLocationData.Address2, // From userDetails
        ADDRESS_LINE3: "",
        CITY: this.shipfromLocationData.City, // From userDetails
        STATE: this.shipfromLocationData.State, // From userDetails
        ZIPCODE: this.shipfromLocationData.ZipCode, // From userDetails
        COUNTRY: this.shipfromLocationData.Country, // From userDetails
        PHONE: this.shipfromLocationData.Phone.trim(), // From userDetails, trimming whitespace
        EMAIL: this.userId // From userDetails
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
                this.selectedBatchID = this.batchId;
                this.updateDataonSave();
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
  if (!data.ShipFrom.COMPANY) {
    this.showError('Ship From Company Name is required.');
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
additionalInfo: string = ''; // For storing the input value

  filteredShipRequests: any[] = []; // Filtered data array
  selectedBatchID: string = ''; // To store selected BatchID
  onBatchSelect(event: any) {
     this.selectedBatchID = event.value; // Get the selected BatchID
    console.log(this.selectedBatchID);
    console.log("selectedBatchID",this.shipRequests);

    // Filter the shipRequests based on the selected BatchID
    this.filteredShipRequests = this.shipRequests.filter(item => {
      return item.HeaderInfo.BatchID === this.selectedBatchID;
    });

   // this.shipRequests = this.filteredShipRequests;
   let openCount = this.filteredShipRequests.filter(x => x.HeaderInfo?.Status === 'Open').length;
   let shippedCount =this.filteredShipRequests.filter(x => x.HeaderInfo?.Status === 'Shipped').length;
   if(openCount == 0)
    {
     this.haveOpenOrders = true;
     this.cdr.detectChanges();
    }
    if(openCount > 0)
    {
      this.haveOpenOrders = false;
      this.cdr.detectChanges();
    }
   let cancelledCount = this.filteredShipRequests.filter(x => x.HeaderInfo?.Status === 'Cancelled').length;
   this.totalRecords = this.filteredShipRequests.length;
   this.openRecordsCount = openCount; // Add this property to track open count
   this.shippedRecordsCount = shippedCount;
   this.cancelledRecordsCount = cancelledCount; // Add this property to track shipped count
   this.documentCountList = {
     totalRecords: this.totalRecords || 0,
     openRecords: this.openRecordsCount || 0,
     shippedRecords: this.shippedRecordsCount || 0,
     cancelledRecords: this.cancelledRecordsCount || 0,
   };
    // Log the filtered data to verify
  }

  // Call this method when your component loads data (already in your code)
  loadData() {
    this.xfservice.getxFormRecordsByFromName('ShipRequest').subscribe((data: any) => {
      // Your existing data processing logic (filtering, mapping, etc.)
      // Filter data and push to shipRequests array

      // Filter the shipRequests initially if needed
      this.filteredShipRequests = [...this.shipRequests]; // Start with all data
    });
  }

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
  this.displayNotesDialog = false;
  try {
      const packingResponses: any = await Promise.all(
          this.sendFilteredData.map(async (shipmentData) => {
              console.log("Packing item for shipmentData:", shipmentData);
              this.updateShipmentNotes("Packing item for shipmentData",shipmentData);
              const response = await this.packAllItems(shipmentData);
              console.log("Response for shipmentData:", shipmentData, response);
              return response;
          })
      );

  

        console.log("Packing Responses:", this.filteredShipRequests);
      //const successfulResponses: any = packingResponses.filter(res => res !== null);
      if (packingResponses.length > 0) {
        this.additionalInfo = "";
          const getError: any = packingResponses.filter(x => x.status === "Error");
          const getSuccess: any = packingResponses.filter(x => x.status === "Success");
          console.log("getSuccess getSuccess:", getSuccess);

        let foundData = false; // Initialize flag
        for (let i = 0; i < getSuccess.length; i++) {
          let data = await this.saveShippingResponse(getSuccess[i]);
          console.log(data);
          if (data != undefined) {
            foundData = true; // Set flag if valid data is found
          }
        }
        for (let i = 0; i < getError.length; i++) {
          let data = await this.saveShippingResponseFailed(getError[i]);
          console.log(data);
          if (data != undefined) {
            foundData = true; // Set flag if valid data is found
          }
        }
        // if (foundData) {
        //   this.updateDataonSave(); // Call once after all iterations
        // }
        const alertSound = new Audio('../../../../assets/sounds/shippingdone.mp3');
        this.isProcessing = false;   // Path to your sound file
        this.length = null;
        this.width = null;
        this.height = null;
        this.weight = null;
        this.carrier = null;
        this.ServiceName = null;
        alertSound.play().catch(error => {
            console.error("Error playing sound:", error);
        });
 

          if(getError.length > 0)
          {
            this.messageService.add({
              key: 'tc',
              severity: 'error',
              summary: 'Quick Shipment',
              detail: `Quick shipping failed for ${getError.length} orders`,
          });
          return;
          }

          this.messageService.add({
              key: 'tc',
              severity: 'success',
              summary: 'Quick Shipment',
              detail: 'Quick Shipment Processed Successfully',
          });
          this.additionalInfo = "";
  

      }
  } catch (error) {
      console.error("Error during batch shipment:", error);
      // Handle error appropriately, e.g., show an error message
  }
}
// async shipBatchNow() {
//   try {
//     const packingResponses: any = await Promise.all(
//       this.sendFilteredData.map(async (shipmentData) => {
//         console.log("Packing item for shipmentData:", shipmentData);
//         const response = await this.packAllItems(shipmentData);
//         console.log("Response for shipmentData:", shipmentData, response);
//         return response;
//       })
//     );

//     console.log("Packing Responses:", packingResponses);

//     // Separate success and error responses
//     const getError = packingResponses.filter(x => x.status === "Error");
//     const getSuccess = packingResponses.filter(x => x.status === "Success");
//     console.log("Successful Shipments:", getSuccess);

//     // Check for duplicate responses
//     const uniqueResponses = new Set(this.filteredShipRequests.map(req => req.HeaderInfo.DocumentNumber));

//     // Array to hold the new valid responses
//     const validResponses = [];

//     // Process Successful Responses
//     for (const success of getSuccess) {
//       const documentNumber = success.HeaderInfo.DocumentNumber;

//       // Check if the response is unique
//       if (!uniqueResponses.has(documentNumber)) {
//         uniqueResponses.add(documentNumber); // Add to set to prevent future duplicates
//         validResponses.push(success); // Store valid responses
//       }
//     }

//     // Update the filteredShipRequests to show the valid responses in the table
//     if (validResponses.length > 0) {
//       this.filteredShipRequests = validResponses;
//       // Store the responses in local storage for 24 hours
//       localStorage.setItem('shipmentResponses', JSON.stringify(validResponses));
//       localStorage.setItem('shipmentTimestamp', Date.now().toString());
//     }

//     // Handle Error Responses
//     if (getError.length > 0) {
//       this.messageService.add({
//         key: 'tc',
//         severity: 'error',
//         summary: 'Quick Shipment',
//         detail: `Quick shipping failed for ${getError.length} orders`,
//       });
//     } else {
//       this.messageService.add({
//         key: 'tc',
//         severity: 'success',
//         summary: 'Quick Shipment',
//         detail: 'Quick Shipment Processed Successfully',
//       });
//     }

//     // Play notification sound
//     const alertSound = new Audio('../../../../assets/sounds/shippingdone.mp3');
//     alertSound.play().catch(error => {
//       console.error("Error playing sound:", error);
//     });

//   } catch (error) {
//     console.error("Error during batch shipment:", error);
//     this.messageService.add({
//       key: 'tc',
//       severity: 'error',
//       summary: 'Quick Shipment',
//       detail: 'An error occurred during the shipment process.',
//     });
//   }
// }

async packAllItems(shipmentData) {
  const validProducts = shipmentData.Items;
  this.updateShipmentNotes('Items Packed Successfully', shipmentData);

  // Check if there are no valid products
  if (!validProducts || validProducts.length === 0) {
      // Call makeAPICall directly and resolve the response
      const apiResponse = await this.makeAPICall(shipmentData);
      return apiResponse;  // Return the API response if no items are present
  }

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
      this.shipNowService.packAllItems(payload).subscribe(
          async (response) => {
              let res;
              try {
                  // Check if response is already an object (parsed)
                  res = typeof response === "string" ? JSON.parse(response) : response;
              } catch (error) {
                  // If JSON parsing fails, handle the error (if needed)
                  console.error("Error parsing response:", error);
                  res = response; // Assign the original response if parsing fails
                  console.log(res)
              }
              console.log(res)
              if (res && res.ItemsInfo) {
                const newPackages = [{
                  ItemsInfo: res.ItemsInfo.map(item => ({
                    ItemNo: item.ItemNo,
                    ProductNo: item.ProductNo,
                    Description: item.Description || '',
                    IsDG: false,
                    UnitCost: item.UnitCost,  // Map UnitCost if needed
                    UnitWeight: item.UnitWeight,
                    Dimension: item.Dimension === 'Select' ? '' : (item.Dimension?.match(/\(([^)]+)\)/)?.[1] || item.Dimension),
                    UN: '',
                    Class: "50",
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
                    Balance: 0,
                    CountryofMFR: item?.CountryofMFR,
                    Currency: item?.Currency,
                    ECCN: item?.ECCN,
                    HTSCode: item?.HTSCode,
                    Harmonized: item?.Harmonized,
                    NMFC: item?.NMFC,
                    UOM: item?.UOM,
                    epc: item?.epc,
                  })),
                  SpecialServices: {},  // Retain special services if needed
                  Weightunits: res.Weightunits || 'Lbs',
                  DimensionUnits: res.DimensionUnits || 'Inches',
                  Sno: 1,  // Adjust as needed
                  HU: res.id,
                  Image : this.base64Image,
                  Weight: res.Weight ? res.Weight.toString() : '0',
                  Dimension: res.ItemsInfo?.[0]?.Dimension === 'Select' ? '' : res.ItemsInfo?.[0]?.Dimension?.match(/\(([^)]+)\)/)?.[1] || res.ItemsInfo?.[0]?.Dimension,
                  PackageSpecialServiceTyeps: []
                }];
        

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
private isProcessing: boolean = false;  // Flag to prevent multiple calls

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
carrierAccounts: any[] = [];

async makeAPICall(payload) {
  return new Promise((resolve, reject) => {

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
          UnitCost: pkg.ItemsInfo[0].UnitCost || "",
          UnitWeight: pkg.ItemsInfo[0].UnitWeight,
          HTSCode: pkg.ItemsInfo[0].HTSCode || "",
          ECCN: pkg.ItemsInfo[0].ECCN,
          UN: pkg.ItemsInfo[0].UN,
          Class: pkg.ItemsInfo[0].Class || "50",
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
          Harmonized: pkg.ItemsInfo[0].HTSCode || "",
          LicenseNo: "",
          CountryofMFR: pkg.ItemsInfo[0].CountryofMFR || "",
          Currency: pkg.ItemsInfo[0].Currency || "",
          epc: pkg.ItemsInfo[0].epc || "",
        })),
        termsofShipment: "DDU",
        reasonforExport: "SOLD",
        customDecVal: payload.InternationalDetails.customDecVal || "",
        iNTDutiesTaxes: "Recipient",
      };
    }

    // Ensure dimensions are provided in Packages
    // this.shipment.Packages = this.shipment.Packages.map(pkg => {
    //   if (!pkg.Dimension || pkg.Dimension === "") {
    //     // Set default dimensions if missing (replace with actual default values)
    //     pkg.Dimension = "10x10x10";
    //   }
    //   return pkg;
    // });
    // Handle DHL specific cases
    payload.HeaderInfo.ShipDate = this.updateShipDate(payload); // Assign the formatted date
    let endPointName =  payload.CarrierDetails.Carrier;
    if (payload.CarrierDetails.Carrier === "DHL") {
      //carrierName = "mydhl";

      // Parse and validate ShipDate
     
      const currentDate = new Date();
     

      // Check if ShipDate is in the past
      // if (shipDate < currentDate) {
      //   console.error("Error: ShipDate is in the past.");
      //   this.ngZone.run(() => {
      //     this.warningPopup.showWarning("Please provide a future ShipDate.");
      //   });
      //   return;
      // }

      // Check if ShipDate is more than 10 days in the future
      const tenDaysFromNow = new Date();
      tenDaysFromNow.setDate(currentDate.getDate() + 10);
      if (payload.HeaderInfo.ShipDate > tenDaysFromNow) {
        console.error("Error: ShipDate is more than 10 days in the future.");
        this.ngZone.run(() => {
          this.warningPopup.showWarning("ShipDate must not be more than 10 days in the future.");
        });
        return;
      }

      // Format the ShipDate for DHL
      // Use toISOString() for UTC format or toLocaleString() for local time
      
      // Check for any DHL-specific fields that are required
      if (!payload.Packages[0].Dimension) {
        console.error("Error: Missing dimensions for DHL shipment.");
        this.ngZone.run(() => {
          this.warningPopup.showWarning("Please provide dimensions for DHL shipment.");
        });
        return;
      }

    }
    // else if (payload.CarrierDetails?.CarrierType?.toLowerCase() == "generic") {
    //   payload.CarrierDetails.Carrier = 'generic';
    // }
    if(payload.CarrierDetails?.CarrierType?.toLowerCase() == "generic")
    {
      endPointName = "generic";
    }
    // else if(payload.CarrierDetails?.Carrier === 'FedEx Freight'){
  
     
    // }
 
    if(endPointName === "FedEx Freight")
    {
      const filteredCarrier = this.carrierOptions.find(item=>item.CarrierName=='FedEx');
      payload.CarrierDetails.UserId = "l70c717f3eaf284dc9af42169e93874b6e";
      payload.CarrierDetails.Password = "7f271bf486084e8f8073945bb7e6a020";
      payload.CarrierDetails.BillingAccount = payload?.CarrierDetails?.ShippingAccount;
      payload.CarrierDetails.ShippingAccount = filteredCarrier?.Account;
      endPointName = "FedExFreight";
    }
      this.xfservice.BookShipment(payload, endPointName).subscribe(
          (shipresponse) => {
              console.log("Shipment_Response:", JSON.stringify(shipresponse));
              resolve(shipresponse);  // Return response on success
          },
          (error) => {
            this.warningPopup.showWarning('Error processing Shipment. Please try again.');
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
async saveShippingResponseFailed(payload) {
  console.log(payload);
  try {
    let error = payload.Errors;
    payload.shippingCharges = [error[0]];
    payload.shippingDocuments = [];
    payload.status = "Open";
    console.log("Final Payload", payload);
    this.updateShipmentNotes(`Shipped Failed because ${error[0]}`, payload);

    const sdata = await lastValueFrom(this.xfservice.SaveShipment(payload));

    // Load existing data from localStorage
    const storedResponses = JSON.parse(localStorage.getItem('shipmentResponses') || '[]');

    // Add the new payload to the existing data
    storedResponses.push(payload);

    // Save updated data back to localStorage
    localStorage.setItem('shipmentResponses', JSON.stringify(storedResponses));
    localStorage.setItem('shipmentTimestamp', Date.now().toString());
    this.loadStoredResponses();
    let successmsg = 'Shipment Processed Successfully';
    return sdata;
  } catch (error) {
    console.error('Error while saving shipment', error);
    return undefined; // return undefined in case of error
  }
}

async saveShippingResponse(payload) {
  this.updateShipmentNotes('Shipped Successfully', payload);
  payload.HeaderInfo.Status = "Shipped";
  payload.isOpenStatus = false;
  try {
    const sdata = await lastValueFrom(this.xfservice.SaveShipment(payload));
    
    // Load existing data from localStorage
    const storedResponses = JSON.parse(localStorage.getItem('shipmentResponses') || '[]');

    // Add the new payload to the existing data
    storedResponses.push(payload);

    // Save updated data back to localStorage
    localStorage.setItem('shipmentResponses', JSON.stringify(storedResponses));
    localStorage.setItem('shipmentTimestamp', Date.now().toString());
   
    let successmsg = 'Shipment Processed Successfully';
    this.loadStoredResponses();
    return sdata;
  } catch (error) {
    console.error('Error while saving shipment', error);
    return undefined; // return undefined in case of error
  }
}


async cancelShipment() {
  console.log("clicked here");
  let payload = this.additionalInfo;

  try {
    const data = await this.xfservice.getOpenOrders(payload).toPromise();

    if (data?.[0]?.details.HeaderInfo.Status === "Open") {
      this.voidBtnEnable = true;
      this.shipbtnDisable = true;
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Quick Ship',
        detail: 'Void not possible first please ship the order.',
      });
      return;  // Exit if already processing
    }

    if (data.length > 0) {
      this.sendFilteredData = [data?.[0]?.details];
      console.log(this.sendFilteredData);

      if (this.isProcessing) {
        this.messageService.add({
          key: 'tc',
          severity: 'error',
          summary: 'Batch Shipment',
          detail: 'Already processing, ignoring this Enter key press.',
        });
        return;  // Exit if already processing
      }

      this.isProcessing = true;
      let docNo = {
        "DocumentNumber": this.sendFilteredData?.[0]?.HeaderInfo.DocumentNumber,
        "Status": "Cancelled"
      };

      // Confirm the void operation
      await this.onVoidConfirm(docNo);
      // Once operation is completed, reload the page
      // window.location.reload();
    } else {
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Quick Ship',
        detail: 'Invalid document number.Please enter a valid document number.',
      });
    }
  } catch (error) {
    console.error('Error in cancelShipment:', error);
    this.messageService.add({
      key: 'tc',
      severity: 'error',
      summary: 'Quick Ship',
      detail: 'An error occurred while processing the shipment. Please try again.',
    });
  }
}


// Function to handle void confirmation and sending requests
// onVoidConfirm(docNo: any) {
//   return new Promise((resolve, reject) => {
//     // Call the service to void the shipment
//     this.shipNowService.sendVoidShipment(docNo).subscribe({
//       next: (data) => {
//         // If the shipment is successfully voided, update the status and tracking number in localStorage
//         const storedResponses = JSON.parse(localStorage.getItem('shipmentResponses') || '[]');
        
//         // Search for the document number in stored responses
//         const shipmentIndex = storedResponses.findIndex((shipment: any) => shipment?.HeaderInfo?.DocumentNumber === docNo.DocumentNumber);

//         if (shipmentIndex !== -1) {
//           // Update status to 'Cancelled' and remove TrackingNumber
//           storedResponses[shipmentIndex].HeaderInfo.Status = 'Cancelled';
//           delete storedResponses[shipmentIndex].Packages?.[0]?.TrackingNumber; // Remove the TrackingNumber field

//           // Save the updated responses back to localStorage
//           localStorage.setItem('shipmentResponses', JSON.stringify(storedResponses));
          
//           console.log('Shipment voided and updated:', storedResponses[shipmentIndex]);
//           this.loadStoredResponses();
//           this.cdr.detectChanges();
//           resolve(data);
//         } else {
//           console.warn('Shipment not found in localStorage for DocNo:', docNo);
//         }

//         // Resolve the promise with the data
//         resolve(data);
//       },
//       error: (err) => {
//         console.error('Error in void shipment:', err);
//         this.warningPopup.showWarning('Error processing shipment cancellation. Please try again.');
//         reject(err);
//       }
//     });
//   });
// }
onVoidConfirm(docNo: any) {
  return new Promise((resolve, reject) => {
    // Call the service to void the shipment
    this.shipNowService.sendVoidShipment(docNo).subscribe({
      next: (data) => {
        // First, try to get stored responses from localStorage
        let storedResponses = JSON.parse(localStorage.getItem('shipmentResponses') || '[]');
        
        // Search for the document number in the stored responses
        let shipmentIndex = storedResponses.findIndex((shipment: any) => shipment?.HeaderInfo?.DocumentNumber === docNo.DocumentNumber);

        if (shipmentIndex !== -1) {
          // If found in localStorage, update the status to 'Cancelled' and remove TrackingNumber
          storedResponses[shipmentIndex].HeaderInfo.Status = 'Cancelled';
          delete storedResponses[shipmentIndex].Packages?.[0]?.TrackingNumber; // Remove the TrackingNumber field
          const alertSound = new Audio('../../../../assets/sounds/shippingdone.mp3');
          this.isProcessing = false;   // Path to your sound file
          this.additionalInfo = "";
          alertSound.play().catch(error => {
              console.error("Error playing sound:", error);
          });
          // Save the updated responses back to localStorage
          // localStorage.setItem('shipmentResponses', JSON.stringify(storedResponses));
          // console.log('Shipment voided and updated from localStorage:', storedResponses[shipmentIndex]);
          localStorage.setItem('shipmentResponses', JSON.stringify(storedResponses));
          localStorage.setItem('shipmentTimestamp', Date.now().toString());
          this.loadStoredResponses();
          this.cdr.detectChanges(); // Manually trigger change detection
          resolve(data);
        } else {
          // If not found in localStorage, fetch the data from the API
          // this.xfservice.getOpenOrders({ "DocumentNumber": docNo.DocumentNumber }).subscribe((apiData) => {
            // Assuming the API returns a shipment structure similar to the initial payload
            const shipment = this.sendFilteredData?.[0];
            console.log("shipment",shipment);

            if (shipment) {
              // Update status to 'Cancelled' and remove TrackingNumber
              shipment.HeaderInfo.Status = 'Cancelled';
              delete shipment.Packages?.[0]?.TrackingNumber; // Remove the TrackingNumber field

              // Add this shipment to the localStorage if it's not already there
              storedResponses.push(shipment);
              localStorage.setItem('shipmentResponses', JSON.stringify(storedResponses));
              localStorage.setItem('shipmentTimestamp', Date.now().toString());
              this.additionalInfo = "";
              this.loadStoredResponses();
              this.cdr.detectChanges(); // Manually trigger change detection
              const alertSound = new Audio('../../../../assets/sounds/shippingdone.mp3');
              this.isProcessing = false;   // Path to your sound file
              alertSound.play().catch(error => {
                  console.error("Error playing sound:", error);
              });
              resolve(data);
              console.log('Shipment voided and updated from API:', shipment);
            } else {
              console.warn('No shipment data found from API for DocNo:', docNo);
              this.warningPopup.showWarning('Error processing shipment cancellation. Shipment not found.');
              reject('Shipment not found');
            }
          // });
        }

        // Resolve the promise with the data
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
updateShipDate(payload){
  let shipDate = new Date(payload.HeaderInfo.ShipDate);
  let currentTime = new Date();

  // Set the time of the specific date to the current time
  shipDate.setHours(currentTime.getHours()  + 2);
  shipDate.setMinutes(currentTime.getMinutes());
  shipDate.setSeconds(currentTime.getSeconds());
  shipDate.setMilliseconds(currentTime.getMilliseconds());
  return shipDate;
}

disableShipBtn : boolean = false;
disableOpenBtn : boolean = false;
// filterShipRequests() {
//   console.log(this.shipRequests);

//   // Filter based on DocumentNumber matching the additionalInfo
//   this.filteredShipRequests = this.shipRequests.filter(item => {
//     return item.HeaderInfo.DocumentNumber === this.additionalInfo;
//   });
  
//   console.log(this.filteredShipRequests);
  
//   // Check if there are any filtered requests
//   if (this.filteredShipRequests.length > 0) {
//     const firstItem = this.filteredShipRequests[0];
//     const getShipped = firstItem.HeaderInfo.Status === "Shipped";
//     const getStatus = firstItem.HeaderInfo.Status === "Open";
//     if(getShipped)
//     {
//       this.disableShipBtn = false;
//       this.disableOpenBtn = true;
//     }
//     if(getStatus)
//       {
//         this.disableOpenBtn = false;
//         this.disableShipBtn = true;

//       }
//   } else {
//     // Reset button states if no items are filtered
//     this.disableShipBtn = false;
//     this.disableOpenBtn = false;
//   }
// }
sendFilteredData : any = [];
// filterShipRequests() {
//   console.log(this.shipRequests);

//   // Filter based on DocumentNumber matching the additionalInfo
//   const newFilteredRequests = this.shipRequests.filter(item => {
//     return item.HeaderInfo.DocumentNumber === this.additionalInfo;
//   });
  
//   console.log(newFilteredRequests);

//   // Append the new filtered requests to the existing filteredShipRequests array
//   this.sendFilteredData = newFilteredRequests;

//   // Check if there are any filtered requests
//   if (newFilteredRequests.length > 0) {
//     const firstItem = newFilteredRequests[0];
//     const getShipped = firstItem.HeaderInfo.Status === "Shipped";
//     const getStatus = firstItem.HeaderInfo.Status === "Open";

//     if (getShipped) {
//       this.disableShipBtn = false;
//       this.disableOpenBtn = true;
//     }

//     if (getStatus) {
//       this.disableOpenBtn = false;
//       this.disableShipBtn = true;
//     }
//   } else {
//     // Reset button states if no items are filtered
//     this.disableShipBtn = false;
//     this.disableOpenBtn = false;
//   }
// }

// Function to update or append new data based on DocumentNumber
updateFilteredShipRequests(newFilteredRequests: any[]) {
  newFilteredRequests.forEach(newRequest => {
      // Check if the request already exists in filteredShipRequests based on DocumentNumber
      const existingRequestIndex = this.filteredShipRequests.findIndex(request => 
          request.HeaderInfo.DocumentNumber === newRequest.HeaderInfo.DocumentNumber
      );

      if (existingRequestIndex !== -1) {
          // If the document exists, update the existing object
          this.filteredShipRequests[existingRequestIndex] = {
              ...this.filteredShipRequests[existingRequestIndex], 
              ...newRequest
          };
      } else {
          // If the document does not exist, add the new request to the array
          this.filteredShipRequests.push(newRequest);
      }
  });
}

filterShipRequests() {
  console.log(this.shipRequests);

  // Filter based on DocumentNumber matching the additionalInfo
  const newFilteredRequests = this.shipRequests.filter(item => {
    return item.HeaderInfo.DocumentNumber === this.additionalInfo;
  });

  console.log(newFilteredRequests);

  // Append the new filtered requests to the existing filteredShipRequests array

}
voidBtnEnable : boolean = false;
shipbtnDisable : boolean = true;
displayNotesDialog : boolean = false;
notes : any;
isAcknowledged;
getOpenOrders()
{ 
  if(!this.additionalInfo){
    this.warningPopup.showWarning("Please Enter the Request Id");
    return
  }
  this.loaderService.updateLoaderText('Please wait...');

  if(this.weightChangedFlag)
  {
    this.shipBatchNow();
  }
  else
  {
    this.sendFilteredData = [];
    let payload = this.additionalInfo;
    this.xfservice.getOpenOrders(payload).subscribe((data) => {
     console.log(data?.[0]?.details.HeaderInfo.Status);
     this.shipRequestPayloadData = data?.[0]?.details;
     let status = data?.[0]?.details.HeaderInfo.Status;
     let carrier = data?.[0]?.details.CarrierDetails.Carrier;
     this.notes = data?.[0]?.details.CarrierDetails.Note;
     this.consolidateId = data?.[0]?.details.HeaderInfo.ConsolidationId;

     let ServiceName = data?.[0]?.details.CarrierDetails.ServiceName;
   
     if(status === "Shipped")
     {
       this.voidBtnEnable = true;
       this.shipbtnDisable = true;
       this.messageService.add({
         key: 'tc',
         severity: 'error',
         summary: 'Quick Ship',
         detail: 'Shippment is already processed for this order.',
       });
       return;  // Exit if already processing
     }
     if((carrier === "" || carrier === null) && (ServiceName === null || ServiceName === "") )
       {
         this.voidBtnEnable = true;
         this.shipbtnDisable = true;
         this.messageService.add({
           key: 'tc',
           severity: 'error',
           summary: 'Quick Ship',
           detail: 'Carrier and Service is not selected please choose Carrier and Service.',
         });
        
         return;  // Exit if already processing
       } 
       if(( this.notes &&  this.notes !== "") )
        {
        this.displayNotesDialog = true;
        this.sendFilteredData = [data?.[0]?.details]  ;
          return;  // Exit if already processing
        }
     if(data.length == 0)
     {
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Quick Ship',
        detail: 'Invalid document number.Please enter a valid document number.',
      });
      return;  // Exit if al 
     }
     this.sendFilteredData = [data?.[0]?.details]  ;
     console.log(this.sendFilteredData);
   
     // if (this.isProcessing) {
     //   // console.log('Already processing, ignoring this Enter key press.');
     //    this.messageService.add({
     //      key: 'tc',
     //      severity: 'error',
     //      summary: 'Batch Shipment',
     //      detail: 'Already processing, ignoring this Enter key press.',
     //    });
     //    return;  // Exit if already processing
     //  }
     this.isProcessing = true;
     // Check if there are any filtered requests
     this.shipBatchNow()
    });
  }
 
}

isInputValid(): boolean {
  return this.additionalInfo.length >= 5;  // Set minimum character length (e.g., 3)
}




onEnter(): void {
  console.log('Enter key pressed!'); 
  if(this.sendFilteredData[0] === undefined)
    {
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Quick Ship',
        detail: 'Invalid document number.Please enter a valid document number.',
      });
      return;  // Exit if already processing
    }
  if (this.isProcessing) {
   // console.log('Already processing, ignoring this Enter key press.');
    this.messageService.add({
      key: 'tc',
      severity: 'error',
      summary: 'Batch Shipment',
      detail: 'Already processing, ignoring this Enter key press.',
    });
    return;  // Exit if already processing
  }
// Check if this logs
this.shipBatchNow().finally(() => {
// Reset the flag when processing is done
}); // Optionally call filterShipRequests
}



 // Load the filtered data from localStorage if available and not expired
//  loadStoredResponses() {
//   const storedResponses = JSON.parse(localStorage.getItem('shipmentResponses') || '[]');
//   const storedTimestamp = localStorage.getItem('shipmentTimestamp');

//   // Check if the stored responses exist
//   if (storedResponses && storedTimestamp) {
//     const storedDate = new Date(Number(storedTimestamp));
//     const currentDate = new Date();

//     // Reset to 12 AM for both storedDate and currentDate
//     storedDate.setHours(0, 0, 0, 0);
//     currentDate.setHours(0, 0, 0, 0);

//     // Compare dates; if they are the same, show the stored responses
//     if (storedDate.getTime() === currentDate.getTime()) {
//       console.log('Stored responses:', storedResponses);
      
//       // Loop through storedResponses and process each item
//       storedResponses.forEach((item: any) => {
//         const details = item;
//         console.log('Processing details:', details);
    
//         // Handling Status and Open/Close logic
//         if (details?.HeaderInfo?.Status === 'Open') {
//           details.items = this.generateOpenItems(details);
//           details.isOpenStatus = true;
//           console.log('Status is Open:', details);
//         } else if (details?.HeaderInfo?.Status === 'Shipped') {
//           details.items = this.generateItems(details);
//           details.isOpenStatus = false;
//           console.log('Status is Shipped:', details);
//         } else if (details?.HeaderInfo?.Status === 'Cancelled') {
//           details.items = this.generateItems(details);
//           details.isOpenStatus = false;
//           console.log('Status is Cancelled:', details);
//         } else {
//           details.items = this.generateItems(details);
//           details.isOpenStatus = false;
//           console.log('Status is Other:', details);
//         }
    
//         // Handling TrackingNumber
//         if (details?.Packages && details.Packages.length > 0) {
//           const trackingNumber = details.Packages.find(pkg => pkg.TrackingNumber)?.TrackingNumber;
//           details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
//           console.log('Tracking number:', details.TrackingNumber);
//         }
    
//         // Handling CarrierDetails and ServiceName
//         if (details?.CarrierDetails) {
//           console.log('CarrierDetails found:', details.CarrierDetails);
//           const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
//           console.log('ServiceName to match:', serviceCodeToMatch);
//           console.log('ServiceName to match:', this.locationData?.carrierservices);
    
//           const matchedService = this.locationData?.carrierservices.find(service => service.ServiceCode === serviceCodeToMatch);
//           console.log('Matched service:', matchedService);
    
//           if (matchedService) {
//             const serviceName = matchedService.ServiceName;
//             console.log('Matched Service:', matchedService);
//             console.log('Service name found:', serviceName);
            
//             // Push updated details to shipRequests
//             this.shipRequests.push({
//                 ...details,
//                 TrackingNumber: details?.TrackingNumber,
//                 ServiceName: serviceName,
//             });
    
//             console.log('Updated shipRequests:', this.shipRequests);
//           } else {
//             console.log('No matched service found for:', details?.TrackingNumber);
//           }
//         } else {
//           console.log('No CarrierDetails found for:', details);
//         }
//       });
//        console.log("this.shipRequests",this.shipRequests);
//       // After processing all items, update filteredShipRequests
//       this.filteredShipRequests = [...this.shipRequests];  // Copy the updated shipRequests
    
//       console.log('Updated filteredShipRequests:', this.filteredShipRequests);
    
//     } else {
//       // Clear old data if the stored date is not today
//       console.log('Stored date is not today, clearing old data');
//       localStorage.removeItem('shipmentResponses');
//       localStorage.removeItem('shipmentTimestamp');
//     }    
    
//   }
// }
loadStoredResponses() {
  const storedResponses = JSON.parse(localStorage.getItem('shipmentResponses') || '[]');
  const storedTimestamp = localStorage.getItem('shipmentTimestamp');

  // Check if the stored responses exist
  if (storedResponses && storedTimestamp) {
    const storedDate = new Date(Number(storedTimestamp));
    const currentDate = new Date();

    // Reset to 12 AM for both storedDate and currentDate
    storedDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);

    // Compare dates; if they are the same, show the stored responses
    if (storedDate.getTime() === currentDate.getTime()) {
      console.log('Stored responses:', storedResponses);
      
      // Loop through storedResponses and process each item
      storedResponses.forEach((item: any) => {
        const details = item;
        console.log('Processing details:', details);
    
        // Handling Status and Open/Close logic
        if (details?.HeaderInfo?.Status === 'Open') {
          details.items = this.generateOpenItems(details);
          details.isOpenStatus = true;
          console.log('Status is Open:', details);
        } else if (details?.HeaderInfo?.Status === 'Shipped') {
          details.items = this.generateItems(details);
          details.isOpenStatus = false;
          console.log('Status is Shipped:', details);
        } else if (details?.HeaderInfo?.Status === 'Cancelled') {
          details.items = this.generateItems(details);
          details.isOpenStatus = false;
          console.log('Status is Cancelled:', details);
        } else {
          details.items = this.generateItems(details);
          details.isOpenStatus = false;
          console.log('Status is Other:', details);
        }
    
        // Handling TrackingNumber
        if (details?.Packages && details.Packages.length > 0) {
          const trackingNumber = details.Packages.find(pkg => pkg.TrackingNumber)?.TrackingNumber;
          details.TrackingNumber = trackingNumber || ''; // Default if no tracking number is found
          console.log('Tracking number:', details.TrackingNumber);
        }
    
        // Handling CarrierDetails and ServiceName
        if (details?.CarrierDetails) {
          console.log('CarrierDetails found:', details.CarrierDetails);
          const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
          console.log('ServiceName to match:', serviceCodeToMatch);
          console.log('ServiceName to match:', this.carrierServices);
          // Iterate through the carrierservices array and update the matching object
          this.carrierServices.forEach(service => {
            if (
                service.CarrierName === "RL" &&
                service.ServiceName === "Standard" &&
                service.ServiceCode === "STF"
            ) {
                service.ServiceCode = "STD"; // Update ServiceCode
            }
          });
          const matchedService = this.carrierServices.find(service => service.ServiceCode === serviceCodeToMatch);
          console.log('Matched service:', matchedService);
    
          if (matchedService) {
            const serviceName = matchedService.ServiceName;
            console.log('Matched Service:', matchedService);
            console.log('Service name found:', serviceName);
            
            // Check if the item with the same TrackingNumber already exists in shipRequests
            // const existingItem = this.shipRequests.find(req => req.HeaderInfo.DocumentNumber === details.HeaderInfo.DocumentNumber);
            // if (!existingItem) {
            //   // Push updated details to shipRequests only if not already present
            //   this.shipRequests.push({
            //       ...details,
            //       TrackingNumber: details?.TrackingNumber,
            //       ServiceName: serviceName,
            //   });
    
            //   console.log('Updated shipRequests:', this.shipRequests);
            // } else {
            //   console.log('Duplicate item detected for TrackingNumber:', details.HeaderInfo.DocumentNumber);
            // }
            const existingItemIndex = this.shipRequests.findIndex(req => req.HeaderInfo.DocumentNumber === details.HeaderInfo.DocumentNumber);

if (existingItemIndex === -1) {
  // If no existing item is found, push the new item
  this.shipRequests.push({
    ...details,
    TrackingNumber: details?.TrackingNumber,
    ServiceName: serviceName,
  });
  console.log('Updated shipRequests:', this.shipRequests);
} else {
  // Update the existing item with new details
  this.shipRequests[existingItemIndex] = {
    ...this.shipRequests[existingItemIndex], // Keep existing properties
    ...details, // Overwrite with new details
    TrackingNumber: details?.TrackingNumber, // Explicitly set updated TrackingNumber
    ServiceName: serviceName, // Explicitly set updated ServiceName
  };
  console.log('Updated existing item in shipRequests:', this.shipRequests[existingItemIndex]);
}

          } else {
            console.log('No matched service found for:', details?.TrackingNumber);
          }
        } else {
          console.log('No CarrierDetails found for:', details);
        }
      });
      console.log("this.shipRequests", this.shipRequests);
      
      // After processing all items, update filteredShipRequests
      this.filteredShipRequests = [...this.shipRequests];
      this.initializeFilters();
       // Copy the updated shipRequests
      this.cdr.detectChanges();
      console.log('Updated filteredShipRequests:', this.filteredShipRequests);
    
    } else {
      // Clear old data if the stored date is not today
      console.log('Stored date is not today, clearing old data');
      localStorage.removeItem('shipmentResponses');
      localStorage.removeItem('shipmentTimestamp');
    }    
    
  }
}

filterFields = [
  {
    id: 'locationName',
    label: 'Location Name',
    type: 'dropdown',
    options: this.generateFilterOptions('LocationName'),
    optionLabel: 'name',
    optionValue: 'value',
    selectedValue: null,
  },
  {
    id: 'carrier',
    label: 'Carrier',
    type: 'dropdown',
    options: this.generateFilterOptions('Carrier'),
    optionLabel: 'name',
    optionValue: 'value',
    selectedValue: null,
  },
  {
    id: 'status',
    label: 'Status',
    type: 'dropdown',
    options: this.generateFilterOptions('Status'),
    optionLabel: 'name',
    optionValue: 'value',
    selectedValue: null,
  },
  {
    id: 'search',
    label: 'Search',
    type: 'text',
    placeholder: 'Enter keyword',
    selectedValue: '',
  },
];

generateFilterOptions(fieldPath: string): any[] {
  const resolveNested = (obj: any, path: string): any => {
    return path.split('.').reduce((prev, curr) => prev && prev[curr], obj);
  };

  const uniqueValues = new Set(
    this.filteredShipRequests.map((request) =>
      resolveNested(request, fieldPath)
    )
  );

  return Array.from(uniqueValues).map((value) => ({
    name: value || 'Unknown', // Handle null/undefined values
    value: value,
  }));
}
getDropdownOptions(options: any[]): any[] {
  return [{ label: 'Select', value: null }, ...options];
}

initializeFilters() {
  if (this.filteredShipRequests?.length) {
    this.filterFields = [
      {
        id: 'carrier',
        label: 'Carrier',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select" }, ...this.generateFilterOptions('CarrierDetails.Carrier')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'serviceName',
        label: 'Service Name',
        type: 'dropdown',
        options: [{ label: 'Select', value: null ,name:"Select" }, ...this.generateFilterOptions('ServiceName')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocompany',
        label: 'Ship To Company',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('ShipTo.COMPANY')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocity',
        label: 'Ship To City',
        type: 'dropdown',
        options: [{ label: 'Select', value: null ,name:"Select" }, ...this.generateFilterOptions('ShipTo.CITY')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocontact',
        label: 'Ship To Contact',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('ShipTo.CONTACT')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shiptocountry',
        label: 'Ship To Country',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('ShipTo.COUNTRY')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'status',
        label: 'Status',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('HeaderInfo.Status')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
      {
        id: 'shipmenttype',
        label: 'Shipment Type',
        type: 'dropdown',
        options: [{ label: 'Select', value: null,name:"Select"  }, ...this.generateFilterOptions('HeaderInfo.ShipmentType')],
        optionLabel: 'name',
        optionValue: 'value',
        selectedValue: null,
      },
    ];
  }
}

// applyFilters() {
//   const appliedFilters = this.filterFields.filter(filter => filter.selectedValue != null);
//   console.log('Applied Filters:', appliedFilters); // Debugging to check if filters are being collected properly

//   if (appliedFilters.length) {
//     this.filteredShipRequests = this.filteredShipRequests.filter(request => {
//       return appliedFilters.every(filter => {
//         const fieldPath = this.getFilterPath(filter.id);  // Map the field id to the correct path
//         const selectedValue = filter.selectedValue;
//         console.log(`Checking filter: ${fieldPath} with value: ${selectedValue}`); // Debugging the field and value

//         const requestValue = this.getNestedValue(request, fieldPath);
//         console.log(`Request value for ${fieldPath}: ${requestValue}`); // Debugging the value retrieved from the request

//         return selectedValue == null || requestValue === selectedValue;
//       });
//     });
//     console.log('Filtered Ship Requests:', this.filteredShipRequests); // Debugging to check the filtered results
//   } else {
//     console.log('No filters selected.');
//     this.loadStoredResponses();

//   }
// }
applyFilters() {
  // Make a snapshot of the original filtered data
  const originalData = [...this.filteredShipRequests];
  console.log('Original Data Snapshot:', originalData); // Debugging to see the original data

  const appliedFilters = this.filterFields.filter(filter => filter.selectedValue != null);
  console.log('Applied Filters:', appliedFilters); // Debugging to check if filters are being collected properly

  if (appliedFilters.length) {
    // Apply the filters on the snapshot of data
    this.filteredShipRequests = originalData.filter(request => {
      return appliedFilters.every(filter => {
        const fieldPath = this.getFilterPath(filter.id);  // Map the field id to the correct path
        const selectedValue = filter.selectedValue;
        console.log(`Checking filter: ${fieldPath} with value: ${selectedValue}`); // Debugging the field and value

        const requestValue = this.getNestedValue(request, fieldPath);
        console.log(`Request value for ${fieldPath}: ${requestValue}`); // Debugging the value retrieved from the request

        return selectedValue == null || requestValue === selectedValue;
      });
    });
    console.log('Filtered Ship Requests:', this.filteredShipRequests); // Debugging to check the filtered results
  } else {
    console.log('No filters selected.');
    this.loadStoredResponses();
  }
}


getFilterPath(filterId: string): string {
  // Mapping filter ID to correct field path in the object
  const filterPaths: { [key: string]: string } = {
    "carrier": "CarrierDetails.Carrier",
    "serviceName":"ServiceName",
    "shiptocompany":"ShipTo.COMPANY",
    "shiptocity": "ShipTo.CITY",
    "shiptocontact" : "ShipTo.CONTACT",
    "shiptocountry" : "ShipTo.COUNTRY",
    "status" : "HeaderInfo.Status",
    "shipmenttype" : "HeaderInfo.ShipmentType"
    // Add more mappings here as needed
  };

  return filterPaths[filterId] || filterId; // Default to the provided filterId if no mapping found
}
getNestedValue(obj: any, path: string): any {
  const pathParts = path.split('.');
  let value = obj;
  
  for (let part of pathParts) {
    if (value && value.hasOwnProperty(part)) {
      value = value[part];
    } else {
      value = undefined;
      break;
    }
  }

  console.log(`getNestedValue for path ${path}: ${value}`); // Debugging to see the nested value being retrieved
  return value;
}

resetFilters() {
  this.loadStoredResponses();
  //this.filteredShipRequests = [...this.filteredShipRequests];
}

searchQueryFilter = '';

applySearch() {
  this.filteredShipRequests = this.filteredShipRequests.filter((row) =>
    Object.values(row).some((val) =>
      String(val).toLowerCase().includes(this.searchQueryFilter.toLowerCase())
    )
  );
}
exportToExcel(): void {
  const worksheetData = this.createExcelData(this.finalColumns, this.filteredShipRequests);
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(worksheetData);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Shipment Data');
  XLSX.writeFile(wb, 'shipment_data.xlsx');
}

// Map the header data to the actual shipment data
createExcelData(headers: any[], data: any[]): any[] {
  const formattedData = [];

  // Add header row to the Excel sheet
  const headerRow = headers.map(header => header.header);
  formattedData.push(headerRow);

  // Loop through each shipment data and map it to the header field names
  data.forEach((shipment) => {
    const row = headers.map(header => {
      const fields = header.fieldName.split('.');
      let value = shipment;
      fields.forEach(field => value = value ? value[field] : '');
      return value;
    });
    formattedData.push(row);
  });

  return formattedData;
}
checkDocumentNumber() {
  const docPattern = /^DN\d{9}$/; // Adjust pattern if needed (e.g., DN followed by 9 digits)
  if (this.additionalInfo && docPattern.test(this.additionalInfo)) {
    this.getandbindOpenOrders();  // Automatically call API once valid document number is entered
  }
}
ServiceName:any;
carrier : any;
weight : any;
length : any;
width : any;
height :any;

  // Helper method to show an error popup
 private showErrorPopup(message: string): void {
    this.loaderService.hide(); // Ensure the loader is hidden
    this.messageService.add({ severity: 'error', summary: 'Error', detail: message });
  }
  
getandbindOpenOrders()
{ 
  this.sendFilteredData = [];
 let payload = this.additionalInfo;
 
 this.xfservice.getOpenOrders(payload).subscribe((data) => {
  this.ServiceName = data?.[0]?.details.CarrierDetails.ServiceName;
  if(this.ServiceName === null || this.ServiceName === undefined) {
    this.warningPopup.showWarning("Service Name is missing")
    return;

  }
  console.log(data?.[0]?.details.HeaderInfo.Status);
  let status = data?.[0]?.details.HeaderInfo.Status;
  this.carrier = data?.[0]?.details.CarrierDetails.Carrier;
  this.weight = data?.[0]?.details.Packages?.[0]?.Weight || (data?.[0]?.details.Items?.[0]?.UnitWeight * data?.[0]?.details.Items?.[0]?.Quantity);
  let dimensionString = data?.[0]?.details.Packages?.[0]?.Dimension ||  data?.[0]?.details.Items?.[0]?.Dimension; // "5X3X2"
  
  console.log(this.ServiceName)
  if (dimensionString) {
    // Use 'this' to refer to instance properties
    [this.length, this.width, this.height] = dimensionString.split('X').map(Number); // Convert to numbers
    console.log(this.length, this.width, this.height); // Now you have length, width, and height as numbers
  }
   
  
  
  if(status === "Shipped")
  {
    this.voidBtnEnable = true;
    this.shipbtnDisable = true;
    this.messageService.add({
      key: 'tc',
      severity: 'error',
      summary: 'Quick Ship',
      detail: 'Shippment is already processed for this order.',
    });
    return;  // Exit if already processing
  }
  if((this.carrier === "" || this.carrier === null) && (this.ServiceName === null || this.ServiceName === "") )
    {
      this.voidBtnEnable = true;
      this.shipbtnDisable = true;
      this.messageService.add({
        key: 'tc',
        severity: 'error',
        summary: 'Quick Ship',
        detail: 'Carrier and Service is not selected please choose Carrier and Service.',
      });
      return;  // Exit if already processing
    }
  if(data.length > 0)
  {

  }
  else
  {
    this.messageService.add({
      key: 'tc',
      severity: 'error',
      summary: 'Quick Ship',
      detail: 'Invalid document number.Please enter a valid document number.',
    });
    return;  // Exit if al 
  }
  this.sendFilteredData = [data?.[0]?.details];

  if (this.sendFilteredData?.[0]?.CarrierDetails) {
    const serviceCodeToMatch = this.sendFilteredData[0].CarrierDetails.ServiceName;
    
    // Find the matched service based on the service code
    const matchedService = this.carrierServices.find(
      (service) => service.ServiceCode === serviceCodeToMatch
    );
  
    // Determine the service name to assign
    const serviceName = matchedService ? matchedService.ServiceName : this.sendFilteredData[0].CarrierDetails.ServiceName;
  
    // Update the first object in sendFilteredData with the new service name
    this.sendFilteredData[0].ServiceName = serviceName;
  }
  
  // Correctly access ServiceName from the updated object
  this.ServiceName = this.sendFilteredData[0]?.ServiceName; // Now it should reflect the updated value
  console.log(this.sendFilteredData);
  

  // if (this.isProcessing) {
  //   // console.log('Already processing, ignoring this Enter key press.');
  //    this.messageService.add({
  //      key: 'tc',
  //      severity: 'error',
  //      summary: 'Batch Shipment',
  //      detail: 'Already processing, ignoring this Enter key press.',
  //    });
  //    return;  // Exit if already processing
  //  }
  this.isProcessing = true;
  // Check if there are any filtered requests
//  this.shipBatchNow()
 });
}
displayPHDSolution : boolean = false;
phWe;
phL;
phW;
phH;
base64Image : any;
// triggerWeightScaleAPI() {
//   this.loaderService.show();
//   this.loaderService.updateLoaderText('Fetching Weight and Dims... Please wait.');

 

//   this.ShipNowService.triggerWeightScale().subscribe(
//     (response: any) => {
//       try {
//         if (response.errorCode !== 0) {
//           // Handle API-level error
//           this.showErrorPopup(response.errorMessage || 'An unexpected error occurred while fetching weight and dimensions.');
//           this.loaderService.updateLoaderText('Please wait...');
//           return;
//         }

//         const measurement = response.measuredObjects?.[0];
//         console.log("measurement",measurement);

//         // Check for measurement errors
//         if (measurement?.errorCode !== 0) {
//           this.showErrorPopup(measurement.errorMessage || 'An error occurred while measuring dimensions.');
//           this.loaderService.updateLoaderText('Please wait...');
//           return;
//         }

//         // Extract and map values if no errors
//         const weight = response.weight;
//         this.phWe = weight;

//         const length = measurement['length'];
//         this.phL = length;
//         const width = measurement.width;
//         this.phW = width;

//         const height = measurement.height;
//         this.phH = height;


//         // Update the specific row in the packedItems array


//         // Call transaction image API
//         const referenceNumber = response?.transactionId;
//         console.log("referenceNumber",referenceNumber);
//      //   const apiUrl = `https://api.ece.phdsolutions.ca/api/transactionimage/${referenceNumber}`;
//      this.ShipNowService.getPHDSolutionImage(referenceNumber)
//      .pipe(retry(3)) // Retries the API call up to 3 times before failing
//      .subscribe(
//        (transactionResponse: Blob) => {
//          this.displayPHDSolution = true;
//          this.base64Image = URL.createObjectURL(transactionResponse);
//        },
//        (transactionError) => {
//          console.error('Error calling transaction image API:', transactionError);
//          this.loaderService.updateLoaderText('Please wait...');
//          this.showErrorPopup('Failed to retrieve transaction image after multiple attempts. Please try again.');
//        }
//      );
    
//       } catch (error) {
//         console.error('Unexpected error occurred:', error);
//         this.loaderService.updateLoaderText('Please wait...');
//         this.showErrorPopup('An unexpected error occurred. Please try again.');
//       }
//     },
//     (error) => {
//       console.error('Error triggering weight scale API:', error);
//       this.loaderService.updateLoaderText('Please wait...');
//       this.showErrorPopup('Failed to trigger weight scale. Please check your connection and try again.');
//     }
//   );
// }
  triggerWeightScaleAPI() {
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
  
weightChangedFlag : boolean = false;
submitWeigt() {
  console.log("this.sendFilteredData ",this.sendFilteredData );
  this.weightChangedFlag = true;
  // Set the values for length, width, height, and weight
  this.length = this.phL;
  this.width = this.phW;
  this.height = this.phH;
  this.weight = this.phWe;

  // Update the latest weight and dimension
  if (this.sendFilteredData && this.sendFilteredData.length > 0) {
      // Assuming you want to update the first package (Packages[0])
      const packageData = this.sendFilteredData[0]?.Items[0];

      if (packageData) {
          // Update the Dimension (concatenate length, width, height with "X" separator)
          packageData.Dimension = `${this.length}X${this.width}X${this.height}`;
          // Update the Weight
          packageData.Weight = this.weight;
          packageData.Image =  this.base64Image;

          // Optionally update other properties if necessary
          // For example, update ItemInfo for the product:
          if (packageData.ItemsInfo && packageData.ItemsInfo.length > 0) {
              const itemInfo = packageData.ItemsInfo[0];
              itemInfo.Weight = this.weight; // Update item weight if needed
              itemInfo.Dimension = `${this.length}X${this.width}X${this.height}`; // Update item dimension if needed
          }
      }
  }

  // Hide the display for PHDSolution after the update
  this.displayPHDSolution = false;

  // Log the updated data to see the result
  console.log(this.sendFilteredData);
}
@ViewChild('additionalInfoInput') additionalInfoInput: ElementRef;

clearAll()
{
  this.sendFilteredData = [];
  this.length = null;
  this.width = null;
  this.height = null;
  this.weight = null;
  this.ServiceName = null
  this.additionalInfo = "";
  this.additionalInfoInput.nativeElement.focus();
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


