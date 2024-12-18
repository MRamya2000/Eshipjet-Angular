import { ChangeDetectorRef, Component, OnInit, ViewChild, ElementRef, HostListener, OnDestroy, NgZone } from '@angular/core';

import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { MenuItem, MessageService, PrimeNGConfig } from 'primeng/api';
import { HttpClient } from '@angular/common/http';
import { SplitButtonModule } from 'primeng/splitbutton';

import { filter } from 'rxjs/operators'; // Import filter operator

import { Dropdown, DropdownChangeEvent } from 'primeng/dropdown'; 
import { BehaviorSubject, Subscription } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { Dialog } from 'primeng/dialog';
import { AppComponent } from 'src/app/app.component';
import { AppMainComponent } from 'src/app/app-main/app-main.component';
import { ERPSHIPService } from 'src/app/erpship.service';
import { ColumnConfigService } from 'src/app/services/column-config-service';
import { UserDataService } from 'src/app/services/user-data.service';
import { SidebarService } from 'src/app/sidebar.service';
import { ZIndexService } from 'src/app/services/zindex.service';
import { UserProfileService } from 'src/app/services/ user-profile.service';
import { LayoutService } from 'src/app/services/layout.service';
import { SidenavService } from 'src/app/services/sidenav.service';
import { ThemeService } from 'src/app/theme.service';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { SharedService } from 'src/app/services/ship-now/shared.service';
import { RoleService } from 'src/app/services/role.service';

@Component({
  selector: 'app-e-dashboard',
  templateUrl: './e-dashboard.component.html',
  styleUrl: './e-dashboard.component.scss'
})
export class EDashboardComponent implements OnInit {
  constructor(private roleService: RoleService) {}
  
  isSidebarOpen = false; // Sidebar state

  userRoles: string[] = ['Admin', 'Editor', 'Viewer'];
  ngOnInit(): void {
    const roles = ['Admin', 'Editor', 'Viewer','Ilogin'];
    this.roleService.setRoles('Ilogin');
  }

  onSidebarToggle(isOpen: boolean) {
    this.isSidebarOpen = isOpen;

    const contentWrapper = document.querySelector('.content-wrapper');
    const topbar = document.querySelector('.layout-topbar');

    if (this.isSidebarOpen) {
      contentWrapper?.classList.add('shifted');
      topbar?.classList.add('shifted');
    } else {
      contentWrapper?.classList.remove('shifted');
      topbar?.classList.remove('shifted');
    }
  }
}