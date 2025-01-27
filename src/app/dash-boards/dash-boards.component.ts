import { Component } from '@angular/core';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { EditDashboardComponent } from './edit-dashboard/edit-dashboard.component';
import { LanguageService } from '../services/language.service';
// import { TranslatePipe } from '../common/pipes/translate.pipe';

@Component({
  selector: 'app-dash-boards',
  templateUrl: './dash-boards.component.html',
  styleUrls: ['./dash-boards.component.scss'],
  providers: [DialogService]
})
export class DashBoardsComponent {

  isOpen: boolean = true;
  showButton: boolean = true;
  showButton1: boolean = true;
  showButton2: boolean = true;
  dashboardList : any[] = [];

  constructor(
    private dialogService: DialogService,
    // private translatePipe: TranslatePipe
    private languageService: LanguageService
  ) { }

  ngOnInit() {

    this.dashboardList = [
      {
        icon: '/assets/images/ship-request.png',
        label: 'Ship Request / Label',
        routePath: '/home/shiprequest',
        active: false
      },
      {
        icon: '/assets/images/ship.png',
        label: 'Ship Now',
        routePath: '/home/shipnow',
        active: true
      },
      {
        icon: '/assets/images/track.png',
        label: 'Track Now',
        routePath: '/home/TrackShipment',
        active: false
      },
    ]
  }

  toggle() {
    this.isOpen = !this.isOpen;
  }
  
  editDashboard() {
    const translatedHeader = this.languageService.translate('Customise your shortcuts'); 

    const ref = this.dialogService.open(EditDashboardComponent, {
      data: this.dashboardList,
      header: translatedHeader,
      width: '400px',
      height: '500px',
      baseZIndex: 999,
      closeOnEscape: false,
      contentStyle: {height: 'calc(100% - 83px)'}
    });
    ref.onClose.subscribe((data) => {
      if(data) {

      }
    })
  }
}


