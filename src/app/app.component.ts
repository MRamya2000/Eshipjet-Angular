import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { PrimeNGConfig } from 'primeng/api';
import { LoadingService } from './services/loading-service.service';
import { lastValueFrom, Observable } from 'rxjs';
import { CopilotAuthService } from './services/copilot-auth.service';
import { ThemeService } from './theme.service';
import { NavigationStart, Router } from '@angular/router';
import { ZIndexService } from './services/zindex.service';
import { ERPSHIPService } from './erpship.service';
import { CookieService } from 'ngx-cookie-service';
import { SharedService } from './services/ship-now/shared.service';
import { SwUpdate } from '@angular/service-worker';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'ShipV1';
  layoutMode = 'horizontal';
  darkMenu = false;
  profileMode = 'popup';
  inputStyle = 'outlined';
  ripple: boolean = false;
  isLoading$: Observable<boolean>;
  loaderText: string = 'Please wait...';
  constructor(
    private primengConfig: PrimeNGConfig,
    private loadingService: LoadingService,
    private copilotAuthService: CopilotAuthService,
    private themeService : ThemeService,
    private zIndexService: ZIndexService,
    private router: Router,
    private xfservice: ERPSHIPService,
    private cookieService: CookieService,
    private sharedService: SharedService,
    private cdr: ChangeDetectorRef,
    private swUpdate: SwUpdate
  ) {
    // if (this.swUpdate.isEnabled) {
    //   this.swUpdate.versionUpdates.subscribe(() => {
    //     const newVersion = Date.now().toString(); // Generate a unique version identifier
    
    //     // Retrieve the last stored version
    //     const storedVersion = localStorage.getItem('appUpdated');
    
    //     if (storedVersion !== newVersion) {
    //       if (confirm('A new version is available. Reload to update?')) {
    //         localStorage.setItem('appUpdated', newVersion); // Store the version to prevent multiple prompts
    
    //         if (this.swUpdate.isEnabled) {
    //           this.swUpdate.activateUpdate().then(() => {
    //             location.reload(); // Hard reload
    //           });
    //         } else {
    //           location.reload();
    //         }
    //       }
    //     }
    //   });
    // }
    
    setTimeout(() => {
      this.isLoading$ = this.loadingService.loading$;
    this.loadingService.updateLoaderText(
      'Please wait....'
    );
    this.cdr.detectChanges();
    }, 100);
  
    try {
      var config: any = localStorage.getItem('configuration');
      var configSettings: any = JSON.parse(config);

      this.title = configSettings.title;
      // this.layoutMode = configSettings['layoutMode']
      // this.darkMenu = configSettings['darkMenu']
      // this.app.profileMode = configSettings['profileMode']
      this.inputStyle = configSettings['inputStyle'];
      this.ripple = configSettings['ripple'];
    } catch (e) {}
  }
  currentTheme: string;

  ngOnInit() {
       // Listen for route changes to update ZIndexService
   this.router.events.subscribe(event => {
    if (event instanceof NavigationStart) {
      this.zIndexService.setZIndex(false);
    }
  });
    this.primengConfig.ripple = true;
    this.loadingService.loaderText$.subscribe((text: string) => {
      this.loaderText = text;
    });
    this.themeService.currentTheme$.subscribe((theme) => {
      this.currentTheme = theme;
    });
    this.loadRoleDetails();
  }
  get formattedLoaderText(): string {
    return this.loaderText.replace(/\n/g, '<br>');
  }

  async loadRoleDetails(){
    try {
      const roleCookie = this.cookieService.get('role');
      if (roleCookie) {
        const parsedRole = JSON.parse(roleCookie);
        if (parsedRole?.Role) {
          const roleDetails = await lastValueFrom(this.xfservice.getRoleDetails({ "Role": parsedRole.Role }));
          this.sharedService.updateRoleDetails(roleDetails); 
        }
      } else {
        console.warn('Role cookie is empty or undefined');
      }
    } catch (error) {
      console.error('Error parsing role cookie:', error);
    }
    
  }
}