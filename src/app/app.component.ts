import { Component, OnInit } from '@angular/core';
import { PrimeNGConfig } from 'primeng/api';
import { LoadingService } from './services/loading-service.service';
import { Observable } from 'rxjs';
import { CopilotAuthService } from './services/copilot-auth.service';
import { ThemeService } from './theme.service';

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
    private themeService : ThemeService
  ) {
    this.isLoading$ = this.loadingService.loading$;
    this.loadingService.updateLoaderText(
      'Please wait....'
    );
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
    this.primengConfig.ripple = true;
    this.loadingService.loaderText$.subscribe((text: string) => {
      this.loaderText = text;
    });
    this.themeService.theme$.subscribe((theme) => {
      this.currentTheme = theme;
    });
  
  }
  get formattedLoaderText(): string {
    return this.loaderText.replace(/\n/g, '<br>');
  }
}
