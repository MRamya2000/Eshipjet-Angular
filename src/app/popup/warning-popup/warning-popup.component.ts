import { Component, Input, Output, EventEmitter,ViewEncapsulation  } from '@angular/core';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'app-warning-popup',
  templateUrl: './warning-popup.component.html',
  styleUrls: ['./warning-popup.component.scss'],  
})
export class WarningPopupComponent {
  title: any;
  reloadFlag: any = false;
  constructor(private messageService: MessageService) {}
  isPopupVisible = false;
  message:any;
  showWarning(message: any, reloadFlag: boolean = false) {
    this.isPopupVisible = true;
    this.message=message;
    this.reloadFlag = reloadFlag
  }

  clearWarnings() {
    this.messageService.clear();
    this.isPopupVisible = false;
    if(this.reloadFlag){
      window.location.reload();
    }
  }
}
