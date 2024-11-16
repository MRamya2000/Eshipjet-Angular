import {
  Component,
  OnInit,
  Renderer2,
  ElementRef,
  ViewChild,
  HostListener,
  AfterViewChecked,
  Input,
  NgZone,
  ChangeDetectorRef,
  AfterViewInit,
  ViewContainerRef,
  ComponentFactoryResolver,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Message, CopilotchatbotService } from './copilotchatbot.service';
import { ERPSHIPService } from '../erpship.service';
import { MessageService } from 'primeng/api';
import { FormsModule } from '@angular/forms';
import { UserDataService } from '../services/user-data.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { DialogModule } from 'primeng/dialog';
import {
  DomSanitizer,
  HammerModule,
  SafeHtml,
} from '@angular/platform-browser';
import { SidebarService } from '../sidebar.service';
import {
  trigger,
  state,
  style,
  animate,
  transition,
} from '@angular/animations';
import {
  Gallery,
  GALLERY_CONFIG,
  GalleryConfig,
  GalleryItem,
  GalleryModule,
  ImageItem,
} from 'ng-gallery';
import { Lightbox, LightboxModule } from 'ng-gallery/lightbox';
import { GalleriaModule } from 'primeng/galleria';
import { QueryService } from '../services/query.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { ThemeService } from '../theme.service';
import { UtilityService } from './utility.service';
import { TableModule } from 'primeng/table';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-copilot',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    HammerModule,
    GalleryModule,
    LightboxModule,
    GalleriaModule,
    TableModule,
  ],
  templateUrl: './copilot.component.html',
  styleUrl: './copilot.component.scss',
  providers: [
    CopilotchatbotService,
    ERPSHIPService,
    MessageService,
    {
      provide: GALLERY_CONFIG,
      useValue: {
        autoHeight: true,
        imageSize: 'cover',
      } as GalleryConfig,
    },
  ],
  animations: [
    trigger('fadeOut', [
      state(
        'visible',
        style({
          opacity: 1,
        })
      ),
      state(
        'hidden',
        style({
          opacity: 0,
        })
      ),
      transition('visible => hidden', [animate('0.5s ease-out')]),
      transition('hidden => visible', [animate('0.5s ease-in')]),
    ]),
  ],
})
export class CopilotComponent
  implements OnInit, AfterViewChecked, AfterViewInit
{
  @ViewChild('chatContainer') private chatContainer: ElementRef;
  @ViewChild('chainIcon', { static: false }) chainIcon!: ElementRef;
  @ViewChild('connectPopupRef', { static: false }) connectPopupRef!: ElementRef;
  // @ViewChild('chatContainer') chatContainer!: ElementRef;
  @ViewChild('headerRef') headerRef!: ElementRef;
  @ViewChild('footerRef') footerRef!: ElementRef;

  adjustChatContainerHeight(): void {
    const headerHeight = this.headerRef?.nativeElement.offsetHeight || 0;
    const footerHeight = this.footerRef?.nativeElement.offsetHeight || 0;
    const chatContainerHeight =
      this.chatContainer?.nativeElement.offsetHeight || 0;
    const chatContainer = this.chatContainer?.nativeElement;
    const inputGroupHeight =
      document.querySelector('.input-group-wrapper')?.clientHeight || 0;

    const totalAvailableHeight = window.innerHeight - (220 + inputGroupHeight);

    // const firstChildDiv = this.chatContainer.nativeElement.querySelector(
    //   '.messageCont-open'
    // );

    if (chatContainerHeight) {
      (chatContainer as HTMLElement).style.height = `${totalAvailableHeight}px`; // Apply calculated height to the first child div
    }
    this.scrollToBottom();
  }
  showConnect: boolean = false;
  popupPosition: any;

  isColumnNumeric(key: string): boolean {
    if (!this.messages || this.messages.length === 0) return false;

    // Get the latest message
    const latestMessage = this.messages[this.messages.length - 1];

    if (
      latestMessage &&
      latestMessage.content &&
      latestMessage.content.content
    ) {
      return latestMessage.content.content.some((item) =>
        this.isNumber(item[key])
      );
    }

    return false;
  }
  showConnectCard: boolean = false;
  toggleConnectPop() {
    this.showConnectCard = !this.showConnectCard;
    if (this.showConnectCard) {
      // this.setPosition();
      this.cdr.detectChanges();
    }
  }
  toggleConnectPopup(): void {
    this.showConnect = !this.showConnect;
    if (this.showConnect) {
      // this.setPosition();
      this.cdr.detectChanges();
    }
  }
  @ViewChild('connectContainer') connectContainer: ElementRef;
  @ViewChild('connectContainerLog') connectContainerLog: ElementRef;

  @HostListener('document:click', ['$event.target'])
  public onClick(targetElement) {
    const chainIcon = targetElement.className.includes('chain-link-icon');
    const connectContainer =
      this.connectContainer &&
      !this.connectContainer.nativeElement.contains(targetElement);
    const connectContainerLog =
      this.connectContainerLog &&
      !this.connectContainerLog.nativeElement.contains(targetElement);
    if (!chainIcon && (connectContainer || connectContainerLog)) {
      this.showConnect = false; // Close the dialog if clicked outside
      this.showConnectCard = false;
    }
  }
  // setPosition(): void {
  //   if (this.chainIcon?.nativeElement) {
  //     const iconRect = this.chainIcon.nativeElement.getBoundingClientRect();
  //     this.popupPosition = {
  //       position: 'absolute',
  //       left: `${iconRect.left + window.scrollX}px`, // Align horizontally with the icon
  //       top: `${iconRect.top + window.scrollY}px`, // Align vertically with the icon
  //       transform: 'translateY(-120%)', // Center vertically if needed
  //     };
  //   }
  // }
  // }
  isCollapsed = false;
  isSidebarOpen = false;
  responsiveOptions: any[] = [
    {
      breakpoint: '1024px',
      numVisible: 5,
    },
    {
      breakpoint: '768px',
      numVisible: 3,
    },
    {
      breakpoint: '560px',
      numVisible: 1,
    },
  ];
  galleryId = 'myLightbox';
  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
  showLogo: boolean = true;
  newChat() {}
  actions = [
    {
      label: 'Show all Shipments',
      image: '../../assets/images/delayedshipment.png',
      listener: () => {
        this.value = 'show all shipments';
        this.sendMessage();
        this.cdr.detectChanges();
      },
    },
    {
      label: 'Country Wise Shipments',
      image: '../../assets/images/highpriorityshipment.png',
      listener: () => {
        this.value = 'show me country wise shipments';
        this.sendMessage();
        this.cdr.detectChanges();
      },
    },
    {
      label: 'Orders with Open Status',
      image: '../../assets/images/lucide_truck.png',
      listener: () => {
        this.value = 'show orders with open status';
        this.sendMessage();
        this.cdr.detectChanges();
      },
    },
    // {
    //   label: 'High Value Shipments',
    //   image: '../../assets/images/solar_box-outline.png',
    //   listener: () => {
    //     this.value= "show me delayed shipments"
    //     this.sendMessage();
    //     this.cdr.detectChanges();
    //   }
    // },
  ];

  connectList = [
    {
      label: 'Connect to SAP S/4 HANA',
      icon: 'assets/images/sap.png',
    },
    {
      label: 'Connect to Sage',
      icon: 'assets/images/sage.png',
    },
    {
      label: 'Connect to Microsoft Dynamics 365',
      icon: 'assets/images/microsoft-dynamics.png',
    },
    {
      label: 'Connect to Salesforce',
      icon: 'assets/images/salesforce.png',
    },
    {
      label: 'Connect to Infor M3',
      icon: 'assets/images/infor.png',
    },
    {
      label: 'Connect to Oracle EBS Cloud',
      icon: 'assets/images/oracle.png',
    },
  ];

  // Additional logic to handle chat input and communication with the backend

  messages: Message[] = [];

  base64Image: string = '';
  showImage: boolean = false;
  trackmsgfedex: any = '';
  trackmsgups: any = '';
  carrierNamefedex: string = '';
  carrierNameups: string = '';

  clearShip: any = {};
  shipment: any = {};
  checkspc: Boolean;
  trackmsg: any = '';
  //super master data
  Original_LocationMasterData: any;
  LocationMasterData: any;

  gridData: any[] = [];
  lowestPrice: number | null = null;

  galleryImages: any;
  galleryImagesPdf: any;
  value: any;
  copilotInputMsg: string = '';
  username: String;
  timeOfDay: string = '';
  copilotColumns;
  rateColumns;
  columns: {
    header: string;
    alias: string;
    align: string;
    extraText?: string;
  }[] = []; // Array to define columns
  lowestValueIndex: number = 0;
  userData: any;
  userid: any;
  respusername: any;
  trackcolumns: {
    header: string;
    alias: string;
    align: string;
    extraText?: string;
    width: string;
    height: string;
  }[] = [];

  colorDots: string[] = [
    '#ff0000',
    '#ffa500',
    '#ffff00',
    '#008000',
    '#0000ff',
    '#4b0082',
    '#ee82ee',
  ]; // Color dots array
  expandedRowIndex: number | null = null; // Keep track of the expanded row

  showGrid: boolean = false;

  openImageDialog: boolean = false;
  shipImageContent: { docType: string; content: string } = {
    docType: '',
    content: '',
  };
  carrierName: string = '';
  shippingLabelDetails: any;
  currentIndex: number = 0;
  getKeys(obj: any): string[] {
    return Object.keys(obj);
  }

  getTransitDays(expectedDeliveryDate: Date): number {
    const today = new Date();
    const expectedDate = new Date(expectedDeliveryDate);
    const timeDiff = expectedDate.getTime() - today.getTime(); // difference in milliseconds
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); // convert to days
    return dayDiff >= 0 ? dayDiff : 0; // return 0 if negative (past date)
  }

  downloadSimpleExcel(data): void {
    const content = data?.content?.content;

    if (Array.isArray(content) && content.length > 0) {
      // Step 1: Get all unique keys from all objects in the array
      const keys = Array.from(
        new Set(content.flatMap((item) => Object.keys(item)))
      );

      // Step 2: Transform data to ensure each row has all keys
      const transformedData = content.map((item) =>
        keys.reduce((acc, key) => {
          acc[key] =
            item[key] !== undefined && item[key] !== null ? item[key] : 'N/A'; // Handle null/undefined
          return acc;
        }, {})
      );

      // Step 3: Create a new worksheet
      const worksheet: XLSX.WorkSheet =
        XLSX.utils.json_to_sheet(transformedData);

      // Step 4: Create a new workbook
      const workbook: XLSX.WorkBook = {
        Sheets: { Data: worksheet },
        SheetNames: ['Data'],
      };

      // Step 5: Convert the workbook to a buffer
      const excelBuffer: any = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array',
      });

      // Step 6: Save the Excel file
      this.saveAsExcelFile(
        excelBuffer,
        `copilot-data-${data.content.copilotInputMsg.replace(/\s/g, '_')}`
      );
    } else {
      console.error('No valid data available to download.');
    }
  }

  // Helper method to save the Excel file
  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
    });
    saveAs(data, `${fileName}.xlsx`);
  }

  // // Helper method to save the Excel file
  // private saveAsExcelFile(buffer: any, fileName: string): void {
  //   const data: Blob = new Blob([buffer], {
  //     type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
  //   });
  //   saveAs(data, `${fileName}.xlsx`);
  // }
  currentTheme: string = 'light'; // Default theme
  constructor(
    public CopilotchatbotService: CopilotchatbotService,
    private xfservice: ERPSHIPService,
    public messageService: MessageService,
    private userContext: UserDataService,
    private http: HttpClient,
    private renderer: Renderer2,
    private el: ElementRef,
    private sanitizer: DomSanitizer,
    private sidebarService: SidebarService,
    private ngZone: NgZone,
    public gallery: Gallery,
    private lightbox: Lightbox,
    private queryService: QueryService,
    private cdr: ChangeDetectorRef,
    private themeService: ThemeService,
    private utilityService: UtilityService,
    private resolver: ComponentFactoryResolver
  ) {
    this.userData = this.userContext.getDecryptedCookie('usercontext');
  }

  get logoState() {
    return this.showLogo ? 'visible' : 'hidden';
  }
  loadDataType;
  columnWidths: { [key: string]: number } = {};
  columnKeys: string[] = [];
  totalMinWidth: number = 0;

  @ViewChild('copilotTableContainer') copilotTableContainer: ElementRef;
  @ViewChild('copilotSimpleTableContainer')
  copilotSimpleTableContainer: ElementRef;
  firstFiveColumnWidth: number = 0;
  public formatKey(key: string): string {
    return key.replace(/_/g, ' ');
  }
  isInputGroupWrapper: boolean;
  transformedData: any;

  ngOnInit(): void {
    // this.sendMessage();
    this.isInputGroupWrapper = true;
    this.sidebarService.sidebarState$.subscribe((state: boolean) => {
      this.isSidebarOpen = state;
      console.log('Sidebar state changed:', state); // Check if state change is triggered
      this.ngZone.run(() => {
        if (this.isSidebarOpen) {
          this.renderer.addClass(document.body, 'sidebar-open');
        } else {
          this.renderer.removeClass(document.body, 'sidebar-open');
        }
      });
    });
    this.getUserDetails();
    this.xfservice.getUserProfile(this.userid).subscribe((val) => {
      const objdata = val;
      this.respusername = objdata[0].details?.FirstName;
      this.timeOfDay = this.getTimeOfDay();
    });
    // this.CopilotchatbotService.data$.subscribe((transformedData) => {
    //   this.processResponseData(transformedData);
    // });
    this.CopilotchatbotService.conversation.subscribe((val) => {
      console.log(val);
      this.startTypingEffect(1, val[0].content);
      this.messages = this.messages.concat(val);

      if (this.messages.length > 0) {
        // const shippingLabelMessage = this.messages.find(
        //   (message) => message.type === 'shipping-label-array'
        // );

        let shippingLabelMessage = null;
        let singleShippingLabelMessage = null;
        let copilotJsonArrayMessage = null;

        for (let i = this.messages.length - 1; i >= 0; i--) {
          if (this.messages[i].type === 'shipping-label-array') {
            shippingLabelMessage = this.messages[i];
            break;
          }
        }
        for (let i = this.messages.length - 1; i >= 0; i--) {
          if (this.messages[i].type === 'shipping-label') {
            singleShippingLabelMessage = this.messages[i];
            break;
          }
        }
        for (let i = this.messages.length - 1; i >= 0; i--) {
          if (this.messages[i].type === 'copilot-json-array') {
            copilotJsonArrayMessage = this.messages[i];
            break;
          }
        }
        if (shippingLabelMessage) {
          console.log('here');

          this.shippingLabelDetails = shippingLabelMessage.content;
          console.log('messages here', this.shippingLabelDetails);

          const shippingDocuments =
            this.shippingLabelDetails.successLabel.flatMap(
              (detail) => detail.shippingDocuments || []
            ); // Flatten the array of shippingDocuments

          const filteredDocuments = shippingDocuments.filter(
            (doc) =>
              (doc.contentType === 'LABEL' || doc.contentType === 'Label') &&
              doc.docType !== 'PDF'
          );
          const filteredDocumentsPdf = shippingDocuments.filter(
            (doc) =>
              (doc.contentType === 'LABEL' || doc.contentType === 'Label') &&
              doc.docType === 'PDF'
          );

          const encodedLabels = filteredDocuments.flatMap(
            (doc) => doc.encodedLabel || []
          );

          // Create gallery images from encoded labels as Blob URLs
          this.galleryImagesPdf = filteredDocumentsPdf.map((doc, index) => {
            const image = doc.encodedLabel; // Assuming there's only one encoded label per document

            const byteCharacters = atob(image); // Decode base64 string
            const byteNumbers = new Array(byteCharacters.length);

            // Convert to byte array
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }

            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'image/png' }); // Create a Blob
            const blobUrl = URL.createObjectURL(blob); // Create a Blob URL

            // Get the tracking number for the current document
            //const trackingNumber = this.shippingLabelDetails[index]?.Packages[0]?.TrackingNumber || 'No Tracking Number'; // Use the current index to get the right tracking number

            return new ImageItem({
              src: blobUrl,
              thumb: blobUrl,
              // alt: `Tracking Number: ${trackingNumber} | Carrier: ${this.shippingLabelDetails[index].CarrierDetails.Carrier}`, // Constructing alt text
            });
          });
          this.galleryImages = filteredDocuments.map((doc, index) => {
            const image = doc.encodedLabel; // Assuming there's only one encoded label per document

            const byteCharacters = atob(image); // Decode base64 string
            const byteNumbers = new Array(byteCharacters.length);

            // Convert to byte array
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }

            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'image/png' }); // Create a Blob
            const blobUrl = URL.createObjectURL(blob); // Create a Blob URL

            // Get the tracking number for the current document
            //const trackingNumber = this.shippingLabelDetails[index]?.Packages[0]?.TrackingNumber || 'No Tracking Number'; // Use the current index to get the right tracking number

            return new ImageItem({
              src: blobUrl,
              thumb: blobUrl,
              // alt: `Tracking Number: ${trackingNumber} | Carrier: ${this.shippingLabelDetails[index].CarrierDetails.Carrier}`, // Constructing alt text
            });
          });

          shippingLabelMessage.content.galleryImages = this.galleryImages;
          const galleryRef = this.gallery.ref(this.galleryId);
          galleryRef.load(this.galleryImages);
        }
        if (singleShippingLabelMessage) {
          // this.shippingLabelDetails = singleShippingLabelMessage.content;
          const base64Code = singleShippingLabelMessage.content.encodedLabel;
          const byteCharacters = atob(base64Code); // Decode base64 string
          const byteNumbers = new Array(byteCharacters.length);

          // Convert to byte array
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }

          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: 'image/png' }); // Create a Blob
          const blobUrl = URL.createObjectURL(blob); // Create a Blob URL

          const galleryItem = new ImageItem({
            src: blobUrl,
            thumb: blobUrl,
            // alt: `Tracking Number: ${trackingNumber} | Carrier: ${this.shippingLabelDetails[index].CarrierDetails.Carrier}`, // Constructing alt text
          });

          this.galleryImages = [galleryItem];

          singleShippingLabelMessage.content.galleryImages = this.galleryImages;
          /*console.log('Gallery Images:', this.galleryImages);
          console.log('Gallery Image for a message ', singleShippingLabelMessage);
          console.log('Total Image for a message ', this.messages);*/
          const galleryRef = this.gallery.ref(this.galleryId);
          galleryRef.load(this.galleryImages);
        }
        if (copilotJsonArrayMessage) {
          this.transformedData = copilotJsonArrayMessage.content.content;
        }
      } else if (
        this.messages[1]?.type === 'json-array' &&
        this.messages[1]?.content.length > 0
      ) {
        const values = this.messages[1].content.map((item) =>
          parseFloat(item['discountFreight'])
        );
        const minValue = Math.min(...values);

        this.lowestValueIndex = values.indexOf(minValue);
      } else if (
        this.messages[1]?.type === 'copilot-json-array' &&
        this.messages[1]?.content.length > 0
      ) {
        console.log('messages', this.messages[1]?.content);
      }
      this.scrollToBottom();
      // this.CopilotchatbotService.messages = this.messages;
    });
    this.copilotColumns = this.utilityService.getCopilotColumns();
    this.rateColumns = this.utilityService.getRateColumns();
    this.columns = [
      { header: 'Carrier', alias: 'Carrier', align: 'left' },
      { header: 'serviceName', alias: 'Service Name', align: 'left' },
      { header: 'publishedFreight', alias: 'Published Rate$', align: 'right' },
      { header: 'discountFreight', alias: 'Discounted Rate$', align: 'right' },
      {
        header: 'transitDay',
        alias: 'Estimated Delivery Days',
        align: 'center',
      },
      { header: 'expectedDeliveryDate', alias: 'Arrival On', align: 'center' },
    ];

    this.trackcolumns = [
      {
        header: 'start',
        alias: 'Date Timestamp',
        align: 'center',
        width: '40%',
        height: '37px',
      },
      {
        header: 'description',
        alias: 'Status',
        align: 'left',
        width: '40%',
        height: '37px',
      },
      {
        header: 'location',
        alias: 'Location',
        align: 'left',
        width: '40%',
        height: '37px',
      },
    ];

    this.themeService.currentTheme$.subscribe((theme) => {
      this.currentTheme = theme;
    });
  }

  isDarkTheme(): boolean {
    return this.currentTheme === 'dark';
  }

  ngAfterViewInit(): void {}

  getValue(item: any, fieldName: string): any {
    return this.utilityService.getNestedValue(item, fieldName);
  }
  isNumber(value: any): boolean {
    const identifyDataType = !isNaN(parseFloat(value)) && isFinite(value);
    return identifyDataType;
  }
  onImageClick(event: any): void {
    this.currentIndex = event.index;
  }
  openInFullScreen(index: number) {
    this.lightbox.open(index, this.galleryId, {
      panelClass: 'fullscreen',
    });
  }
  downloadImage(blobUrl: any, filename: string) {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename; // Specify the filename for download
    link.click();
  }
  userFeedback: string = ''; // Store user feedback

  downloadAll() {
    this.galleryImages.forEach((image) => {
      const link = document.createElement('a'); // Create a link element
      link.href = image.data.src; // Set the URL to the image src
      link.download = image.data.alt; // Set the download attribute to the alt text or any desired filename
      link.click(); // Trigger the download
    });
  }

  printAll() {
    const printWindow = window.open('', '_blank'); // Open a new window
    const printContent = this.galleryImages
      .map((image) => {
        return `<div style="text-align: center; margin: 20px;">
                  <img src="${image.data.src}" style="width: 100%; max-width: 600px; margin-bottom: 10px;" />
              </div>`; // Wrap each image in a div
      })
      .join(''); // Join all image elements into a single HTML string

    // Set the content of the new window and trigger the print dialog
    printWindow.document.write(`
      <html>
          <head>
              <title>Print Images</title>
              <style>
                  body {
                      margin: 0; /* Remove default margin */
                      padding: 0; /* Remove default padding */
                      text-align: center;
                  }
                  img {
                      max-width: 100%;
                      height: auto;
                  }
                  @media print {
                      img {
                          page-break-after: always; /* Ensure page break after each image */
                      }
                  }
              </style>
          </head>
          <body>
              ${printContent}
          </body>
      </html>
  `);

    printWindow.document.close(); // Close the document
    printWindow.focus(); // Focus on the new window before printing

    // Ensure the print dialog opens after the content has loaded
    setTimeout(() => {
      printWindow.print(); // Open the print dialog
      printWindow.close(); // Optionally close the window after printing
    }, 100); // Delay to ensure content is rendered before printing
  }

  ngOnDestroy() {
    // Remove the class when the component is destroyed to avoid potential issues
    document.body.classList.remove('sidebar-open');
  }
  getUserDetails(): any {
    // let cookies = document.cookie;
    // let cparts = cookies.split('=');
    var udetails = this.userData.body;
    this.userid = udetails.user_id;
    return udetails.user_id;
  }

  //Get The time of the Day
  getTimeOfDay(): string {
    const currentHour = new Date().getHours(); // Get the current hour (0-23)
    // "Good Afternoon Robert, I'm ready for the task"
    if (currentHour >= 5 && currentHour < 12) {
      return 'Good morning ' + this.respusername + ", I'm ready for the task";
    } else if (currentHour >= 12 && currentHour < 17) {
      return 'Good Afternoon ' + this.respusername + ", I'm ready for the task";
    } else if (currentHour >= 17 && currentHour < 21) {
      return 'Good Evening ' + this.respusername + ", I'm ready for the task";
    } else {
      return 'Good Evening ' + this.respusername + ", I'm ready for the task";
    }
  }

  svgContent: string = '';
  svgResponse: String = '';
  getColorClass(description: string): string {
    switch (description) {
      case 'Delivered':
        return 'green-dot';
      case 'PENDING':
        return 'yellow-dot';
      case 'IN TRANSIT':
        return 'blue-dot';
      default:
        return 'default-dot'; // fallback class
    }
  }

  onInputChange() {
    // Hide the logo when the user types anything in the input field
    this.showLogo = this.value === '';
  }
  executeSqlQuery(sqlQuery: string): void {
    this.queryService.executeQuery(sqlQuery).subscribe({
      next: (data) => {
        // Handle data and display results in grid or messages
        this.gridData = data;
        this.messages.push({
          author: 'bot',
          content: this.gridData,
          type: 'json-array',
        });
      },
      error: (error) => {
        console.error('Error executing SQL query:', error);
        this.messages.push({
          author: 'bot',
          content: 'Error retrieving data.',
          type: 'text',
        });
      },
    });
  }
  selectedCarrierType;
  conversation = new Subject<Message[]>();
  sendMessage() {
    // this.value = "show me personal shipments";
    if (this.value.trim() !== '') {
      this.isInputGroupWrapper = false;
      this.showLogo = false;
      this.gridData = [];
      const userInput = this.value.trim().toLowerCase();
      this.copilotInputMsg = this.value;
      if (this.value.includes(' ')) {
        this.checkspc = true;
      }
      if (this.checkspc) {
        const words: string[] = this.value.split(' ');
        // if (
        //   this.value.includes('TRACK') ||
        //   this.value.includes('Track') ||
        //   this.value.includes('track')
        // ) {
        //   this.messages.push({
        //     author: 'user',
        //     content: this.value,
        //     type: 'text',
        //   });

        //   this.xfservice.getShipRequest(words[1]).subscribe((data) => {
        //     try {
        //       let getShipStatus = data?.[0]?.details;
        //       this.selectedCarrierType =
        //         getShipStatus.CarrierDetails['Carrier']?.toLocaleLowerCase();
        //       const payload = this.utilityService.GetStatusPayload(
        //         this.selectedCarrierType
        //       );
        //       this.xfservice
        //         .getTrackShippingStatus(payload, this.selectedCarrierType)
        //         .subscribe({
        //           next: (data: any) => {
        //             const dataResult = data[0].length > 0 ? data[0] : data;
        //             const keys = Object.keys(data[0]);
        //             this.gridData = data;

        //             const alignmentKeys = keys.reduce((acc, key) => {
        //               // Check if all values for this key are numeric
        //               const isNumeric = data.every((item) =>
        //                 this.isNumber(item[key])
        //               );
        //               if (isNumeric) {
        //                 acc[key] = true; // Store alignment as 'right' for numeric keys
        //               } else {
        //                 acc[key] = false; // Default to 'left' alignment for non-numeric keys
        //               }
        //               return acc;
        //             }, {});
        //             // this.calculateWidthsAndEmit(this.gridData, 'copilot-simple-json-array')
        //             const msg = this.value;
        //             const columnWidth =
        //               this.utilityService.calculateColumnWidths(data);
        //             this.conversation.next([
        //               new Message(
        //                 'bot',
        //                 {
        //                   keys: keys,
        //                   content: this.gridData,
        //                   copilotInputMsg: msg,
        //                   columnWidths: columnWidth,
        //                   alignmentKeys: alignmentKeys,
        //                 },
        //                 'copilot-simple-json-array'
        //               ),
        //             ]);
        //           },
        //           error: (err) => {
        //             console.error('Error fetching shipping status:', err);
        //           },
        //         });
        //     } catch (error) {}
        //   });

        //   // if (words[1] == 'DL0000000085') {
        //   //   //setTimeout(()=>{
        //   //   this.carrierNamefedex = 'FedEx';
        //   //   let custommsg: any =
        //   //     'Tracking details provided for Delivery ' +
        //   //     words[1] +
        //   //     ' by ShipperCopilot.';
        //   //   //this.trackmsg = words[1];
        //   //   //DL456789098765
        //   //   this.trackmsgfedex = '411819246142';
        //   //   this.messages.push({
        //   //     author: 'user',
        //   //     content: custommsg,
        //   //     type: 'custom-text',
        //   //   });
        //   //   //}, 200);
        //   //   const data = {
        //   //     shipmentStatus: [
        //   //       {
        //   //         result: {
        //   //           pro: 531041028,
        //   //           billOfLadingNumber: 638157062344974300,
        //   //           purchaseOrder: 'NS',
        //   //           status: 'DELIVERED',
        //   //           statusDateTime: '2023-04-08T03:50:10',
        //   //           comment: '',
        //   //           consignee: {
        //   //             name: 'MARKS FARM',
        //   //             address1: '6314 CANNAN RD',
        //   //             address2: '',
        //   //             city: 'LOWVILLE',
        //   //             state: 'NY',
        //   //             zip: 133674802,
        //   //           },
        //   //           shipper: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           billTo: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           interlineFrom: '',
        //   //           interlineFromPro: '',
        //   //           interlineTo: '',
        //   //           interlineToPro: '',
        //   //           shipmentDetails: { weight: 333, pieces: 1 },
        //   //           statusHistory: {
        //   //             statusDetail: [
        //   //               {
        //   //                 description: 'PICKED UP',
        //   //                 location: 'MANCHESTER, PA',
        //   //                 start: '2023-03-29 14:15:00',
        //   //                 end: '2023-03-29T14:15:00',
        //   //               },
        //   //               {
        //   //                 description: 'DEPARTED TERMINAL',
        //   //                 location: 'YORK, PA',
        //   //                 start: '2023-03-29 19:48:00',
        //   //                 end: '2023-03-29T19:48:00',
        //   //               },
        //   //               {
        //   //                 description: 'ARRIVED AT TERMINAL',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 00:37:00',
        //   //                 end: '2023-03-30T00:37:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 09:03:00',
        //   //                 end: '2023-03-30T09:03:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-31 08:50:00',
        //   //                 end: '2023-03-31T08:50:00',
        //   //               },
        //   //               {
        //   //                 description: 'DELIVERED',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 14:22:00',
        //   //                 end: '2023-03-31T14:22:00',
        //   //               },
        //   //               {
        //   //                 description: 'ETA WINDOW',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 16:22:00',
        //   //                 end: '2023-03-31T17:22:00',
        //   //               },
        //   //             ],
        //   //           },
        //   //         },
        //   //       },
        //   //       {
        //   //         result: {
        //   //           pro: 531041028456789,
        //   //           errorMessage: 'We are unable to find this shipment.',
        //   //         },
        //   //       },
        //   //     ],
        //   //   };
        //   //   const result = data.shipmentStatus[0]?.result;
        //   //   const arraygridData = [
        //   //     {
        //   //       description: 'Picked up',
        //   //       location: 'SUWANEE, GA, US 30024',
        //   //       start: '2024-09-11 19:15:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived at FedEx location',
        //   //       location: 'SUWANEE, GA, US 30024',
        //   //       start: '2024-09-11 19:36:00',
        //   //     },
        //   //     {
        //   //       description: 'Shipment arriving On-Time',
        //   //       location: 'SUWANEE, GA, US 30024',
        //   //       start: '2024-09-11 19:46:00',
        //   //     },
        //   //     {
        //   //       description: 'Left FedEx origin facility',
        //   //       location: 'SUWANEE, GA, US 30024',
        //   //       start: '2024-09-11 20:34:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived at FedEx location',
        //   //       location: 'CHARLOTTE NC US 28214',
        //   //       start: '2024-09-12 03:13:00',
        //   //     },

        //   //     {
        //   //       description: 'Departed FedEx Location',
        //   //       location: 'CHARLOTTE NC US 28214',
        //   //       start: '2024-09-12 10:31:00',
        //   //     },
        //   //     {
        //   //       description: 'At local FedEx facility',
        //   //       location: 'LADSON SC US 29456',
        //   //       start: '2024-09-13 06:31:00',
        //   //     },
        //   //     {
        //   //       description: 'On FedEx vehicle for delivery',
        //   //       location: 'LADSON SC US 29456',
        //   //       start: '2024-09-13 18:35:00',
        //   //     },
        //   //     {
        //   //       description: 'Delivered',
        //   //       location: 'Huger SC US 29450',
        //   //       start: '2024-09-13 19:05:00',
        //   //     },

        //   //     // Additional rows here...
        //   //   ].map((item, index) => ({
        //   //     ...item,
        //   //     colorClass: this.getColorClass(item.description), // Assign color dots
        //   //   }));

        //   //   //this.showGrid = true;
        //   //   this.messages.push({
        //   //     author: 'bot',
        //   //     content: arraygridData,
        //   //     type: 'json-array-track-fedex',
        //   //   });
        //   // } else if (words[1] == 'DL0000000086') {
        //   //   //setTimeout(()=>{
        //   //   this.carrierNamefedex = 'FedEx';
        //   //   let custommsg: any =
        //   //     'Tracking details provided for Delivery ' +
        //   //     words[1] +
        //   //     ' by ShipperCopilot.';
        //   //   //this.trackmsg = words[1];
        //   //   //DL456789098765
        //   //   this.trackmsgfedex = '415685896990';
        //   //   this.messages.push({
        //   //     author: 'user',
        //   //     content: custommsg,
        //   //     type: 'custom-text',
        //   //   });
        //   //   //}, 200);
        //   //   const data = {
        //   //     shipmentStatus: [
        //   //       {
        //   //         result: {
        //   //           pro: 531041028,
        //   //           billOfLadingNumber: 638157062344974300,
        //   //           purchaseOrder: 'NS',
        //   //           status: 'DELIVERED',
        //   //           statusDateTime: '2023-04-08T03:50:10',
        //   //           comment: '',
        //   //           consignee: {
        //   //             name: 'MARKS FARM',
        //   //             address1: '6314 CANNAN RD',
        //   //             address2: '',
        //   //             city: 'LOWVILLE',
        //   //             state: 'NY',
        //   //             zip: 133674802,
        //   //           },
        //   //           shipper: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           billTo: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           interlineFrom: '',
        //   //           interlineFromPro: '',
        //   //           interlineTo: '',
        //   //           interlineToPro: '',
        //   //           shipmentDetails: { weight: 333, pieces: 1 },
        //   //           statusHistory: {
        //   //             statusDetail: [
        //   //               {
        //   //                 description: 'PICKED UP',
        //   //                 location: 'MANCHESTER, PA',
        //   //                 start: '2023-03-29 14:15:00',
        //   //                 end: '2023-03-29T14:15:00',
        //   //               },
        //   //               {
        //   //                 description: 'DEPARTED TERMINAL',
        //   //                 location: 'YORK, PA',
        //   //                 start: '2023-03-29 19:48:00',
        //   //                 end: '2023-03-29T19:48:00',
        //   //               },
        //   //               {
        //   //                 description: 'ARRIVED AT TERMINAL',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 00:37:00',
        //   //                 end: '2023-03-30T00:37:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 09:03:00',
        //   //                 end: '2023-03-30T09:03:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-31 08:50:00',
        //   //                 end: '2023-03-31T08:50:00',
        //   //               },
        //   //               {
        //   //                 description: 'DELIVERED',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 14:22:00',
        //   //                 end: '2023-03-31T14:22:00',
        //   //               },
        //   //               {
        //   //                 description: 'ETA WINDOW',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 16:22:00',
        //   //                 end: '2023-03-31T17:22:00',
        //   //               },
        //   //             ],
        //   //           },
        //   //         },
        //   //       },
        //   //       {
        //   //         result: {
        //   //           pro: 531041028456789,
        //   //           errorMessage: 'We are unable to find this shipment.',
        //   //         },
        //   //       },
        //   //     ],
        //   //   };
        //   //   const result = data.shipmentStatus[0]?.result;
        //   //   this.gridData = [
        //   //     {
        //   //       description: 'Picked up',
        //   //       location: 'MANCHESTER, PA',
        //   //       start: '2023-03-29 14:15:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed Terminal',
        //   //       location: 'YORK, PA',
        //   //       start: '2023-03-29 19:48:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived At Terminal',
        //   //       location: 'YORK, PA',
        //   //       start: '2023-03-29 19:48:00',
        //   //     },
        //   //     {
        //   //       description: 'Out For Delivery',
        //   //       location: 'YORK, PA',
        //   //       start: '2023-03-29 19:48:00',
        //   //     },
        //   //     {
        //   //       description: 'Delivered',
        //   //       location: 'YORK, PA',
        //   //       start: '2023-03-29 19:48:00',
        //   //     },
        //   //     {
        //   //       description: 'Eta Window',
        //   //       location: 'YORK, PA',
        //   //       start: '2023-03-29 19:48:00',
        //   //     },

        //   //     // Additional rows here...
        //   //   ].map((item, index) => ({
        //   //     ...item,
        //   //     colorClass: this.getColorClass(item.description), // Assign color dots
        //   //   }));

        //   //   //this.showGrid = true;
        //   //   this.messages.push({
        //   //     author: 'bot',
        //   //     content: this.gridData,
        //   //     type: 'json-array-track-fedex',
        //   //   });
        //   // } else if (words[1] == 'DL0000000087') {
        //   //   //setTimeout(()=>{
        //   //   this.carrierNamefedex = 'FedEx';
        //   //   let custommsg: any =
        //   //     'Tracking details provided for Delivery ' +
        //   //     words[1] +
        //   //     ' by ShipperCopilot.';
        //   //   //this.trackmsg = words[1];
        //   //   //DL456789098765
        //   //   this.trackmsgfedex = '778488243438';
        //   //   this.messages.push({
        //   //     author: 'user',
        //   //     content: custommsg,
        //   //     type: 'custom-text',
        //   //   });
        //   //   //}, 200);
        //   //   const data = {
        //   //     shipmentStatus: [
        //   //       {
        //   //         result: {
        //   //           pro: 531041028,
        //   //           billOfLadingNumber: 638157062344974300,
        //   //           purchaseOrder: 'NS',
        //   //           status: 'DELIVERED',
        //   //           statusDateTime: '2023-04-08T03:50:10',
        //   //           comment: '',
        //   //           consignee: {
        //   //             name: 'MARKS FARM',
        //   //             address1: '6314 CANNAN RD',
        //   //             address2: '',
        //   //             city: 'LOWVILLE',
        //   //             state: 'NY',
        //   //             zip: 133674802,
        //   //           },
        //   //           shipper: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           billTo: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           interlineFrom: '',
        //   //           interlineFromPro: '',
        //   //           interlineTo: '',
        //   //           interlineToPro: '',
        //   //           shipmentDetails: { weight: 333, pieces: 1 },
        //   //           statusHistory: {
        //   //             statusDetail: [
        //   //               {
        //   //                 description: 'PICKED UP',
        //   //                 location: 'MANCHESTER, PA',
        //   //                 start: '2023-03-29 14:15:00',
        //   //                 end: '2023-03-29T14:15:00',
        //   //               },
        //   //               {
        //   //                 description: 'DEPARTED TERMINAL',
        //   //                 location: 'YORK, PA',
        //   //                 start: '2023-03-29 19:48:00',
        //   //                 end: '2023-03-29T19:48:00',
        //   //               },
        //   //               {
        //   //                 description: 'ARRIVED AT TERMINAL',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 00:37:00',
        //   //                 end: '2023-03-30T00:37:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 09:03:00',
        //   //                 end: '2023-03-30T09:03:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-31 08:50:00',
        //   //                 end: '2023-03-31T08:50:00',
        //   //               },
        //   //               {
        //   //                 description: 'DELIVERED',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 14:22:00',
        //   //                 end: '2023-03-31T14:22:00',
        //   //               },
        //   //               {
        //   //                 description: 'ETA WINDOW',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 16:22:00',
        //   //                 end: '2023-03-31T17:22:00',
        //   //               },
        //   //             ],
        //   //           },
        //   //         },
        //   //       },
        //   //       {
        //   //         result: {
        //   //           pro: 531041028456789,
        //   //           errorMessage: 'We are unable to find this shipment.',
        //   //         },
        //   //       },
        //   //     ],
        //   //   };
        //   //   const result = data.shipmentStatus[0]?.result;
        //   //   this.gridData = [
        //   //     {
        //   //       description: 'Picked up',
        //   //       location: 'FREMONT CA, US 94538',
        //   //       start: '2024-09-11 19:15:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived at FedEx location',
        //   //       location: 'FREMONT CA, US 94538',
        //   //       start: '2024-09-11 19:36:00',
        //   //     },
        //   //     {
        //   //       description: 'Shipment arriving On-Time',
        //   //       location: 'FREMONT CA, US 94538',
        //   //       start: '2024-09-11 19:46:00',
        //   //     },
        //   //     {
        //   //       description: 'Left FedEx origin facility',
        //   //       location: 'FREMONT CA, US 94538',
        //   //       start: '2024-09-11 20:34:00',
        //   //     },
        //   //     {
        //   //       description: 'Customs Clearance - In Progress',
        //   //       location: 'SAN FRANCISCO CA US 94016',
        //   //       start: '2024-09-13 03:13:00',
        //   //     },
        //   //     {
        //   //       description: 'Customs Clearance - Complete',
        //   //       location: 'SAN FRANCISCO CA US 94016',
        //   //       start: '2024-09-13 06:02:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed FedEx Location',
        //   //       location: 'SAN FRANCISCO CA US 94016',
        //   //       start: '2024-09-13 10:31:00',
        //   //     },
        //   //     {
        //   //       description: 'At local FedEx facility',
        //   //       location: 'HYDERABAD TS IND 500086',
        //   //       start: '2024-09-15 06:31:00',
        //   //     },
        //   //     {
        //   //       description: 'On FedEx vehicle for delivery',
        //   //       location: 'HYDERABAD TS IND 500086',
        //   //       start: '2024-09-15 18:35:00',
        //   //     },
        //   //     {
        //   //       description: 'Delivered',
        //   //       location: 'HYDERABAD TS IND 500018',
        //   //       start: '2024-09-15 19:05:00',
        //   //     },

        //   //     // Additional rows here...
        //   //   ].map((item, index) => ({
        //   //     ...item,
        //   //     colorClass: this.getColorClass(item.description), // Assign color dots
        //   //   }));

        //   //   //this.showGrid = true;
        //   //   this.messages.push({
        //   //     author: 'bot',
        //   //     content: this.gridData,
        //   //     type: 'json-array-track-fedex',
        //   //   });
        //   // } else if (words[1] == 'DL0000000088') {
        //   //   //setTimeout(()=>{
        //   //   this.carrierNameups = 'UPS';
        //   //   const words: string[] = this.value.split(' ');
        //   //   let custommsg: any =
        //   //     'Tracking details provided for Delivery ' +
        //   //     words[1] +
        //   //     ' by ShipperCopilot.';
        //   //   //this.trackmsg = words[1];
        //   //   //DL456789098765
        //   //   this.trackmsgups = '1Z846A626673015944';
        //   //   this.messages.push({
        //   //     author: 'user',
        //   //     content: custommsg,
        //   //     type: 'custom-text',
        //   //   });
        //   //   //}, 200);
        //   //   const data = {
        //   //     shipmentStatus: [
        //   //       {
        //   //         result: {
        //   //           pro: 531041028,
        //   //           billOfLadingNumber: 638157062344974300,
        //   //           purchaseOrder: 'NS',
        //   //           status: 'DELIVERED',
        //   //           statusDateTime: '2023-04-08T03:50:10',
        //   //           comment: '',
        //   //           consignee: {
        //   //             name: 'MARKS FARM',
        //   //             address1: '6314 CANNAN RD',
        //   //             address2: '',
        //   //             city: 'LOWVILLE',
        //   //             state: 'NY',
        //   //             zip: 133674802,
        //   //           },
        //   //           shipper: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           billTo: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           interlineFrom: '',
        //   //           interlineFromPro: '',
        //   //           interlineTo: '',
        //   //           interlineToPro: '',
        //   //           shipmentDetails: { weight: 333, pieces: 1 },
        //   //           statusHistory: {
        //   //             statusDetail: [
        //   //               {
        //   //                 description: 'PICKED UP',
        //   //                 location: 'MANCHESTER, PA',
        //   //                 start: '2023-03-29 14:15:00',
        //   //                 end: '2023-03-29T14:15:00',
        //   //               },
        //   //               {
        //   //                 description: 'DEPARTED TERMINAL',
        //   //                 location: 'YORK, PA',
        //   //                 start: '2023-03-29 19:48:00',
        //   //                 end: '2023-03-29T19:48:00',
        //   //               },
        //   //               {
        //   //                 description: 'ARRIVED AT TERMINAL',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 00:37:00',
        //   //                 end: '2023-03-30T00:37:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 09:03:00',
        //   //                 end: '2023-03-30T09:03:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-31 08:50:00',
        //   //                 end: '2023-03-31T08:50:00',
        //   //               },
        //   //               {
        //   //                 description: 'DELIVERED',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 14:22:00',
        //   //                 end: '2023-03-31T14:22:00',
        //   //               },
        //   //               {
        //   //                 description: 'ETA WINDOW',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 16:22:00',
        //   //                 end: '2023-03-31T17:22:00',
        //   //               },
        //   //             ],
        //   //           },
        //   //         },
        //   //       },
        //   //       {
        //   //         result: {
        //   //           pro: 531041028456789,
        //   //           errorMessage: 'We are unable to find this shipment.',
        //   //         },
        //   //       },
        //   //     ],
        //   //   };
        //   //   const result = data.shipmentStatus[0]?.result;
        //   //   const arraygridDataups = [
        //   //     {
        //   //       description: 'Shipment Created',
        //   //       location: 'New York, NY, USA',
        //   //       start: '2024-09-05 08:12:00',
        //   //     },
        //   //     {
        //   //       description: 'Origin Scan',
        //   //       location: 'New York, NY, USA',
        //   //       start: '2024-09-05 17:30:00',
        //   //     },
        //   //     {
        //   //       description: 'Departure Scan',
        //   //       location: 'New York, NY, USA',
        //   //       start: '2024-09-05 21:00:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrival Scan',
        //   //       location: 'Louisville, KY, USA',
        //   //       start: '2024-09-06 02:15:00',
        //   //     },
        //   //     {
        //   //       description: 'Departure Scan (International Hub)',
        //   //       location: 'Louisville, KY, USA',
        //   //       start: '2024-09-06 04:30:00',
        //   //     },
        //   //     {
        //   //       description: 'Customs Clearance - In Progress',
        //   //       location: 'London, UK',
        //   //       start: '2024-09-07 08:45:00',
        //   //     },

        //   //     {
        //   //       description: 'Customs Clearance - Completed',
        //   //       location: 'London, UK',
        //   //       start: '2024-09-07 12:15:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrival Scan',
        //   //       location: 'London, UK',
        //   //       start: '2024-09-07 02:30:00',
        //   //     },
        //   //     {
        //   //       description: 'Out for Delivery',
        //   //       location: 'London, UK',
        //   //       start: '2024-09-08 09:30:00',
        //   //     },
        //   //     {
        //   //       description: 'Delivered',
        //   //       location: 'London, UK',
        //   //       start: '2024-09-08 05:5:00',
        //   //     },

        //   //     // Additional rows here...
        //   //   ].map((item, index) => ({
        //   //     ...item,
        //   //     colorClass: this.getColorClass(item.description), // Assign color dots
        //   //   }));

        //   //   //this.showGrid = true;
        //   //   this.messages.push({
        //   //     author: 'bot',
        //   //     content: arraygridDataups,
        //   //     type: 'json-array-track-ups',
        //   //   });
        //   //   this.gridData = [];
        //   // } else if (words[1] == 'DL0000000089') {
        //   //   //setTimeout(()=>{
        //   //   this.carrierNameups = 'UPS';
        //   //   const words: string[] = this.value.split(' ');
        //   //   let custommsg: any =
        //   //     'Tracking details provided for Delivery ' +
        //   //     words[1] +
        //   //     ' by ShipperCopilot.';
        //   //   //this.trackmsg = words[1];
        //   //   //DL456789098765
        //   //   this.trackmsgups = '1ZY1668V0398808549';
        //   //   this.messages.push({
        //   //     author: 'user',
        //   //     content: custommsg,
        //   //     type: 'custom-text',
        //   //   });
        //   //   //}, 200);
        //   //   const data = {
        //   //     shipmentStatus: [
        //   //       {
        //   //         result: {
        //   //           pro: 531041028,
        //   //           billOfLadingNumber: 638157062344974300,
        //   //           purchaseOrder: 'NS',
        //   //           status: 'DELIVERED',
        //   //           statusDateTime: '2023-04-08T03:50:10',
        //   //           comment: '',
        //   //           consignee: {
        //   //             name: 'MARKS FARM',
        //   //             address1: '6314 CANNAN RD',
        //   //             address2: '',
        //   //             city: 'LOWVILLE',
        //   //             state: 'NY',
        //   //             zip: 133674802,
        //   //           },
        //   //           shipper: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           billTo: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           interlineFrom: '',
        //   //           interlineFromPro: '',
        //   //           interlineTo: '',
        //   //           interlineToPro: '',
        //   //           shipmentDetails: { weight: 333, pieces: 1 },
        //   //           statusHistory: {
        //   //             statusDetail: [
        //   //               {
        //   //                 description: 'PICKED UP',
        //   //                 location: 'MANCHESTER, PA',
        //   //                 start: '2023-03-29 14:15:00',
        //   //                 end: '2023-03-29T14:15:00',
        //   //               },
        //   //               {
        //   //                 description: 'DEPARTED TERMINAL',
        //   //                 location: 'YORK, PA',
        //   //                 start: '2023-03-29 19:48:00',
        //   //                 end: '2023-03-29T19:48:00',
        //   //               },
        //   //               {
        //   //                 description: 'ARRIVED AT TERMINAL',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 00:37:00',
        //   //                 end: '2023-03-30T00:37:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 09:03:00',
        //   //                 end: '2023-03-30T09:03:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-31 08:50:00',
        //   //                 end: '2023-03-31T08:50:00',
        //   //               },
        //   //               {
        //   //                 description: 'DELIVERED',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 14:22:00',
        //   //                 end: '2023-03-31T14:22:00',
        //   //               },
        //   //               {
        //   //                 description: 'ETA WINDOW',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 16:22:00',
        //   //                 end: '2023-03-31T17:22:00',
        //   //               },
        //   //             ],
        //   //           },
        //   //         },
        //   //       },
        //   //       {
        //   //         result: {
        //   //           pro: 531041028456789,
        //   //           errorMessage: 'We are unable to find this shipment.',
        //   //         },
        //   //       },
        //   //     ],
        //   //   };
        //   //   const result = data.shipmentStatus[0]?.result;
        //   //   this.gridData = [
        //   //     {
        //   //       description: 'Shipper created a label',
        //   //       location: 'New York, NY, USA',
        //   //       start: '2024-09-11 18:44:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed from Facility',
        //   //       location: 'New York, NY, USA',
        //   //       start: '2024-09-11 20:10:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived at Facility',
        //   //       location: 'New Stanton PA, US',
        //   //       start: '2024-09-11 23:44:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed from Facility',
        //   //       location: 'New Stanton PA, US',
        //   //       start: '2024-09-12 03:48:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived at Facility',
        //   //       location: 'Sharonville OH, US',
        //   //       start: '2024-09-12 09:19:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed from Facility',
        //   //       location: 'Sharonville OH, US',
        //   //       start: '2024-09-12 14:23:00',
        //   //     },

        //   //     {
        //   //       description: 'Arrived at Facility',
        //   //       location: 'Lexington KY, US',
        //   //       start: '2024-09-12 15:57:00',
        //   //     },
        //   //     {
        //   //       description: 'Processing at UPS Facility',
        //   //       location: 'Lexington KY, US',
        //   //       start: '2024-09-12 19:12:00',
        //   //     },
        //   //     {
        //   //       description: 'Out For Delivery Today',
        //   //       location: 'Lexington KY, US',
        //   //       start: '2024-09-13 09:05:00',
        //   //     },
        //   //     {
        //   //       description: 'Delivered',
        //   //       location: 'Paris KY US',
        //   //       start: '2024-09-13 10:15:00',
        //   //     },

        //   //     // Additional rows here...
        //   //   ].map((item, index) => ({
        //   //     ...item,
        //   //     colorClass: this.getColorClass(item.description), // Assign color dots
        //   //   }));

        //   //   //this.showGrid = true;
        //   //   this.messages.push({
        //   //     author: 'bot',
        //   //     content: this.gridData,
        //   //     type: 'json-array-track-ups',
        //   //   });
        //   // } else if (words[1] == 'DL0000000090') {
        //   //   //setTimeout(()=>{
        //   //   this.carrierNameups = 'UPS';
        //   //   const words: string[] = this.value.split(' ');
        //   //   let custommsg: any =
        //   //     'Tracking details provided for Delivery ' +
        //   //     words[1] +
        //   //     ' by ShipperCopilot.';
        //   //   //this.trackmsg = words[1];
        //   //   //DL456789098765
        //   //   this.trackmsgups = '1ZX580110134528031';
        //   //   this.messages.push({
        //   //     author: 'user',
        //   //     content: custommsg,
        //   //     type: 'custom-text',
        //   //   });
        //   //   //}, 200);
        //   //   const data = {
        //   //     shipmentStatus: [
        //   //       {
        //   //         result: {
        //   //           pro: 531041028,
        //   //           billOfLadingNumber: 638157062344974300,
        //   //           purchaseOrder: 'NS',
        //   //           status: 'DELIVERED',
        //   //           statusDateTime: '2023-04-08T03:50:10',
        //   //           comment: '',
        //   //           consignee: {
        //   //             name: 'MARKS FARM',
        //   //             address1: '6314 CANNAN RD',
        //   //             address2: '',
        //   //             city: 'LOWVILLE',
        //   //             state: 'NY',
        //   //             zip: 133674802,
        //   //           },
        //   //           shipper: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           billTo: {
        //   //             name: 'ARMOR ANIMAL HEALTH',
        //   //             address1: '3910 N GEORGE ST EXT',
        //   //             address2: '',
        //   //             city: 'MANCHESTER',
        //   //             state: 'PA',
        //   //             zip: 17345,
        //   //           },
        //   //           interlineFrom: '',
        //   //           interlineFromPro: '',
        //   //           interlineTo: '',
        //   //           interlineToPro: '',
        //   //           shipmentDetails: { weight: 333, pieces: 1 },
        //   //           statusHistory: {
        //   //             statusDetail: [
        //   //               {
        //   //                 description: 'PICKED UP',
        //   //                 location: 'MANCHESTER, PA',
        //   //                 start: '2023-03-29 14:15:00',
        //   //                 end: '2023-03-29T14:15:00',
        //   //               },
        //   //               {
        //   //                 description: 'DEPARTED TERMINAL',
        //   //                 location: 'YORK, PA',
        //   //                 start: '2023-03-29 19:48:00',
        //   //                 end: '2023-03-29T19:48:00',
        //   //               },
        //   //               {
        //   //                 description: 'ARRIVED AT TERMINAL',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 00:37:00',
        //   //                 end: '2023-03-30T00:37:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-30 09:03:00',
        //   //                 end: '2023-03-30T09:03:00',
        //   //               },
        //   //               {
        //   //                 description: 'OUT FOR DELIVERY',
        //   //                 location: 'SYRACUSE, NY',
        //   //                 start: '2023-03-31 08:50:00',
        //   //                 end: '2023-03-31T08:50:00',
        //   //               },
        //   //               {
        //   //                 description: 'DELIVERED',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 14:22:00',
        //   //                 end: '2023-03-31T14:22:00',
        //   //               },
        //   //               {
        //   //                 description: 'ETA WINDOW',
        //   //                 location: 'LOWVILLE, NY',
        //   //                 start: '2023-03-31 16:22:00',
        //   //                 end: '2023-03-31T17:22:00',
        //   //               },
        //   //             ],
        //   //           },
        //   //         },
        //   //       },
        //   //       {
        //   //         result: {
        //   //           pro: 531041028456789,
        //   //           errorMessage: 'We are unable to find this shipment.',
        //   //         },
        //   //       },
        //   //     ],
        //   //   };
        //   //   const result = data.shipmentStatus[0]?.result;
        //   //   this.gridData = [
        //   //     {
        //   //       description: 'Shipper created a label',
        //   //       location: 'Erie PA, US',
        //   //       start: '2024-09-11 18:44:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed from Facility',
        //   //       location: 'Erie PA, US',
        //   //       start: '2024-09-11 20:10:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived at Facility',
        //   //       location: 'New Stanton PA, US',
        //   //       start: '2024-09-11 23:44:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed from Facility',
        //   //       location: 'New Stanton PA, US',
        //   //       start: '2024-09-12 03:48:00',
        //   //     },
        //   //     {
        //   //       description: 'Arrived at Facility',
        //   //       location: 'Sharonville OH, US',
        //   //       start: '2024-09-12 09:19:00',
        //   //     },
        //   //     {
        //   //       description: 'Departed from Facility',
        //   //       location: 'Sharonville OH, US',
        //   //       start: '2024-09-12 14:23:00',
        //   //     },

        //   //     {
        //   //       description: 'Arrived at Facility',
        //   //       location: 'Lexington KY, US',
        //   //       start: '2024-09-12 15:57:00',
        //   //     },
        //   //     {
        //   //       description: 'Processing at UPS Facility',
        //   //       location: 'Lexington KY, US',
        //   //       start: '2024-09-12 19:12:00',
        //   //     },
        //   //     {
        //   //       description: 'Out For Delivery Today',
        //   //       location: 'Lexington KY, US',
        //   //       start: '2024-09-13 09:05:00',
        //   //     },
        //   //     {
        //   //       description: 'Delivered',
        //   //       location: 'PARIS KY US',
        //   //       start: '2024-09-13 10:15:00',
        //   //     },

        //   //     // Additional rows here...
        //   //   ].map((item, index) => ({
        //   //     ...item,
        //   //     colorClass: this.getColorClass(item.description), // Assign color dots
        //   //   }));

        //   //   //this.showGrid = true;
        //   //   this.messages.push({
        //   //     author: 'bot',
        //   //     content: this.gridData,
        //   //     type: 'json-array-track-ups',
        //   //   });
        //   // } else {
        //   //   const words: string[] = this.value.split(' ');
        //   //   let custommsg: any =
        //   //     'I am unable to locate the tracking number ' + words[1] + '.';

        //   //   this.messages.push({
        //   //     author: 'user',
        //   //     content: custommsg,
        //   //     type: 'custom-text',
        //   //   });
        //   // }
        // } // Handle exact matches for specific queries
        // else if (
        if (
          this.value.includes('Dim') ||
          this.value.includes('Dims') ||
          this.value.includes('Weight') ||
          this.value.includes('Dimension') ||
          this.value.includes('Weight')
        ) {
          this.getScaleweight();
        } else {
          this.CopilotchatbotService.getBotAnswer(this.value);
        }
      } else {
        if (
          this.value.includes('Dim') ||
          this.value.includes('Dims') ||
          this.value.includes('Weight') ||
          this.value.includes('Dimension') ||
          this.value.includes('Weight')
        ) {
          this.getScaleweight();
        } else {
          this.CopilotchatbotService.getBotAnswer(this.value);
        }
      }
      this.value = '';
      this.timeOfDay = "I'm ready for the task";
      // Scroll after the message is added
      // setTimeout(() => this.scrollToBottom(), 0); // Scroll after view has updated
      // this.adjustChatContainerHeight();
      setTimeout(() => this.scrollToBottom(), 0);
    }
  }

  isDynamicQuery(input: string): boolean {
    // Check for dynamic queries like "show shipments sent to [company]"
    if (input.startsWith('show shipments sent to')) {
      return true;
    }
    return false;
  }
  @ViewChild('chatmaincontainer') private chatmaincontainer!: ElementRef;

  // Scroll to the bottom of the chat container
  private scrollToBottom(): void {
    try {
      // Delay the scroll to ensure the view has been updated
      setTimeout(() => {
        this.chatmaincontainer.nativeElement.scrollTop =
          this.chatmaincontainer.nativeElement.scrollHeight;
      }, 0);
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }

  // Lifecycle hook to scroll after every view check
  ngAfterViewChecked() {}

  getScaleweight() {
    this.messages.push({ author: 'user', content: this.value, type: 'text' });
    this.messages.push({
      author: 'user',
      content: 'Weight and dimensions capturing from ShipperCopilot.',
      type: 'custom-text',
    });
    this.CopilotchatbotService.triggerMeasurement().subscribe(
      (response) => {
        console.log('FirstScale_Response' + response);
        // Step 1: Convert raw response to string if necessary
        const responseStr = response.toString();
        console.log('SecondScale_Response' + responseStr);
        // Step 2: Remove special characters (STX, ETX, CR, LF)
        const cleanedResponse = responseStr.replace(
          /<STX>|<ETX>|<CR>|<LF>/g,
          ''
        );
        console.log('ThirdScale_Response' + cleanedResponse);
        try {
          // Step 3: Parse the cleaned response as JSON
          const jsonResponse = JSON.parse(cleanedResponse);
          console.log('FourthScale_Response' + JSON.parse(jsonResponse));
          // Step 4: Extract the measurement data (weight, dimensions, etc.)
          const measurement = jsonResponse.measurement;

          // Append the extracted data to the grid
          const weight = measurement.weight;
          const length = measurement.length;
          const width = measurement.width;
          const height = measurement.height;

          console.log(
            'FINALScale_Response' +
              weight +
              '_' +
              length +
              '_' +
              width +
              '_' +
              height
          );

          const htmlContent = `
      <table style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr>
            <th style="border: 1px solid #ddd; padding: 8px;">Weight</th>
            <th style="border: 1px solid #ddd; padding: 8px;">Length</th>
            <th style="border: 1px solid #ddd; padding: 8px;">Width</th>
            <th style="border: 1px solid #ddd; padding: 8px;">Height</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${weight}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${length}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${width}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${height}</td>
          </tr>
        </tbody>
      </table>
    `;

          // Sanitize the HTML content
          //this.messageContent = this.sanitizer.bypassSecurityTrustHtml(htmlContent);

          // const weight = 10;
          // const length = 11;
          // const width = 12;
          // const height = 13;
          // this.gridData = [{Weight:weight, Length: length,Width: width,Height: height}]
          console.log('SixthScale_Response');

          this.messages.push({
            author: 'bot',
            content: this.sanitizer.bypassSecurityTrustHtml(htmlContent),
            type: 'json-array-Weight',
          });
          // Step 5: Update the grid data array
          //this.gridData.push({ weight, length, width, height });
        } catch (error) {
          console.error('Error parsing Cubiscan response:', error);
        }
        // console.log('Measurement triggered:', response);
      },
      (error) => {
        console.error('Error triggering measurement:', error);
      }
    );
  }

  setSVGContent(svgString: string) {
    this.svgContent = 'svgString';
  }

  openDetailImage(content: any): void {
    this.openImageDialog = true;
    this.shipImageContent = {
      ...content,
      docType: content.docType?.trim(), // Remove whitespace
    };
  }
  displayedMessage;
  typingInterval;
  typingSpeed = 50;
  private startTypingEffect(index: number, fullText: any) {
    console.log(fullText);
    return;
    this.displayedMessage[index] = ''; // Reset the displayed message for this index
    let i = 0;

    this.typingInterval[index] = setInterval(() => {
      if (i < fullText.length) {
        this.displayedMessage[index] += fullText.charAt(i);
        i++;
      } else {
        clearInterval(this.typingInterval[index]); // Stop when complete
      }
    }, this.typingSpeed);
  }
}
