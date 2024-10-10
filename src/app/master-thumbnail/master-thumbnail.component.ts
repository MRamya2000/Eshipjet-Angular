import { Component, Input, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-master-thumbnail',
  templateUrl: './master-thumbnail.component.html',
  styleUrl: './master-thumbnail.component.scss'
})
export class MasterThumbnailComponent {
  @Input() sharedViewFunction!: () => void;
  @Input() sharedThumbnailFunction!: (value) => void;

  @Input() parentResponse!: any;
  splitBtnOptions:any = [];
  selectedBar: any;

  ngOnInit(): void {
    console.log(this.parentResponse)
    let {splitBtnOptions = [],buttonName} = this.parentResponse;
    splitBtnOptions = !splitBtnOptions.length ? [{name:'import'+buttonName,label:'import '+buttonName}] : splitBtnOptions;
    this.splitBtnOptions = splitBtnOptions.map(rec=>{
      return  {
        label: rec.label,
        command: () => {
          this.splitBtnOptionClick(rec.name);
        }
      }
    });
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes['parentResponse'] && changes['parentResponse'].currentValue) {
    }
  }
  splitBtnOptionClick(clickedBtnName){
  console.log(clickedBtnName);
  }   

  callParentView(): void {
    if (this.sharedViewFunction) {
      this.sharedViewFunction(); 
    }
  }

  callParentThumbnail(value): void {
    this.selectedBar = value;
    if (this.sharedThumbnailFunction) {
      this.sharedThumbnailFunction(value); 
    }
  }

}
