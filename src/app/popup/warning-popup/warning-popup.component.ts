import { Component, Input, Output, EventEmitter,ViewEncapsulation, ElementRef, ViewChild, Renderer2  } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ZIndexService } from 'src/app/services/zindex.service';
@Component({
  selector: 'app-warning-popup',
  templateUrl: './warning-popup.component.html',
  styleUrls: ['./warning-popup.component.scss'],  
})
export class WarningPopupComponent {
  @ViewChild('alwaysOnTopDialog') dialogRef!: ElementRef;
  title: any;
  reloadFlag: any = false;
  constructor(private messageService: MessageService,zindex : ZIndexService,private renderer: Renderer2) {
    this.bringToTop();
  }
  isPopupVisible = false;
  message:any;
  showWarning(message: any, reloadFlag: boolean = false) {
    this.isPopupVisible = true;
    this.message=message;
    this.reloadFlag = reloadFlag
  }
  bringToTop() {
    setTimeout(() => {
      const dialogElement = document.querySelector('.always-on-top-dialog');
      if (dialogElement) {
        this.renderer.setStyle(dialogElement, 'z-index', '999999999999999'); // Ensure highest z-index
      }
    });
  }
  clearWarnings() {
    this.messageService.clear();
    this.isPopupVisible = false;
    if(this.reloadFlag){
      window.location.reload();
    }
  }
}
