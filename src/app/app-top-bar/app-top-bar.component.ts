import { ChangeDetectorRef, Component, OnInit, ViewChild, ElementRef, HostListener, OnDestroy } from '@angular/core';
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
import { Subscription } from 'rxjs';
import { UserProfileService } from '../services/ user-profile.service';
import { CookieService } from 'ngx-cookie-service';
import { Dialog } from 'primeng/dialog';
import { SharedService } from '../services/ship-now/shared.service';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';

@Component({
  selector: 'app-topbar',
  templateUrl: './app-top-bar.component.html',
  styleUrls: ['./app-top-bar.component.scss'],
})
export class AppTopBarComponent implements OnDestroy {
  showNavbar: boolean = false;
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
  selectedLanguage: string = 'auto';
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

  languages = [
    { label: 'Auto-Detect', value: 'auto' },
    { label: 'English', value: 'en' },
    { label: 'Spanish', value: 'es' }
  ];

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
  configFormData: any;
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

  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;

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
      console.log('onclose', this.themeDropdown)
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


  ) {
    let data = this.userContext.getDecryptedCookie('usercontext')
    this.user['Image'] =
      'iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAIAAACp9tltAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAVSURBVChTY/hPNBhVOqp0gJX+/w8AsF2df6BLlVIAAAAASUVORK5CYII=';
    // let cookies = document.cookie;
    // let cparts = cookies.split('=');
    this.udetails = data.body;

    this.themeService.currentTheme$.subscribe(theme => {
      this.selectedTheme = theme ?? 'light';  // Use 'light' if theme is undefined
    });
    
    this.xfservice
      .getUserProfile(this.udetails['user_id'])
      .subscribe((data: any) => {

        if (data?.[0]?.details) {
        this.userProfile.setProfileTheme(data?.[0]?.details)
        
          // Clone details object to avoid mutating the original data
          const details = { ...data[0].details };
          
          // Remove unwanted fields
          delete details.Image;
          delete details.columnconfig;
        
          // Store the cleaned details object in the encrypted cookie for 7 days
          this.userData.setEncryptedCookie('details', details, 7);
        } else {
          console.error('No details found in data');
        }        
              
        if (data.length > 0) {
          this.columnConfigService.setProfileDetails(data);
          if (data[0].details.Image) {
            this.profileImage =
              'data:image/png;base64,' + data[0].details.Image;
            this.user = data[0].details;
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
        this.resetForm();
      });

    /* this.xfservice.getxForms().subscribe((data) => {
       this.xforms = data;
       this.xformItems = [
         {
           label: 'Options',
           items: [],
         },
       ];
       this.xforms.forEach((xf) => {
         if (xf.details.isActive) {
           let formdata = {
             label: '',
             icon: 'pi pi-times',
             routerLink: ['formoperations', xf.details.id],
           };
           formdata.label = xf.details.formName;
           this.xformItems[0].items.push(formdata);
         
         }
       });
     });*/
  }

  userId;
  dropdownClicked:boolean = false;
  onThemeChange(event: any): void {
    console.log( event.value);
    // event.preventDefault();
    // event.stopPropagation();
    const theme = event.value; // Access event.value directly
    this.themeService.setTheme(theme); // Update the theme in the service
    window.sessionStorage.setItem('copilot-theme', theme);
    let data = this.userContext.getDecryptedCookie('usercontext');
    this.userId = data.body.user_id;
    
    this.dropdownClicked = true;
    this.themeService.postCopilotTheme(this.userId,"copilot" ,theme).subscribe(
      (response) => {
        console.log(
          'theme configuration posted successfully:',
          response
          
        );
        // this.userProfile.setProfileTheme(theme);
      },
      (error) => {
        console.error('Error posting default column configuration:', error);
      }
    );
    
    
  }

 url :any;

  ngOnInit() { 
    const url = this.router.url;
    console.log("this.url", this.url)
    if (url === '/home/copilot' ) {
      const copilotTheme = window.sessionStorage.getItem('copilot-theme');
      console.log(copilotTheme, this.profileCopilotTheme,'copilotTheme');
      this.themeService.setTheme(copilotTheme);
    } 
    else if (url === '/home/quickShip' ) {
      const copilotTheme = window.sessionStorage.getItem('copilot-theme');
      console.log(copilotTheme, this.profileCopilotTheme,'copilotTheme');
      this.themeService.setTheme("dark");
    } 
    else {
      this.themeService.setTheme('light');
      console.log('theme set to light');
    }
    this.defaultLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    this.resetForm();
    const payload = {
      "locationid": this.defaultLocationId,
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
        
        this.updateFilterOptions(data);
    })

    this.zIndexService.zindexVisible$.subscribe((zIndex) =>  {
      this.zIndexValue = zIndex;
      console.log('TopBar zIndex updated to:', this.zIndexValue); // Log the updated z-index value
      const url = this.router.url;
      
     if (url === '/home/copilot' ) {
      const copilotTheme = window.sessionStorage.getItem('copilot-theme');
      console.log(copilotTheme, this.profileCopilotTheme,'copilotTheme');
      this.themeService.setTheme(copilotTheme);
      this.showCustomizeMenu = true;

    } 
    else if (url === '/home/quickShip' ) {
      const copilotTheme = window.sessionStorage.getItem('copilot-theme');
      console.log(copilotTheme, this.profileCopilotTheme,'copilotTheme');
      this.showCustomizeMenu = true;
      this.themeService.setTheme("dark");
    } 
    else {
      this.themeService.setTheme('light');
      console.log('theme set to light');
      this.showCustomizeMenu = true;

    }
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
    this.checkCurrentRoute();
    this.userProfile.profile$.subscribe(profile => {
      if (profile?.themes) {
        this.profileCopilotTheme = profile?.themes.copilot;
        window.sessionStorage.setItem('copilot-theme', this.profileCopilotTheme);
        if (this.url === '/home/copilot' || this.url === '/home/quickShip') {
          console.log(this.profileCopilotTheme, 'profileCopilotTheme', 'copilot-theme ');
          this.themeService.setTheme(this.profileCopilotTheme);
          this.showCustomizeMenu = true;

          
        } else {
          window.sessionStorage.setItem('copilot-theme', 'light');
          this.themeService.setTheme('light');
        }
      } else {
        // this.themeService.setTheme('light');
        
      }
    });
    
    if(this.url !== '/home/copilot' && this.url != '/home/quickShip'){
      this.themeService.setTheme('light');
    }
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        // Set theme to light if the URL is not dark-theme-component
        // this.themeService.setTheme(event.url === '/home/copilot' ? this.selectedTheme : 'light');
        if (event.url === '/home/copilot' || this.url === '/home/quickShip') {
          // const selectedTheme = window.sessionStorage.getItem('copilot-theme') || 'light';
          this.themeService.setTheme(this.profileCopilotTheme);
          window.sessionStorage.setItem('copilot-theme', this.profileCopilotTheme);
          this.showCustomizeMenu = true;
          this.cdr.detectChanges(); 
        } 
        else if (event.url === '/home/quickShip') {
          // const selectedTheme = window.sessionStorage.getItem('copilot-theme') || 'light';
          this.themeService.setTheme("dark");
          window.sessionStorage.setItem('copilot-theme', this.profileCopilotTheme);
          this.showCustomizeMenu = true;
          this.cdr.detectChanges(); 
        } 
        else {
          this.themeService.setTheme('light');
          this.cdr.detectChanges(); 

        }

      }
    });

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        // Check if the current route matches '/customize-shipper-copilot'
        this.showCustomizeMenu = this.router.url === '/home/copilot';
        this.showCustomizeMenu = this.router.url === '/home/quickShip';
      }
    });
  }


  loadMaster() {
    const payload = {
      filters: {
        "locationid": '',
        "rowstart": 0,
        "rowend": 50,
      },
    };
    this.xfservice.getMasters(this.ConfigKey, payload).subscribe((data) => {
      this.configDataBackup = data.filter(item=> item.details.CreatedDate).map(item=> item.details)
      this.configDataBackup.sort((a, b) => b.CreatedDate.localeCompare(a.CreatedDate));

      console.log(this.configDataBackup)
     

      if(this.configDataBackup?.[0]) {
        this.configFormData =  {
          id: this.configDataBackup[0].id,
          ConnectTo: this.configDataBackup?.[0]?.ConnectTo,
          OrderType: this.configDataBackup?.[0]?.OrderType,
          ShipMethod: this.configDataBackup?.[0]?.ShipMethod,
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


  saveConfig() {
    this.xfservice.postMasters(this.ConfigKey, this.configFormData).subscribe(
      (response) => {

        console.log(response)
            this.handleConfigFormHide();
          }, 
          (error) => {
            
          }
      )
  }


  handleConfigFormHide(){
    this.defaultConfigflag = false;
  }

  
  editConfig() {
    this.configFormData.UpdatedDate=new Date();
    this.configFormData.UpdatedUser=this.udetails.user_id;
    this.xfservice.putMasters(this.ConfigKey, this.configFormData).subscribe((response) => {
      this.handleConfigFormHide();
    }, 
  (error) => {

  })
  }

  updateFilterOptions(data){
    // this.xfservice.getMasters(this.ConfigKey).subscribe((data) => {
    //   this.configDataBackup = data.map(iten => item.details)
    // })
    this.locationMasterData = data;
    this.carrierOptions = [{ id: null, CarrierName: 'Select' }, ...data?.carrierconfiguration];
    this.orderTypeOptions = [{ id: null, Name: 'Select' }, ...data?.ordertypes];
    this.erpOptions = [{ id: null, Name: 'Select' }, ...data?.erp]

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
    // console.log("getform si calling");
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

  Save() {
    this.user['user_id'] = this.udetails['user_id'];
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
  
  reloadCurrentRoute(route: string) {
    if (this.router.url === route) {
      // Force reload of the current page
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate([route]);
      });
    } else {
      // Navigate to the clicked route
      this.router.navigate([route]);
    }
  }


  resetForm() {
    this.configFormData = {
      ConnectTo: "Select",
      OrderType: "Select",
      ShipMethod: "Select",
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
          console.log(response)
          this.handleChangePasswordFormHide();
        },
        (error) => {
          console.error('Current password validation failed', error);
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
}
