import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ERPSHIPService } from '../erpship.service';
import { ChangeDetectorRef } from '@angular/core';
import { ShipRequestToShipNowService } from '../services/ship-now/shiprequesttoshipnow.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ColumnConfigService } from '../services/column-config-service';
import { MessageService } from 'primeng/api';
import { StorageService } from '../services/storage.service';
import { UserDataService } from '../services/user-data.service';
import { CookieService } from 'ngx-cookie-service';
import { SharedService } from '../services/ship-now/shared.service';
import { ConfirmPopupComponent } from '../popup/confirm-popup/confirm-popup.component';

@Component({
  selector: 'app-routing-guide',
  templateUrl: './routing-guide.component.html',
  styleUrl: './routing-guide.component.scss'
})
export class RoutingGuideComponent {
  @ViewChild('ot') overlayPanel: OverlayPanel;
  @ViewChild(ConfirmPopupComponent) confirmPopup: ConfirmPopupComponent;
  first = 0;
  rows = 50;
  isDataLoaded: boolean = false;
  passingid: any = '';
  shipRequests: any[] = [];
  selectedShipRequest: any[] = [];
  items: any[] = [];
  totalRecords = 0;

  locationName: any;
  Carrier: any;
  shipFromDate: any;
  shipToDate: any;
  costCenter: any;
  user: any;
  Status: any;
  feederSystemOptions = [];
  displayedShipRequests: any[] = []; // Data to display in the table
  page: number = 0; // Current page index
  displayDialog: boolean = false;
  searchQuery: string = '';
  selectedColumns: any[] = [];
  scrollHeight = '400px';

  displayColumnPopup: boolean = false;

  columns = [
    {
      header: 'Applicable Days',
      fieldName: 'Header.applicableDays',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Priority',
      fieldName: 'Header.priority',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'date',
    },
    {
      header: 'Active From Date',
      fieldName: 'Header.activeFrom',
      fieldType: 'Date',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'Active To Date',
      fieldName: 'Header.activeTo',
      fieldType: 'Date',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'From City',
      fieldName: 'ShipFrom.fromCity',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'From Region',
      fieldName: 'ShipFrom.fromRegion',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'From State',
      fieldName: 'ShipFrom.fromState',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'From Min Zip',
      fieldName: 'ShipFrom.fromMinZip',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'string',
    },
    {
      header: 'From Max Zip',
      fieldName: 'ShipFrom.fromMaxZip',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'From Country',
      fieldName: 'ShipFrom.fromCountry',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },


    {
      header: 'To City',
      fieldName: 'ShipTo.toCity',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'To Region',
      fieldName: 'ShipTo.toRegion',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'To State',
      fieldName: 'ShipTo.toState',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Min Zip',
      fieldName: 'ShipTo.toMinZip',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Max Zip',
      fieldName: 'ShipTo.toMaxZip',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Ship To Country',
      fieldName: 'ShipTo.toCountry',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Shipping Point',
      fieldName: 'ShipmentCritieria.shippingPoint',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'vendor Id',
      fieldName: 'ShipmentCritieria.vendorId',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'ship To Plant Id',
      fieldName: 'ShipmentCritieria.shipToPlantId',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Customer Id',
      fieldName: 'ShipmentCritieria.customerId',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Service Level',
      fieldName: 'ShipmentCritieria.serviceLevel',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To Contact',
      fieldName: 'BillingDetails.billToContact',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To Address1',
      fieldName: 'BillingDetails.billToAddress1',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To City',
      fieldName: 'BillingDetails.billToCity',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To State',
      fieldName: 'BillingDetails.billToState',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To Country',
      fieldName: 'BillingDetails.billToCountry',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To Zip',
      fieldName: 'BillingDetails.billToZip',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To Phone',
      fieldName: 'BillingDetails.billToPhone',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    }, {
      header: 'Bill To Company',
      fieldName: 'BillingDetails.billToCompany',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Created By',
      fieldName: 'CreatedUser',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Updated By',
      fieldName: 'UpdatedUser',
      fieldType: 'Textbox',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Created Date',
      fieldName: 'CreatedDate',
      fieldType: 'Date',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Updated Date',
      fieldName: 'UpdatedDate',
      fieldType: 'Date',
      editable: false,
      visible: false,
      datatype: 'string',
    },
    {
      header: 'Status',
      fieldName: 'Header.statusRuleType',
      fieldType: 'Textbox',
      editable: false,
      visible: true,
      datatype: 'date',
    },
  ];
  progressDetails: any = {
    pageTitle: 'Routing Guide',
    buttonTitle: 'Create Routing Guide',
    isButtonAvl: true,
  };
  isProgressDataAvl: boolean = false;

  postColumns: any[] = [];
  mandatoryColumns = [
    'Routing Rule Name',
    'Created Date',
    'Applicable Days',
    'Active From Date',
    'Active To Date',
    'Priority',
    'Status'
  ];
  finalColumns: any;
  ConfigKey = 'routingguide';
  requiredRoutingDataBackup: any;
  thumbnailStatusOptions: any;
  locationMasterData: any;
  requiredRoutingData: any;


  constructor(
    private router: Router,
    private xfservice: ERPSHIPService,
    private cdr: ChangeDetectorRef,
    private rowDataService: ShipRequestToShipNowService,
    private userContext: UserDataService,
    private cookieService: CookieService,
    private sharedService: SharedService
  ) {
    let data = this.userContext.getDecryptedCookie('usercontext');
    this.userId = data.body.user_id;
    this.xfservice.processAuth().subscribe(
      (data) => { },
      (error) => {
        console.log('No token found');
        this.router.navigate(['']);
      }
    );
  }


  generateItems = (record) => {
    // this.cdr.detectChanges();
    return [
      {
        label: 'Delete',
        command: () => {
          this.ConfirmPopup(record);
        },
      }
    ];
  };
  columnConfig: any;
  userId: string;
  countVisibleTrue: number = 0;
  locationData: any;
  openRecordsCount
  cancelledRecordsCount
  shippedRecordsCount
  documentCountList: any;
  thumbnailDetails: any;
  RoutingRules: any;
  arrayData: any;
  ngOnInit(): void {
    console.log(this.userId);
    // const payload = {
    //   filters: {
    //     "locationid": JSON.parse(this.cookieService.get('role'))?.LocationId,
    //     "rowstart": 0,
    //     "rowend": 50,
    //   },
    // };

    this.loadDefaultMasterData();
    this.getMasterAPIService('');
  }

  filterByThumbnail(value) {
    if (value == 'totalRecords') {
      this.arrayData = this.RoutingRules;

    } else if (value == "totalActive") {
      this.arrayData = this.RoutingRules.filter(item => item.IsActive);

    } else if (value == "totalInactive") {
      this.arrayData = this.RoutingRules.filter(item => !item.IsActive);
    }
  }
  showSelectedRecords(): void {
    alert(this.selectedShipRequest.length);
  }


  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }

  //DOWNLOAD NESTED OBJECT S

  pivot(arr: any) {
    var mp = new Map();

    function setValue(a: any, path: any, val: any) {
      if (Object(val) !== val) {
        // primitive value
        var pathStr = path.join('.');
        var i = (mp.has(pathStr) ? mp : mp.set(pathStr, mp.size)).get(pathStr);
        a[i] = val;
      } else {
        for (var key in val) {
          setValue(a, key == '0' ? path : path.concat(key), val[key]);
        }
      }

      return a;
    }

    var result = arr.map((obj: any) => setValue([], [], obj));
    return [[...mp.keys()], ...result];
  }

  toCsv(arr: any) {
    return arr
      .map((row: any) =>
        row
          .map((val: any) => (isNaN(val) ? JSON.stringify(val) : +val))
          .join(',')
      )
      .join('\n');
  }

  iconClick(event) {
    let d = document.getElementById("columnConfig");
    d.style.display = 'block';

  }

  receiveData(data: any) {
    this.finalColumns = structuredClone(data);
  }

  modalOpenClick() {
    this.router.navigate(['/home/routingguidemodal']);
  }
  RoutingGuideSidebar(data) {
    console.log(data);
    if (data === "Import") {
    }
    else {
      this.router.navigate(['/home/routingguidemodal']);
    }

  }

  RoutingGuideModelDialog(): void {
    this.router.navigate(['/home/routingguidemodal']);
  }

  loadDefaultMasterData() {
    const payload = {
      "locationid": JSON.parse(this.cookieService.get('role'))?.LocationId,
      "formname": "shiprequest",
      "type": "modules",
      "defaultmodules": [
        "location",
        "erp",
        "countrylist",
        "shipmentstatuses",
        "carrierconfiguration"
      ]
    }
    const requiredStatuses = [
      "Shipped",
      "Open",
      "Cancelled",
    ];
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
      this.locationMasterData = structuredClone(data);
      this.thumbnailStatusOptions = data.shipmentstatuses.sort((a, b) => a.id - b.id);
      this.thumbnailStatusOptions = [{ id: null, description: 'Select' }, ...this.thumbnailStatusOptions.filter(status =>
        requiredStatuses.includes(status.description)
      )];
    });

  }


  getMasterAPIService(payload) {
    this.xfservice.getMasters('routingguide', payload).subscribe((responseData) => {
      let requiredRoutingData = responseData.data.map(item => item.details);
      this.requiredRoutingDataBackup = requiredRoutingData;
      if (this.requiredRoutingDataBackup != undefined) {
        this.requiredRoutingDataBackup.forEach((item: any) => {
          item.buttonItem = this.generateItems(item);
          const locationDetails = this.locationMasterData?.location?.find(location => location?.LocationId === item?.LocationId);
          item.LocationName = locationDetails?.LocationName || null;
        });
        const totalCount = this.requiredRoutingDataBackup.length;
        const activeCount = this.requiredRoutingDataBackup.filter(item => item.Header.statusRuleType == 'Active').length;
        const inactiveCount = this.requiredRoutingDataBackup.filter(item => item.Header.statusRuleType != 'Active').length;

        const documentCountList = {
          'totalRecords': totalCount || 0,
          'totalActive': activeCount || 0,
          'totalInactive': inactiveCount || 0,
        }
        this.thumbnailDetails = {
          Title: 'Routing Guide',
          buttonName: 'Create Routing Guide',
          splitbuttonName: "Routing Guide",
          documentCountList: documentCountList,
          totalCountLabel: 'Total Routing Rules'
        }
        this.isDataLoaded = true;
        this.requiredRoutingData = this.requiredRoutingDataBackup
      }
      this.cdr.detectChanges();
    });
  }

  ConfirmPopup = (data) => {
    this.confirmPopup.showConfirm(
      'Are you sure you want to delete this record?',
      () => {
        this.deleteRoutingGuide(data);
      },
      () => {

      }
    )
  }
  deleteRoutingGuide(data) {
    this.xfservice.deleteMasters(this.ConfigKey, data.id).subscribe((data) => {
      this.ngOnInit()
    });
  }

  editRoutingGuide(rowData) {
    this.sharedService.setRoutingGuideData(rowData.id)
    this.router.navigate(['home/routingguidemodal']);
  }

}
