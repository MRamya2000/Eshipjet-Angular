import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ColumnConfigService } from '../services/column-config-service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { UserDataService } from '../services/user-data.service';
import { ERPSHIPService } from '../erpship.service';
import { masterList, moduleList } from './masterList';
interface ModuleConfig {
  [key: string]: string[];
}

@Component({
  selector: 'app-user-roles',
  templateUrl: './user-roles.component.html',
  styleUrl: './user-roles.component.scss'
})
export class UserRolesComponent implements OnInit {
  roledata={
    "LocationId": "",
    "LocationName": "",
    "RoleName": "",
    "RoleDescription": "",
    "IsActive": "",
  }
  ConfigKey='roles'
  locationName: string = '';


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
  addRoleFlag:boolean=false;

  columns = [
    {
      header: 'Location Id',
      fieldName: 'LocationId',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Location Name',
      fieldName: 'LocationName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Role Code',
      fieldName: 'RoleName',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Role Description',
      fieldName: 'RoleDescription',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'IsActive',
      fieldType: 'inputSwitch',
      editable: false,
      visible: true,
      datatype: 'string',
    }
  ];
  
  postColumns: any[] = [];
  mandatoryColumns = [
    'Location Id',
    'Location Name',
    'Role Code',
    'Role Description',
    'Status'
  ];
  cancelProgress: any;
  shippedProgress: any;
  openProgress: any;
  showSidebarOverlay: boolean = false;
  displayedLocation: any;
  roleFormBtn:  any;
  filteredColumns: any;
  finalColumns: any;
  Original_LocationMasterData: any;
  locationMasterData: any;
  locations: any;

  constructor(private xfservice: ERPSHIPService) {}
  
  delete(role: any) {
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
  roleData: any;
  activeRecords = 0;
  cancelledRecordsCount
  inActiveRecords = 0;
  documentCountList :any;
  tabs: any;
  selectedMasters: any[];
  selecteModules: any[];
  masterList: any[];
  moduleList: any[];
  ngOnInit(): void {
    
    this.tabs = [
      { title: 'Masters', content: 'Tab 1 Content' },
      { title: 'Modules', content: 'Tab 2 Content' },
      { title: 'Functions', content: 'Tab 3 Content' }
    ];
    this.selectedMasters= [];
    this.selecteModules= [];

    this.masterList= masterList;
    this.moduleList= moduleList;

    this.xfservice.getLocationMasterData().subscribe((data) => {
      //var result = [];
      //result = data;
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      this.locationMasterData = data;
      this.locations = Object.assign(this.locationMasterData['location']);
    });
    // Call the service method to post the column conf
    this.xfservice.getRolesMasterDataByName('roles').subscribe((data) => {
      var roleData = data.map(item=> item.details)
      if(roleData != undefined)
        {
          this.totalRecords = roleData.length;

          roleData.forEach((item: any) => {
            item.buttonItem=this.generateItems(item)
            item.IsActive ? this.activeRecords++ : this.inActiveRecords++;
            this.isDataLoaded = true;
          });
          this.documentCountList = {
            'totalRecords': this.totalRecords || 0,
            'activeRecords' : this.activeRecords || 0,
            'inActiveRecords' : this.inActiveRecords || 0
          }
          this.roleData=roleData
        }
    });
  }

  isSelected(item: any): boolean {
    return this.selectedMasters.some(selected => selected.key === item.key);
  }

  isModuleSelected(item: any): boolean {
    return this.selectedMasters.some(selected => selected.key === item.key);
  }

  onMasterListChange(event: any, item: any): void {
    if (event.checked) {
      this.selectedMasters.push(item);
    } else {
      this.selectedMasters = this.selectedMasters.filter(selected => selected.key !== item.key);
    }
    console.log('Selected List:', this.selectedMasters);
  }

  onModuleListChange(event: any, item: any): void {
    if (event.checked) {
      this.selecteModules.push(item);
    } else {
      this.selecteModules = this.selecteModules.filter(selected => selected.key !== item.key);
    }
    console.log('Selected List:', this.selecteModules);
  }

  statusProgressBarClick(){}
  RoleSidebar(){
    this.addRoleFlag=true
    this.showSidebarOverlay = true;
    this.roleFormBtn="Save";
  }
  handleSidebarHide(){
    this.showSidebarOverlay = false;
    this.addRoleFlag = false;
  }
  editRole(role: any){
    console.log(role)
    this.RoleSidebar();
    this.roleFormBtn='Update';
    this.roledata=role
  }
  saveRole(){
    this.xfservice.postMasterData(this.roledata,'role').subscribe(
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
