import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ColumnConfigService } from '../services/column-config-service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { UserDataService } from '../services/user-data.service';
import { ERPSHIPService } from '../erpship.service';
interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-costcenter',
  templateUrl: './costcenter.component.html',
  styleUrl: './costcenter.component.scss'
})
export class CostCenterComponent {
  costCenterFormData={
    "description": "",
    "managername": "",
    "code": "",
    "manageremail": "",
    "status": false,
    
}
  ConfigKey='costCenter'
  costCenterCode: string = '';
  
  routingGuide: boolean = false;
  addressValidation: boolean = false;

  states = [{ label: 'CA', value: 'CA' }, { label: 'NY', value: 'NY' }];
  countries = [{ label: 'USA', value: 'USA' }, { label: 'Canada', value: 'Canada' }];
  weightUnits = [{ label: 'KGS', value: 'KGS' }, { label: 'LBS', value: 'LBS' }];
  currencies = [{ label: 'USD', value: 'USD' }, { label: 'EUR', value: 'EUR' }];
  dimensionUnits = [{ label: 'CM', value: 'CM' }, { label: 'IN', value: 'IN' }];

 @ViewChild('ot') overlayPanel: OverlayPanel;
  first = 0;
  rows = 50;
  isDataLoaded: boolean = false;
  passingid: any = '';
  items: any[] = [];
  totalRecords = 0;
  shipToDate: any;
  shipFromDate:any;

  Carrier: any;
  costCenter: any;
  user: any;
  Status: any;
  feederSystemOptions = [];
  page: number = 0; // Current page index
  displayDialog: boolean = false;
  searchQuery: string = '';
  selectedColumns: any[] = [];
  scrollHeight = '400px';

  displayColumnPopup: boolean = false;
  addCostCenterFlag:boolean=false;

  columns = [
    {
      header: 'Cost Center Code',
      fieldName: 'code',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Description',
      fieldName: 'description',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Manager Name',
      fieldName: 'managername',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Manager Email',
      fieldName: 'manageremail',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'status',
      fieldType: 'inputSwitch',
      editable: false,
      visible: false,
      datatype: 'string',
    }
  ];
  
  postColumns: any[] = [];
  mandatoryColumns = [
    'Cost Center Code',
    'Cost Center Description',
    'Manager Name',
    'Manager Email',
    'Status'
  ];
  cancelProgress: any;
  shippedProgress: any;
  openProgress: any;
  showSidebarOverlay: boolean = false;
  displayedLocation: any;
  costCenterFormBtn:  any;
  filteredColumns: any;
  finalColumns: any;


  constructor(
    private xfservice: ERPSHIPService,
    private columnConfigService: ColumnConfigService,

  ) {
  }
  
  
  delete(shipRequest) {
    console.log('delete functionality ');
  }
  

  generateItems = (record) => {
    // this.cdr.detectChanges();
    return [
      {
        label: 'Delete',
        command: () => {
          this.delete(record);
        },
      }
    ];
  };

 
  countVisibleTrue: number = 0;
  costCenterData : any;
  openRecordsCount
  cancelledRecordsCount
  shippedRecordsCount
  documentCountList :any;
  ngOnInit(): void {
   // this.costCenterData = this.storageService.getItem('data');

    // Call the service method to post the column conf
    this.xfservice.getxFormRecordsByFromName('costcenter').subscribe((data) => {
      var costCenterData = data.map(item=> item.details)
      if(costCenterData != undefined)
        {
          
            // Initialize counters
            let openCount = 0;
            let shippedCount = 0;
            let cancelledCount = 0;
      
            costCenterData.forEach((item: any) => {
              item.buttonItem=this.generateItems(item)
      
            
            this.documentCountList = {
              'totalRecords': this.totalRecords || 0,
              'openRecords' : this.openRecordsCount|| 0,
              'shippedRecords' : this.shippedRecordsCount|| 0,
              'cancelledRecords': this.cancelledRecordsCount || 0
            }
            this.isDataLoaded = true;
          });
          this.costCenterData=costCenterData
        }
    });
  }


  statusProgressBarClick(){}
  costCenterSidebar(){
    this.addCostCenterFlag=true
    this.showSidebarOverlay = true;
    this.costCenterFormBtn="Save";


  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.addCostCenterFlag = false;
  }
  editCostCenter(shipRequest){
    console.log(shipRequest)
    this.costCenterSidebar()
    this.costCenterFormBtn='Update';
    this.costCenterFormData=shipRequest
  }
  saveCostCenter(){
    this.xfservice.postMasterData(this.costCenterFormData,'costcenter').subscribe(
      (response) => {
        
        this.ngOnInit()
        this. handleSidebarHide()
      },
      (error) => {

      }
    );
  }
  cancelSidebar(){
    this. handleSidebarHide()

  }

 
  
receiveData(data:any) {
  this.finalColumns = data;
}

  
}
