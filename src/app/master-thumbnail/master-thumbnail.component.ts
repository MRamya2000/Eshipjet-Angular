import { Component, ElementRef, Input, SimpleChanges, ViewChild } from '@angular/core';

@Component({
  selector: 'app-master-thumbnail',
  templateUrl: './master-thumbnail.component.html',
  styleUrl: './master-thumbnail.component.scss'
})
export class MasterThumbnailComponent {
  @Input() sharedViewFunction!: (data,clickedBtn) => void;
  @Input() sharedThumbnailFunction!: (value) => void;

  @Input() parentResponse!: any;
  @Input() addButtonVisible!: any;

  splitBtnOptions:any = [];
  selectedBar: any;

  @ViewChild('totalRecords') ele1: ElementRef;
  @ViewChild('totalActive') ele2: ElementRef;
  @ViewChild('totalInactive') ele3: ElementRef;

  ngOnInit(): void {
    console.log(this.parentResponse)
    let {splitBtnOptions = [],splitbuttonName} = this.parentResponse;
    console.log(splitBtnOptions);
    splitBtnOptions = !splitBtnOptions.length 
    ? [{ name: 'Import' + splitbuttonName.replace('Add ', ''), label: 'Import ' + splitbuttonName.replace('Add ', '') }] 
    : splitBtnOptions;
      this.splitBtnOptions = splitBtnOptions.map(rec=>{
      return  {
        label: rec.label,
        command: () => {
          this.splitBtnOptionClick(rec);
        }
      }
    });
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes['parentResponse'] && changes['parentResponse'].currentValue) {
    }
  }
  splitBtnOptionClick(clickedBtn){
    if (this.sharedViewFunction) {
      this.sharedViewFunction('Import',clickedBtn); 
    }
  }   

  callParentView(): void {
    if (this.sharedViewFunction) {
      this.sharedViewFunction('Add',{}); 
    }
  }

  callParentThumbnail(value): void {
    this.ele1.nativeElement.classList.remove('active')
    this.ele2.nativeElement.classList.remove('active')
    this.ele3.nativeElement.classList.remove('active')

    if(value ==='totalRecords'){
      this.ele1.nativeElement.classList.add('active')
    }
    else if(value ==='totalActive'){
      this.ele2.nativeElement.classList.add('active')
    }
    else if(value ==='totalInactive'){
      this.ele3.nativeElement.classList.add('active')
    }
    if (this.sharedThumbnailFunction) {
      this.sharedThumbnailFunction(value); 
    }
  }

}
