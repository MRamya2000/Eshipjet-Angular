import { ChangeDetectorRef, Component, OnInit, ViewChild, ElementRef, HostListener, OnDestroy, NgZone, input, Input, output, Output, EventEmitter } from '@angular/core';
import { AppComponent } from '../app.component';
import { AppMainComponent } from '../app-main/app-main.component';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { MenuItem, MessageService, PrimeNGConfig } from 'primeng/api';
import { HttpClient } from '@angular/common/http';
import { ERPSHIPService } from '../erpship.service';
import { SplitButtonModule } from 'primeng/splitbutton';
import { ColumnConfigService } from '../services/column-config-service';
import { UserDataService } from '../services/user-data.service';
import { SidebarService } from '../sidebar.service';
import { filter } from 'rxjs/operators'; // Import filter operator
import { ZIndexService } from '../services/zindex.service';
import { LayoutService } from '../services/layout.service';
import { SidenavService } from '../services/sidenav.service';
import { ThemeService } from '../theme.service';
import { Dropdown, DropdownChangeEvent } from 'primeng/dropdown'; 
import { BehaviorSubject, lastValueFrom, Subscription } from 'rxjs';
import { UserProfileService } from '../services/ user-profile.service';
import { CookieService } from 'ngx-cookie-service';
import { Dialog } from 'primeng/dialog';
import { SharedService } from '../services/ship-now/shared.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { RoleService } from '../services/role.service';
import { RegisterCompanyService } from '../register-company.service';
import { ImageCroppedEvent } from '../image-cropper/image-cropper.component';
import { BlobServiceClient } from '@azure/storage-blob';
import { RuntimeConfigService } from '../services/runtime-config.service';
import { LanguageService } from '../services/language.service';
import { ConfigService } from '../services/config.service';
import { PrintserviceService } from '../shared/printservice.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-topbar',
  templateUrl: './app-top-bar.component.html',
  styleUrls: ['./app-top-bar.component.scss'],
})
export class AppTopBarComponent implements OnDestroy {
  showNavbar: boolean = false;
  @Input() roles: string[] = [];
  @Output() sidebarToggled = new EventEmitter<boolean>(); // Event emitter to notify parent
  isOpen: boolean = false;
  excludedUrls = ['/home/shipnow', '/home/shiprequestmodal','home/copilot','/home/routingguidemodal', '/home/AddEEIPopup']; // URLs where sidenav should not work
  zIndexValue: number = 999;
  positionValue = 'fixed';
  isDataLoaded: boolean = false;
  filetype = '.jpg, .jpeg, .bmp, .png';
  filename: string = '';
  imagebase64: any = '';
  user: any = {};
  udetails: any = {};
  profileflag: boolean = false;
  defaultConfigflag: boolean = false;
  titlename: string = '';
  xformItems: any[] = [];
  xforms: any[] = [];
  masterforms: any[] = [];
  profileImage: string = '';
  himenu: any = [];
  hflag: boolean = true;
  chatflag: boolean = false;
  @ViewChild('headerRef') headerRef!: ElementRef;
  @ViewChild('footerRef') footerRef!: ElementRef;
  locationpopup_flag: boolean = false;
  selectedTheme: string = 'system';
  autoPrint: boolean = false;
  selectedLabelType: string = 'thermal';
  languages = [
    { code: 'de', name: 'Deutsch', flag: 'flag-de' },
    { code: 'en', name: 'English', flag: 'flag-usa' }
  ];
  selectedLanguage:{};
  selectedDateFormat: string = 'dd/mm/yyyy';
  selectedTimeZone: string = 'ist';
  settingsFlag: boolean = false;
  showCustomizeMenu: boolean = false;
  routerSubscription: Subscription; 
  checked:boolean=false;
  ConfigKey='defaultconfiguration'
  items = [
    {
      label: 'Master Data',
      icon: 'pi pi-fw pi-file',
      items: [],
    },
    {
      label: 'Supplier',
      icon: 'pi pi-fw pi-user',
      items: [],
    },
    {
      label: 'Enumerations',
      icon: 'pi pi-fw pi-bar',
      items: [],
    },
  ];

  themes = [
    { label: 'System Default', value: 'system' },
    { label: 'Dark', value: 'dark' },
    { label: 'Light', value: 'light' }
  ];

  labelTypes = [
    { label: 'Thermal', value: 'thermal' },
    { label: 'Inkjet', value: 'inkjet' }
  ];

  // languages = [
  //   { label: 'Auto-Detect', value: 'auto' },
  //   { label: 'English', value: 'en' },
  //   { label: 'Spanish', value: 'es' }
  // ];

  dateFormats = [
    { label: 'DD/MM/YYYY', value: 'dd/mm/yyyy' },
    { label: 'MM/DD/YYYY', value: 'mm/dd/yyyy' }
  ];

  timeZones = [
    { label: 'IST', value: 'ist' },
    { label: 'GMT', value: 'gmt' },
    { label: 'PST', value: 'pst' }
  ];


  menuitems: any[] = [];
  carrierOptions: any;
  defaultLocationId: any;
  locationMasterData: any;
  selectedCarrier: null;
  selectedLocation: null;
  OrderTypes: any[] = [];
  orderTypeOptions: any;
  selectedOrder: null;
  isEditFlag: boolean;
  formData: any;
  connectOptions: { id: any; }[];
  erpOptions: any;
  configFormData: any = [];
  configDataBackup: any;
  
  changePasswordFlag: boolean = false;
  showCurrentPassword: boolean = false;
  showNewPassword: boolean = false;
  showConfirmPassword: boolean = false;
 
  changePasswordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };
  passwordError: string = '';
  passwordMatchError: string = '';
  existingThemes : any;

  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  countryList: any;
  profileLogo: any;
  masterAccessFlag: boolean = false;

  masterMenuDetails:any=[
    {masterName: 'location', header:'Locations', path: '/home/location', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'addressbook', header:'Address Book', path: '/home/addressbook', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'users', header:'Users', path: '/home/users', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'Roles', header:'Roles', path: '/home/roles', visible: true,  viewAccess: true, writeAccess: true},
    {masterName: 'CarrierCatalog', header:'Carrier Catalog', path: '/home/carriercatalog', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'carrierconfiguration', header:'Carrier Accounts', path: '/home/carrierconfiguration', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'costcenter', header:'Cost Centers', path: '/home/costcenter', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'shipmentstatuses', header:'Statuses', path: '/home/shipmentstatus', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'products', header:'Products', path: '/home/products', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'packagetypes', header:'Package Types', path: '/home/packagetypes', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'ThirdParty', header:'Third Party', path: '/home/thirdparty', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'ltlclass', header:'LTL Classes', path: '/home/ltlclass', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'nmfc', header:'NMFC', path: '/home/nmfc', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'mot', header:'MOT', path: '/home/mot', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'ordertypes', header:'Order Types', path: '/home/orderTypes', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'incoterms', header:'Incoterms', path: '/home/incoterms', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'dimensions', header:'Dimensions', path: '/home/dimensions', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'paymenttypes' ,header:'Payment Types', path: '/home/paymenttypes', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'dangerousgoods', header: 'Dangerous Goods', path: '/home/dangerousgoods', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'CompanySettings', header:'Company Settings', path: '', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'smtpconfiguration', header:'SMTP Configuration', path: '/home/smtpconfiguration', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'erp', header:'ERP Configuration', path: '/home/erp', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'countries', header:'Countries', path: '/home/countrylist', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'eucountrylist', header:'EU Countries', path: '/home/EUCountrylist', visible: false,  viewAccess: false, writeAccess: false},
    {masterName: 'ACEAESDirect', header:'ACEAES Direct', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'AdvancedRoutingGuide', header:'Advanced Routing Guide', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'CommodityDescription', header:'Commodity Description', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'DGLicenseConfiguration', header:'DG License Configuration', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'DimensionFactor', header:'DimensionFactor', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'Embargo', header:'Embargo', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'HandlingCharges', header:'Handling Charges', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'ReasonsCodes', header:'Reasons Codes', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'ReturnAddresses', header:'Return Addresses', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'SupplierAdvancedRoutingGuide', header:'Supplier Advanced Routing Guide', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'SupplierLocation', header:'Supplier Location', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'SupplierUserRegistration', header:'Supplier User Registration', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'Suppliers', header:'Suppliers', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'Surcharges', header:'Surcharges', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'trackingrange', header:'Tracking Range', path: '/home/trackingrange', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'TrackingURLS', header:'Tracking URLS', path: '', visible: false, viewAccess: false, writeAccess: false},
    {masterName: 'defaultconfiguration', header:'Default Configuration', path: '', visible: false, viewAccess: false, writeAccess: false},
    

  ]

  sideMenuDetails:any=[
    {Name: 'orders', header:'Orders', path: '/home/orders', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/order_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'shiprequest', header:'Ship Request / Label', path: '/home/shiprequest', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/shiprequest_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'shipments', header:'Ship Now', path: '/home/shipnow', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/shipnow_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'quotenow', header:'Quote Now', path: '/home/quoteNow', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/quotenow.png', icon: 'pi pi-bookmark'},
    {Name: 'tracknow', header:'Track Now', path: '/home/TrackShipment', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/track_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'manifest', header:'Manifest', path: '/home/Manifest', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/track_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'AES', header:'AES Direct', path: '/home/aesdirect', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/track_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'scanship', header:'Scan & Ship', path: '/home/quickShip', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/quickship_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'batchshipments', header:'Batch Ship', path: '/home/BatchShip', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/batchship_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'RFIDnexus', header:'RFID Nexus', path: '/home/rfid', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/RFID_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'DashBoards', header:'Dashboard', path: '/home/DashBoards', visible: true, viewAccess: true, writeAccess: true, img: 'assets/images/dashboard_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'reports', header:'Reports', path: '/home/Reports', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/dashboard_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'returns', header:'Returns', path: '/home/returns', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/returns_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'Copilot', header:'SAP ShipperCopilot', path: '/home/copilot', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/copilot.png', icon: 'pi pi-bookmark'},
    {Name: 'routingguide', header:'Routing Guide', path: '/home/routingguide', visible: false, viewAccess: false, writeAccess: false, img: 'assets/images/returns_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'FeightAudit', header:'Feight Audit / Analysis', path: '/home/freight-audit', visible: true, viewAccess: true, writeAccess: true, img: 'assets/images/returns_icon.png', icon: 'pi pi-bookmark'},
    {Name: 'FreightQuoteOrder', header:'Freight Quote Carrier ', path: '/home/freight-quote-orders', visible: true, viewAccess: true, writeAccess: true, img: 'assets/images/returns_icon.png', icon: 'pi pi-bookmark'},
  ]

  openRegisterFormDialog: boolean = false;
  newcompany:any={};
  showPassword: boolean = false;
  cropImaged: any;
  imageFile: any;
  croppedImage: any;
  companyLogoFileReset: boolean;
  costCenterOptions: any;
  Approver = [
    { label: 'Customer', value: 'Customer' },
    { label: 'Shipper', value: 'Shipper' }
  ];
  showSidebarOverlay: boolean = false;
  currentYear: number;
  isDarkThemeMenu: boolean;

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.headerRef) {
        const headerHeight = this.headerRef.nativeElement.clientHeight;
        const footerHeight = this.footerRef.nativeElement.clientHeight;
        
        this.layoutService.setHeaderHeight(headerHeight); // Update the height in the shared service
        this.layoutService.setFooterHeight(footerHeight); // Update the height in the shared service
      }
    }, 0); }

    // Listen for clicks outside of the dialog
  @HostListener('document:click', ['$event.target'])
  public onClick(targetElement) {
      if (this.dialogContent && !this.dialogContent.nativeElement.contains(targetElement) && this.settingsFlag && !this.dropdownClicked) {
        this.settingsFlag = false; // Close the dialog if clicked outside
      }
      this.dropdownClicked = false;
  }
  // // setIsOpen:boolean = false;
  handleCustomizeClick(event: Event) {
    event.preventDefault(); // Prevent default anchor behavior
    event.stopPropagation();
    this.appMain.onTopbarSubItemClick(event);
    this.appMain.activeTopbarItem = null; 
    setTimeout(()=>{
      this.openSettings();
    },0)
     // Open the dialog
  }
  onDataChange1(event:any){
    this.dropdownClicked = true;
  }
  onDataChange(type){
    
    this.dropdownClicked = true;
  }
  // ngOnDestroy() {
  //   // Clean up listener when component is destroyed
    
  // }
  
    @ViewChild('dialogContent') dialogContent:ElementRef;
    @ViewChild('dialogContainer') dialogContainer: Dialog;
    @ViewChild('themeDropdown') themeDropdown:Dropdown;
    closeDropdowns(){
      // console.log('onclose', this.themeDropdown)
      this.themeDropdown.hide();
      const dialog = document.querySelector('#cp-mainDialog');
      if(dialog){
        const dropdownPanels = dialog.querySelectorAll('.p-dropdown-panel');
        dropdownPanels.forEach(panel =>{
          panel.classList.add('hidden-overlay');
        });
      }
      

      setTimeout(()=>{
        this.settingsFlag = false;
        if(dialog){
          const dropdownPanels = dialog.querySelectorAll('.p-dropdown-panel');
          dropdownPanels.forEach(panel =>{
            panel.classList.remove('hidden-overlay');
          })
        }
      },0)
    }
  profileCopilotTheme: any;
  constructor(
    public app: AppComponent,
    public appMain: AppMainComponent,
    private router: Router,
    private xfservice: ERPSHIPService,
    private columnConfigService: ColumnConfigService,
    private userContext : UserDataService,
    private sidebarService: SidebarService,
    private cdr: ChangeDetectorRef,
    private userData : UserDataService,
    private userProfile: UserProfileService,
    private zIndexService : ZIndexService,
    private layoutService: LayoutService,
    private sidenavService: SidenavService,
    private themeService: ThemeService,
    private cookieService: CookieService,
    private elementRef: ElementRef,
    private sharedService: SharedService,
    private activatedRoute: ActivatedRoute,
    private ngZone: NgZone,
    private roleService : RoleService,
    private regcomservise:RegisterCompanyService,
    private runtimeConfigService: RuntimeConfigService,
    private messageService: MessageService,
    private http: HttpClient,
    private languageService:LanguageService,
    private configService: ConfigService,
    private printService:PrintserviceService
  ) {
      // Centralized theme state
  this.currentYear = new Date().getFullYear();
  this.themeSubject = new BehaviorSubject<string>("light");
  this.activeLanguage = localStorage.getItem('activeLanguage') || 'en';
  try {
    const data = this.userContext.getDecryptedCookie('usercontext');

    if (!data || !data.body) {
      this.handleInvalidUserContext();
      return;
    }

    this.user['Image'] =
      'iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAIAAACp9tltAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAVSURBVChTY/hPNBhVOqp0gJX+/w8AsF2df6BLlVIAAAAASUVORK5CYII=';
    this.udetails = data.body;
  } catch (error) {
    console.error('Error initializing AppTopBarComponent:', error);
    this.handleInvalidUserContext();
  }

    // let data = this.userContext.getDecryptedCookie('usercontext')
    // this.user['Image'] =
    //   'iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAIAAACp9tltAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAVSURBVChTY/hPNBhVOqp0gJX+/w8AsF2df6BLlVIAAAAASUVORK5CYII=';
    //   this.udetails = data.body;
    
    this.xfservice
      .getUserProfile(this.udetails['user_id'])
      .subscribe((data: any) => {
        if (data?.[0]?.details?.themes) {
          this.handleThemeSetup(data?.[0].details?.themes);
          this.router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
              this.handleThemeSetup(this.existingThemes);
            }
          });
        }

        if (data?.[0]?.details) {

          this.userProfile.setProfileTheme(data?.[0]?.details)

          // Clone details object to avoid mutating the original data
          const details = { ...data[0].details };
          this.existingThemes = data?.[0].details?.themes;
          // console.log("existingThemes", this.existingThemes);
          this.selectedLanguage = this.languages.find(lang => lang.code === data?.[0].details?.language);
          // Remove unwanted fields
          delete details.Image;
          delete details.columnconfig;

          // Store the cleaned details object in the encrypted cookie for 7 days
            this.userData.setEncryptedCookie('userdetails', details, 7);
            this.userData.setEncryptedCookie('details', details, 7);
          // this.userData.setEncryptedCookie('role','Admin',7);
        } else {
          console.error('No details found in data');
        }
        if (data.length > 0) {
          this.columnConfigService.setProfileDetails(data);
          this.profileLogo = data?.[0]?.details?.FirstName?.charAt(0).toUpperCase() + data?.[0]?.details?.LastName?.charAt(0).toUpperCase() || '';
          this.user = data[0].details;
          if (data[0].details.Image) {
            this.profileImage =
              'data:image/png;base64,' + data[0].details.Image;
            this.isDataLoaded = true;
          } else {
            this.profileImage =
              'data:image/png;base64,' +
              'iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAIAAACp9tltAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAVSURBVChTY/hPNBhVOqp0gJX+/w8AsF2df6BLlVIAAAAASUVORK5CYII=';
            this.isDataLoaded = true;
          }
        } else {
          this.profileImage =
            'data:image/png;base64,' +
            'iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAIAAACp9tltAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAVSURBVChTY/hPNBhVOqp0gJX+/w8AsF2df6BLlVIAAAAASUVORK5CYII=';
          this.isDataLoaded = true;
        }
        this.checkCurrentRoute();
        this.resetForm();
      });
  }
  private themeSubject: BehaviorSubject<string>;
  private handleInvalidUserContext(): void {
    // Clear cookies
    this.userContext.deleteAllCookies();

    // Show error toast
    this.messageService.add({
      severity: 'error',
      summary: 'Session Expired',
      detail: 'Your session has expired. Please log in again.',
    });

    // Redirect to login page
    this.router.navigate(['/']);
  }
  onCostCenterChange(value: string) {
    
    this.sharedService.changeCostCenter(value); // Update the service with the selected value
  }
  handleThemeSetup(themes?: any): void {  
    const moduleName = this.router.url; // Current route  
    const fallbackTheme = "light"; // Default theme
    const darkThemeAllowedRoutes = ["/home/copilot", "/home/quickShip", "/home/quoteNow"]; // Routes where dark theme is allowed
  
    // Determine the effective theme
    const determineTheme = (): string => {
      const apiTheme = themes?.[moduleName];
      const localStorageTheme = window.localStorage.getItem("theme");
  
      // Validate and prioritize themes for the current route
      if (darkThemeAllowedRoutes.includes(moduleName)) {
        if (this.isValidTheme(apiTheme)) {
          return apiTheme; // Use API-provided theme if valid
        }
        if (this.isValidTheme(localStorageTheme)) {
          return localStorageTheme; // Use localStorage theme if valid
        }
      }
  
      return fallbackTheme; // Default to light for all other routes
    };
  
    const effectiveTheme = determineTheme();
    // console.log("Determined Theme:", effectiveTheme);
  
    // Apply theme only for the current route
    if (darkThemeAllowedRoutes.includes(moduleName) || effectiveTheme === fallbackTheme) {
      this.updateTheme(effectiveTheme, moduleName);
    } else {
      console.error(`Invalid theme application attempted for route: ${moduleName}`);
      this.updateTheme(fallbackTheme, moduleName); // Ensure fallback if invalid
    }
  }
  
  private updateTheme(theme: string, moduleName: string): void {
    if (this.selectedTheme === theme) {
      // console.log("Theme is already applied:", theme);
      return; // Skip redundant updates
    }
  
    // console.log("Applying Theme:", theme, "for module:", moduleName);
  
    this.selectedTheme = theme; // Update internal state
    window.localStorage.setItem("theme", theme); // Save to localStorage
    this.themeService.setTheme(theme); // Apply via service
    this.cdr.detectChanges(); // Trigger UI updates
  }
  
  private isValidTheme(theme: string | null | undefined): boolean {
    return theme === "light" || theme === "dark";
  }
  
  userId;
  dropdownClicked:boolean = false;
  
  onThemeChange(event: any): void {
    // console.log(event.value);
  
    const theme = event.value; // Access the selected theme
    this.themeService.setTheme(theme); // Update the theme globally
  
    // Dynamically determine the current route (module name)
    const moduleName = this.router.url;
    // console.log("Current module name (URL):", moduleName);
  
    // Save the theme in sessionStorage
    window.localStorage.setItem('theme', theme);
  
    // Extract user ID from the decrypted cookie
    const data = this.userContext.getDecryptedCookie('usercontext');
    this.userId = data.body.user_id;
  
    // Retrieve existing themes from the user's profile (or create a new object if none exist)
  // Safely retrieve existing themes or initialize as an empty object
const existingThemes = this.existingThemes ? { ...this.existingThemes } : {};

// Update only the specified module's theme
const updatedThemes = {
  ...existingThemes, // Spread the current themes
  [moduleName]: theme, // Update the theme for the current module
};

// Debugging to verify that only the intended route is updated
// console.log('Existing Themes:', existingThemes);
// console.log('Updated Themes:', updatedThemes);

// Assign the updated themes back to the source without altering unrelated routes
this.existingThemes = updatedThemes;

    
  
    // Set the dropdownClicked flag to true (if needed for UI purposes)
    this.dropdownClicked = true;
  
    // Send the updated themes object to the backend
    this.themeService.postCopilotTheme(this.userId, updatedThemes).subscribe(
      (response) => {
        // // console.log(
        //   `Theme configuration posted successfully for module: ${moduleName}`,
        //   response
        // );
      },
      (error) => {
        console.error('Error posting theme configuration:', error);
        this.warningPopup.showWarning(error?.error?.message || error?.error);
      }
    );
  }
  
  
  savePrinterToLocalStorage(event): void {
    console.log(event);
    if (event) {
      localStorage.setItem('defaultPrinter', event.value);
    }
  }
 url :any;
 outageMessage : any;
  ngOnInit() { 
   // this.fetchPrinters();
   document.documentElement.style.setProperty('--nav-active-menu', '#f0f0f0');
   this.themeService.sideMenuDarkTheme$.subscribe((value) => {
      this.isDarkThemeMenu = value;
      document.documentElement.style.setProperty('--nav-active-menu', value ? '#575757' : '#f0f0f0');
     });

    this.configService.getConfig().subscribe((config) => {
      this.outageMessage = config.outageMessage;
      console.log("outageMessage", this.outageMessage);
    });
      this.roleService.roles$.subscribe((roles) => {
        this.roles = roles;
        console.log("roles",roles);
      });
      this.defaultLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
      // console.log(" this.defaultLocationId", this.defaultLocationId);
    this.MapRoleAccessDetails();
    this.resetForm();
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
        "costcenter"
      ]
    }

    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
        
        this.updateFilterOptions(data);
    })

    this.zIndexService.zindexVisible$.subscribe((zIndex) =>  {
      this.zIndexValue = zIndex;
      // console.log('TopBar zIndex updated to:', this.zIndexValue); // Log the updated z-index value
    //   const url = this.router.url;
      
    //  if (url === '/home/copilot' ) {
    //   const copilotTheme = window.sessionStorage.getItem('copilot-theme');
    //   // console.log(copilotTheme, this.profileCopilotTheme,'copilotTheme');
    //   this.themeService.setTheme(copilotTheme);
    //   this.showCustomizeMenu = true;

    // } 
    // else if (url === '/home/quickShip' ) {
    //   const copilotTheme = window.sessionStorage.getItem('copilot-theme');
    //   // console.log(copilotTheme, this.profileCopilotTheme,'copilotTheme');
    //   this.showCustomizeMenu = true;
    //   this.themeService.setTheme("dark");
    // } 
    // else {
    //   this.themeService.setTheme('light');
    //   // console.log('theme set to light');
    //   this.showCustomizeMenu = true;

    // }
    });

    this.zIndexService.positionVisible$.subscribe((position) => {
      this.positionValue = position; // Update position value
    });

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.isOpen = false; // Close the sidebar when navigation ends
      this.updateLayout(); // Update layout classes
    });

    this.menuitems = [
      {
        label: 'Ship Now',
        icon: 'pi pi-bookmark',
        routerLink: ['/home/shipnow'],
      },
      {
        label: 'Ship Requests / Labels',
        icon: 'pi pi-bookmark',
        routerLink: ['/home/shiprequest'],
      },
      {
        label: 'Shipping Manifest',
        icon: 'pi pi-bookmark',
        routerLink: ['/home/Manifest'],
      },
      {
        label: 'Track Now',
        icon: 'pi pi-bookmark',
        routerLink: ['/home/TrackShipment'],
      },
      {
        label: 'Quote Now',
        icon: 'pi pi-bookmark',
        routerLink: ['/home/Manifest'],
      },
    ];
    // this.themeService.setTheme('light');

    // this.checkCurrentRoute();
    // this.userProfile.profile$.subscribe(profile => {
    //   if (profile?.themes) {
    //     this.profileCopilotTheme = profile?.themes.copilot;
    //     // console.log("this.profileCopilotTheme",this.profileCopilotTheme);
    //     window.sessionStorage.setItem('theme', this.profileCopilotTheme);
    //     this.themeService.setTheme(this.profileCopilotTheme);
    //   } 
    // });
//     this.checkCurrentRoute();
// this.userProfile.profile$.subscribe(profile => {
//   if (profile?.themes) {
//     this.profileCopilotTheme = profile?.themes.copilot;
//     // console.log("this.profileCopilotTheme", this.profileCopilotTheme);
//     window.sessionStorage.setItem('theme', this.profileCopilotTheme);
//     this.themeService.setTheme(this.profileCopilotTheme);
//   } else {
//     // If no profile theme, default to 'light'
//     this.setDefaultTheme();
//   }
// });
let data:any = this.loadPrinterFromLocalStorage();
console.log("printersk", data);

if (data !== undefined && data !== null && data !== "") {
  this.fetchPrinters();
  this.silentPrintingEnabled = true;
} else {
  // Handle the case when data is empty, null, or undefined
  console.log("No printer data found.");
}

  }
  DefaultPrinter:any;
  loadPrinterFromLocalStorage(): void {
    this.DefaultPrinter = localStorage.getItem('defaultPrinter') || "";
    console.log("this.DefaultPrinter",this.DefaultPrinter);
    return  this.DefaultPrinter;
    // if (savedPrinterId) {
    //   // Find the printer that matches the saved deviceId
    //   this.DefaultPrinter = this.printers.find(printer => printer.deviceId === savedPrinterId) || null;
    // }
  }
  loadMaster() {
    const payload = {
      filters: {
        "locationid": '',
        "rowstart": 0,
        "rowend": 50,
      },
    };
    this.xfservice.getMasters(this.ConfigKey, payload).subscribe((responseData) => {
      this.configDataBackup = responseData.data.filter(item=> item.details.CreatedDate).map(item=> item.details)
      this.configDataBackup.sort((a, b) => b.CreatedDate.localeCompare(a.CreatedDate));

      // console.log(this.configDataBackup)
     

      if(this.configDataBackup?.[0]) {
        this.configFormData =  {
          id: this.configDataBackup[0].id,
          ConnectTo: this.configDataBackup?.[0]?.ConnectTo,
          OrderType: this.configDataBackup?.[0]?.OrderType,
          ShipMethod: this.configDataBackup?.[0]?.ShipMethod,
          CostCenter: this.configDataBackup?.[0]?.CostCenter,
          Approver: this.getApproverValue(),
          "CreatedUser":  this.configDataBackup?.[0]?.CreatedUser,
          "UpdatedUser":  this.udetails?.user_id,
          "CreatedDate": this.configDataBackup?.[0]?.CreatedDate,
          "UpdatedDate":new Date(),
        }
        this.isEditFlag = true;
      } else {
        this.resetForm();
        this.isEditFlag = false;
      }
    })
  }
  getApproverValue(): string {
    // Get the current value from the observable or local storage
    return localStorage.getItem('freightQuoteApprover') || 'Shipper';
  }
  
  activeLanguage: string = 'de';
  selectLanguage: string | null = null;

  // Available languages
  
  selectedLanguageForPage = this.languages.find(lang => lang.code === 'en');
  saveConfig() {
    this.xfservice.postMasters(this.ConfigKey, this.configFormData).subscribe(
      (response) => {

        // console.log(response)
            this.handleConfigFormHide();
            this.uploadFile();
          }, 
          (error) => {
            this.warningPopup.showWarning(error?.error?.message || error?.error);
          }
      )
  }


  handleConfigFormHide(){
    this.defaultConfigflag = false;
    this.imageFile = {};
    this.companyLogoFileReset = false;
  }

  
  editConfig() {
    this.configFormData.UpdatedDate=new Date();
    this.configFormData.UpdatedUser=this.udetails.user_id;
    this.xfservice.putMasters(this.ConfigKey, this.configFormData).subscribe((response) => {
      this.handleConfigFormHide();
      this.uploadFile();
    },
  (error) => {
    this.warningPopup.showWarning(error?.error?.message || error?.error);
  })
  }

  updateFilterOptions(data){
    // this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
    //   this.configDataBackup = data.map(iten => item.details)
    // })
    this.locationMasterData = data;
    // this.carrierOptions = [{ id: null, CarrierName: 'Select' }, ...data?.carrierconfiguration];
    // this.orderTypeOptions = [{ id: null, Name: 'Select' }, ...data?.ordertypes];
    // this.erpOptions = [{ id: null, Name: 'Select' }, ...data?.erp]
    // this.countryList = [{ code: null, name: 'Select' }, ...data?.countrylist];
    // this.costCenterOptions = [{ id: null, description: 'Select' }, ...data?.costcenter];
    this.carrierOptions = data?.carrierconfiguration;
    this.orderTypeOptions = data?.ordertypes;
    this.erpOptions = data?.erp;
    this.countryList = data?.countrylist;
    this.costCenterOptions = data?.costcenter;
  }


  updateCarrierOptions(locationId: number): void {
    // Filter the carrier options based on the selected location
    // this.carrierOptions = [
    //   { id: null, CarrierName: 'Select' },
    //   ...this.locationMasterData?.carrierconfiguration.filter((item) => item.LocationId === locationId)
    // ];

    this.carrierOptions = this.locationMasterData?.carrierconfiguration.filter((item) => item.LocationId === locationId);

    // Clear the selected carrier
    this.selectedCarrier = null;

    if (locationId === null) {
      this.selectedLocation = null;
    }
  }

  checkCurrentRoute(): void {
    this.showCustomizeMenu = this.router.url === '/home/copilot';
    this.showCustomizeMenu = this.router.url === '/home/quickShip';

  }

  getCustomizeLabel(): string {
    const currentUrl = this.router.url;
    if (currentUrl === '/home/copilot') {
      return 'ShipperCopilot';
    } else if (currentUrl === '/home/quickShip') {
      return 'Scan and Ship';
    }
    else if (currentUrl === '/home/quoteNow') {
      return 'Quote Now';
    }
    return '';
  }
  

  ngOnDestroy(): void {
    this.settingsFlag = false;
    // Unsubscribe when component is destroyed to prevent memory leaks
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }
  
  private updateLayout() {
    // Get elements for content and topbar
    const contentWrapper = document.querySelector('.content-wrapper');
    const topbar = document.querySelector('.layout-topbar');

    // Add or remove the 'shifted' class based on sidebar state
    if (this.isOpen) {
      contentWrapper?.classList.add('shifted');
      topbar?.classList.add('shifted');
    } else {
      contentWrapper?.classList.remove('shifted');
      topbar?.classList.remove('shifted');
    }
  }

  isDarkTheme(): boolean {
    return this.selectedTheme === 'dark';

  }

  processchat() {
    this.chatflag = true;
  }
  processHForms() {
    this.hflag = !this.hflag;
  }
  getForms(): void {
    // // console.log("getform si calling");
    this.xfservice.getxForms().subscribe((data: any) => {
      this.xforms = data;
      this.xformItems = [
        {
          label: 'Options',
          items: [],
        },
      ];
      this.masterforms = [];
      this.xforms.forEach((xf) => {
        if (xf.details.isActive) {
          let formdata = {
            label: xf.details.formTitle,
            icon: 'pi ' + xf.details.icon,
            rl: '/home/formoperations/' + xf.details.id,
            routerLink: ['/home/formoperations', xf.details.id],
          };
          // formdata.label = xf.details.formName;
          this.xformItems[0].items.push(formdata);
          if (xf.details.formgroupname == 'MasterData') {
            this.items[0].items.push(formdata as never);
          } else if (xf.details.formgroupname == 'SupplierData') {
            this.items[1].items.push(formdata as never);
          } else {
            this.items[2].items.push(formdata as never);
          }

          this.masterforms.push(formdata);
        }
      });

      this.locationpopup_flag = true;
      //alert('XFORM ITEMS ARE : Opened')
    });
  }

  processTheam() {
    this.appMain.configActive = !this.appMain.configActive;
    this.appMain.configClick = true;
  }

  processLogout(): void {
    window.sessionStorage.removeItem('X-Token');
    window.sessionStorage.removeItem('roleAccessData');
    this.userContext.deleteCookie('usercontext');
    this.userContext.deleteCookie('role');
    this.router.navigate(['']);
  }

  openProfile(): void {
    // let cookies = document.cookie;
    // let cparts = cookies.split('=');
    // this.udetails = JSON.parse(cparts[1])

    this.profileflag = true;
  }


  openDefaultConfig(): void {
    this.loadMaster();
    this.defaultConfigflag = true;
    this.companyLogoFileReset = true;
  }

  openCompanySettings(): void {
    this.loadMaster();
    this.openRegisterFormDialog = true;
  }

  openSettings(): void {
    this.settingsFlag = true;
  }

  fileToBase64(file: File) {
    //alert( file.size)
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (reader.result !== null && reader.result !== undefined) {
        this.user['Image'] = reader.result.toString().split(',')[1];
        // alert(base64);
      }
    };
    reader.onerror = (error) => {
      alert('Error: ' + error);
    };
  }
  silentPrintingEnabled: boolean = false;

  Save() {
    if (this.selectLanguage) {
      this.changeLanguage(this.selectLanguage);
      this.activeLanguage = this.selectLanguage; // Update active language
    }

    this.user['user_id'] = this.udetails['user_id'];
    this.user['Language'] = this.activeLanguage; 
    this.user['DefaultPrinter'] =  this.user['DefaultPrinter']; 

    this.xfservice.saveProfile(this.user).subscribe((data: any) => {
      if (this.user.Image) {
        this.profileImage = 'data:image/png;base64,' + this.user.Image;
      }

      this.profileflag = false;
    });
  }
 // Check if the current URL is in the excluded URLs list

   toggle() {
    this.isOpen = !this.isOpen; // Toggle the sidebar state
    this.sidebarToggled.emit(this.isOpen); // Emit the sidebar state to parent
    // Get elements for content and topbar
    const contentWrapper = document.querySelector('.content-wrapper');
    const topbar = document.querySelector('.layout-topbar');

    // Add or remove the 'shifted' class based on sidebar state
    if (this.isOpen) {
      contentWrapper?.classList.add('shifted');
      topbar?.classList.add('shifted');
    } else {
      contentWrapper?.classList.remove('shifted');
      topbar?.classList.remove('shifted');
    }
    this.sidebarService.setSidebarState(this.isOpen);
    this.sidenavService.toggleSidenav();
  }
  shouldShowSidenav(): boolean {
    const isExcludedUrl = this.excludedUrls.some(excludedUrl => this.router.url.startsWith(excludedUrl));
    
    // If not excluded, add more logic here
    if (!isExcludedUrl) {
      return true;
      // Additional logic
      // For example, check if the user is logged in or some other condition
      
    }
    this.isOpen = false;
    return false;
  }
  
  reloadCurrentRoute(master) {
    if (this.router.url === master.path) {
      // Force reload of the current page
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate([master.path], { state: { roleData: master } });
      });
    } else {
      // Navigate to the clicked route
      this.router.navigate([master.path], { state: { roleData: master } });
    }
  }


  resetForm() {
    this.configFormData = {
      ConnectTo: "Select",
      OrderType: "Select",
      ShipMethod: "Select",
      CostCenter: "Select",
      "CreatedUser":  this.udetails.user_id,
      "UpdatedUser":  this.udetails.user_id,
      "CreatedDate":new Date(),
      "UpdatedDate":new Date(),
    }
  }

  openChangePassword(): void {
    this.loadMaster();
    this.changePasswordFlag = true;
  }
  

  validatePassword(password: string): boolean {
    const regexPattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,15}$/;
    return regexPattern.test(password);
  }
  
  checkPasswordMatch(): boolean {
    if (this.changePasswordData.newPassword !== this.changePasswordData.confirmPassword) {
      this.passwordMatchError = 'Passwords do not match!';
      return false;
    } else {
      this.passwordMatchError = '';
      return true;
    }
  }
  
  
  
  savePassword() {
    if (!this.validatePassword(this.changePasswordData.newPassword)) {
      this.passwordError = 'Password must be between 8-15 characters, contain at least one uppercase letter, one number, and one special character.';
      return;  // Don't proceed with the API call if validation fails
    } else {
      this.passwordError = ''; // Clear error if validation passes
    }
  
   
    const payload = {
      LocationId: this.udetails.LocationId,
      UserId: this.udetails.user_id,
      CurrentPassword: this.changePasswordData.currentPassword,
      NewPassword: this.changePasswordData.newPassword
    };
  
    // Check if the new password and confirm password match
    const isPasswordMatch = this.checkPasswordMatch();
    if (isPasswordMatch) {
  
      this.xfservice.postPasswordMasters(payload).subscribe(
        (response) => {
          // console.log(response)
          this.handleChangePasswordFormHide();
        },
        (error) => {
          console.error('Current password validation failed', error);
          this.warningPopup.showWarning(error?.error?.message || error?.error);
        }
      );
    } else {
      (error) => {
        this.warningPopup.showWarning(error)
      }
    }
  }
  
  
  handleChangePasswordFormHide() {
    this.changePasswordFlag = false;
  }
  
  
  toggleCurrentPassword() {
    this.showCurrentPassword = !this.showCurrentPassword;
  }
  
  toggleNewPassword() {
    this.showNewPassword = !this.showNewPassword;
  }
  
  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  MapRoleAccessDetails(){
    this.sharedService.roleDetails$.subscribe(roleAccessData => {
      if(roleAccessData){
        const filteredMaster = roleAccessData?.ConfigureRoles?.masters;
        this.masterMenuDetails.forEach(item=>{
          if( filteredMaster.hasOwnProperty(item.masterName)){
              item.visible = filteredMaster[item.masterName].viewAccess;
              item.viewAccess = filteredMaster[item.masterName].viewAccess;
              item.writeAccess = filteredMaster[item.masterName].writeAccess;
              item.orderFlow = filteredMaster[item.masterName].orderFlow;
              this.masterAccessFlag = true;
          }
          else{
            if(item.masterName!='Roles'){
              item.visible = false;
              item.viewAccess = false;
              item.writeAccess = false;
              item.orderFlow = 0;
            }
             
          }
        })
        this.masterMenuDetails.sort((a, b) => a.orderFlow - b.orderFlow);

        const sideMenuAcces = roleAccessData?.ConfigureRoles?.modules;
        this.sideMenuDetails.forEach(item=>{
          if( sideMenuAcces.hasOwnProperty(item.Name)){
              item.visible = sideMenuAcces[item.Name].viewAccess;
              item.viewAccess = sideMenuAcces[item.Name].viewAccess;
              item.writeAccess = sideMenuAcces[item.Name].writeAccess;
              item.orderFlow = sideMenuAcces[item.Name].orderFlow;
          }
          else{
            if(item.Name!='DashBoards' && item.Name!='FeightAudit' && item.Name!='FreightQuoteOrder'){
              item.visible = false;
              item.viewAccess = false;
              item.writeAccess = false;
              item.orderFlow = 0;
            }
          }
        })
        this.sideMenuDetails.sort((a, b) => a.orderFlow - b.orderFlow);
//         // Assuming sideMenuDetails contains the given array
// this.sideMenuDetails.forEach(menuItem => {
//   if (menuItem.Name === "BatchShip") {
//       menuItem.visible = true;
//       menuItem.viewAccess = true;
//       menuItem.writeAccess = true;
//   }
// });

// console.log("Updated sideMenuDetails", this.sideMenuDetails);

//         console.log("sideMenuDetails",this.sideMenuDetails);

        const concatRoleAccessData = {'data':this.sideMenuDetails.concat(this.masterMenuDetails), 'token': window.sessionStorage.getItem('X-Token')} 
        this.sharedService.updateMappedRoleDetails(concatRoleAccessData);
      }
    });
   
  }
  // saveregister(registerForm: any) {
  //   if (registerForm.valid) {
  //     this.regcomservise.saveCompany(this.newcompany).subscribe(
  //       (data) => {
  //         if(data.responseCode === 1000)
  //         {
  //           this.warningPopup.showWarning("Company Created Succesfully")
  //         }
  //         else {
  //           this.warningPopup.showWarning("Failed to Create Company")

  //         }
  //       },
  //       (error) => {
  //         alert(error);
  //         this.warningPopup.showWarning(error?.error?.message || error?.error);
  //       }
  //     );
  //   } else {
  //     alert('Please fill out all required fields correctly.');
  //   }
  // }

  saveCompany() {
    this.regcomservise.saveCompany(this.newcompany).subscribe(
      (data) => {
        this.handleSidebarHide()
        if(data.responseCode === 1000)
        {
          this.warningPopup.showWarning("Company Created Succesfully")
        }
        else {
          this.warningPopup.showWarning("Failed to Create Company")

        }
      },
      (error) => {
        alert(error);
        this.warningPopup.showWarning(error?.error?.message || error?.error);
      }
    );
  }


  editCompany() {
    this.handleSidebarHide()
  }

  transform(columns: any[]): any[] {
    return columns?.filter((col) => col.visible);
  }

  onSelectCompanyLogo(e: any ) {
    console.log('FileUploadEvent', e);
    this.imageFile = e.files[0];
  }

  imageCropped(e: ImageCroppedEvent) {
    this.cropImaged = e;
  }

  async uploadFile() {
    if (!this.cropImaged.file) {
      console.error('No file selected for upload.');
      return;
    }
    var config = await lastValueFrom(this.runtimeConfigService.loadConfig());

    const sasUrl = 'https://eshipjetsatge.blob.core.windows.net?sv=2022-11-02&ss=bfqt&srt=sco&sp=rwdlacupiytfx&se=2025-12-06T18:01:02Z&st=2024-12-07T10:01:02Z&spr=https&sig=DkamrpjwQcJhMJw4v%2FW6wXZ50DfR4KCJ8eg74c4mvmI%3D';
    try {
      if(config.environment == 'Demo'){
        var containerName = 'company-logo-demo'; 
      }else{
        var containerName = 'company-logo-dev'; 
      }
      const blobServiceClient = new BlobServiceClient(sasUrl);
      const containerClient = blobServiceClient.getContainerClient(containerName);

      const blobName = 'companylog';
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);

      const uploadResponse = await blockBlobClient.uploadBrowserData(this.cropImaged.file, {
        blobHTTPHeaders: { blobContentType: this.cropImaged.file.type },
      });

      console.log('Upload Response:', uploadResponse);
     
    } catch (error) {
      console.error('Error during upload:', error);
   
    }
  }

  handleSidebarHide() {
    this.isEditFlag = false;
    this.showSidebarOverlay = false;
    this.openRegisterFormDialog = false;
    this.zIndexService.setZIndex(false);
  }

  selectLanguages(languageCode: string): void {
    this.selectLanguage = languageCode;  // Store selected language temporarily
  }

  // Method to change language
  changeLanguage(languageCode: string): void {
    this.languageService.setActiveLanguage(languageCode);
    this.activeLanguage = languageCode;
    // Optionally, make an API call or reload specific data for the new language
    // Example: this.loadTranslations(languageCode);
  }
   // Method to get the language name
   getLanguageName(languageCode: string): string | undefined {
    return this.languages.find(lang => lang.code === languageCode)?.name;
  }
    // Get the class for the flag based on the language code
    getFlagClass(languageCode: string): string {
      const lang = this.languages.find(lang => lang.code === languageCode);
      return lang ? lang.flag : '';  // Return the flag class or an empty string
    }

    printers : any; // Array to hold the list of printers
  selectedPrinter: any = null; // To bind the selected printer
  displayDialogPrinter: boolean = false; // To control the visibility of the dialog
  freightQuoteApprover : any;
  fetchPrinters() {
    this.printService.getPrinters().subscribe(response => {
      if (response.printers && response.printers.length > 0) {
        this.printers = response.printers;
        console.log('Available Printers:', response.printers);
      } else {
        this.showPrintToolAlert();
      }
    }, error => {
      console.error('Error fetching printers:', error);
      this.showPrintToolAlert();
    });
  }
  
  showPrintToolAlert() {
    this.warningPopup.showWarning("To enable Silent Printing, please run the Eshipjet Print Connect Tool.")
    this.silentPrintingEnabled = false;
  
  }
  onSilentPrintingToggle() {
    if (this.silentPrintingEnabled) {
      this.fetchPrinters();
    }
  }
}
