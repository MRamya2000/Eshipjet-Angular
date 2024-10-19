import { Component, ElementRef, Input, OnInit, SimpleChanges, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { Inject }  from '@angular/core';
import { DOCUMENT } from '@angular/common'; 
import { SidebarService } from '../sidebar.service';
import { ZIndexService } from '../services/zindex.service';
@Component({
  selector: 'app-progress-status',
  templateUrl: './progress-status.component.html',
  styleUrls: ['./progress-status.component.scss'],
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class ProgressStatusComponent implements OnInit {
  cancelProgress: any;
  shippedProgress: any;
  openProgress: any;
  @ViewChild('totalrecords') ele1: ElementRef;
  @ViewChild('openrecords') ele2: ElementRef;
  @ViewChild('shippedrecords') ele3: ElementRef;
  @ViewChild('cancelledrecords') ele4: ElementRef;
  constructor(private router: Router,
    private myElement: ElementRef,private sidebar : SidebarService,private zIndex : ZIndexService
  ) {
  }
  @Input() parentResponse!: any;
  @Input() documentsCount!:any;
  @Input() sharedViewFunction!: () => void;

  isButtonAvl:boolean;

  pageTitle: string = 'Ship Request / Label';
  buttonTitle: string = 'Create Ship Request / Label';
  total: number = 100; // Example total records
  active: number = 80; // Example active records
  inActive: number = 20;
  statusProgressBarClick() {}
  onTitleBtnClick() {
  
  }
  ngOnInit(): void {
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes['parentResponse'] && changes['parentResponse'].currentValue) {
      this.pageTitle=this.parentResponse.pageTitle
      this.isButtonAvl=this.parentResponse.isButtonAvl;
      if (this.isButtonAvl){
        this.buttonTitle=this.parentResponse.buttonTitle
      }
      this.cancelProgress = this.parentResponse.shipmentState?.find(item => item.code=="CAN" );
      this.shippedProgress = this.parentResponse.shipmentState?.find(item => item.code=="SPD" );
      this.openProgress = this.parentResponse.shipmentState?.find(item => item.code=="OPN" );
      if (this.cancelProgress){
        const borderColor=this.darkenColor(this.cancelProgress?.colorpicker,30)
        document.documentElement.style.setProperty('--cancelProgress-border-color', borderColor);
      }
      if (this.shippedProgress){
        const borderColor=this.darkenColor(this.shippedProgress?.colorpicker,30)
        document.documentElement.style.setProperty('--shippedProgress-border-color', borderColor);
      }
      if (this.openProgress){
        const borderColor=this.darkenColor(this.openProgress?.colorpicker,30)
        document.documentElement.style.setProperty('--openProgress-border-color', borderColor);
      }
    
    }
  }
  activeCheck(type:string): void{
    this.ele1.nativeElement.classList.remove('active')
    this.ele2.nativeElement.classList.remove('active')
    this.ele3.nativeElement.classList.remove('active')
    this.ele4.nativeElement.classList.remove('active')
    if(type ==='total'){
      this.ele1.nativeElement.classList.add('active')
    }
    else if(type ==='open'){
      this.ele2.nativeElement.classList.add('active')
    }
    else if(type ==='shipped'){
      this.ele3.nativeElement.classList.add('active')
    }
    else{
      this.ele4.nativeElement.classList.add('active')
    }
 
  }
  callParentView(): void {
    if(this.buttonTitle === 'Add EEI'){
      this.router.navigate(['/home/AddEEIPopup']);
    }
    else if(this.buttonTitle === "Create Batch")
    {
      this.sidebar.show();
      this.zIndex.setZIndex(true);

    }
    else{
      this.router.navigate(['/home/shiprequestmodal']);
    }
    if (this.sharedViewFunction) {
      this.sharedViewFunction(); 
    }
  }
  darkenColor(color: string, percentage: number): string {
    let r: number, g: number, b: number;

    // Check if the color is a hex code
    if (color.startsWith('#')) {
      const hex = color.slice(1);
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      // Assume it's an RGB string
      const match = color.match(/rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/);
      if (!match) {
        throw new Error("Invalid color format");
      }
      r = parseInt(match[1], 10);
      g = parseInt(match[2], 10);
      b = parseInt(match[3], 10);
    }

    const darken = (value: number): number => {
      return Math.max(0, Math.min(255, Math.round(value * (1 - percentage / 100))));
    };

    const darkenedR = darken(r);
    const darkenedG = darken(g);
    const darkenedB = darken(b);

    // Convert back to hex
    return `#${((1 << 24) + (darkenedR << 16) + (darkenedG << 8) + darkenedB).toString(16).slice(1)}`;
  }
}
