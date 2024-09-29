import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-eei',
  templateUrl: './add-eei.component.html',
  styleUrl: './add-eei.component.scss'
})
export class AddEeiComponent {

  constructor(private router:Router){
    
  }

  activeTabIndex = 0;
  scrollHeight ='180px';
  activeFormTabIndex = 0;  
  activeTab2Index = 0;
  allColumns = [
    {
      header:'F/D No'
    },
    {
      header:'SHEDULE B/H'
    },
    {
      header:'ECCN'
    },
    {
      header:'EXP COde'
    },
    {
      header:'LIC TYPE'
    },
    {
      header:'EXP LIC NO'
    },
    {
      header:'VALUE'
    },
    {
      header:'GROSS WEIGHT'
    },
    {
      header:'1ST UNITS'
    },
    {
      header:'SHEDULE B/W'
    }
  ]

  closePopup(): void {
    this.router.navigate(['/home/aesdirect'])
  }
}
