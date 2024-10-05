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


  ngOnInit(): void {
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes['parentResponse'] && changes['parentResponse'].currentValue) {
     
    
    }
  }


  callParentView(): void {
    if (this.sharedViewFunction) {
      this.sharedViewFunction(); 
    }
  }

  callParentThumbnail(value): void {
    if (this.sharedThumbnailFunction) {
      this.sharedThumbnailFunction(value); 
    }
  }

}
