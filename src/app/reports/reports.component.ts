import {
  Component,
  OnInit,
  HostListener,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
} from '@angular/core';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
// import { EditDashboardComponent } from './edit-dashboard/edit-dashboard.component';
import { ChartType } from 'angular-google-charts';
import { MatTableDataSource } from '@angular/material/table';
import { ERPSHIPService } from '../erpship.service';
import { LayoutService } from '../services/layout.service';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { SidenavService } from '../services/sidenav.service';
import { Subscription } from 'rxjs';
import { DefaultLocationService } from '../services/defaultLocation.service';
import { CookieService } from 'ngx-cookie-service';

declare var $: any;
@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  providers: [DialogService],
})
export class ReportsComponent implements AfterViewInit {
  viewSize: [number, number];
  viewSizeBar: [number, number];
  @ViewChild('filterRef') filterRef!: ElementRef;
  @ViewChild('chartRef') chartRef!: ElementRef;
  @ViewChild('tableRef', { static: false }) tableRef;
  isOpen: boolean = true;
  showButton: boolean = true;
  showButton1: boolean = true;
  showButton2: boolean = true;
  dashboardList: any[] = [];
  tableInfo: any[] = [];
  headerHeight: number = 0;
  footerHeight: number = 0;
  todate: Date = new Date();
  fromdate: Date = new Date();
  locationOptions: any[] = [];
  selectedLocation: any | null = null;
  onloadlocationId: string = '';
  barPadding = 40;

  chart = {
    type: ChartType.LineChart,
    data: [
      ['Jan', 7.0, -0.2, -0.9, 3.9],
      ['Feb', 6.9, 0.8, 0.6, 4.2],
      ['Mar', 9.5, 5.7, 3.5, 5.7],
      ['Apr', 14.5, 11.3, 8.4, 8.5],
      ['May', 18.2, 17.0, 13.5, 11.9],
      ['Jun', 21.5, 22.0, 17.0, 15.2],
      ['Jul', 25.2, 24.8, 18.6, 17.0],
      ['Aug', 26.5, 24.1, 17.9, 16.6],
      ['Sep', 23.3, 20.1, 14.3, 14.2],
      ['Oct', 18.3, 14.1, 9.0, 10.3],
      ['Nov', 13.9, 8.6, 3.9, 6.6],
      ['Dec', 9.6, 2.5, 1.0, 4.8],
    ],
    options: {
      hAxis: {
        title: 'Month',
      },
      vAxis: {
        title: 'Temperature',
      },
      pointSize: 5,
    },
    columnNames: ['Month', 'Tokyo', 'New York', 'Berlin', 'Paris'],
    height: 400,
    width: 500,
  };
  private sidenavSubscription!: Subscription;
  label: string;

  constructor(
    private xfservice: ERPSHIPService,
    private dialogService: DialogService,
    private layoutService: LayoutService,
    private sidenavService: SidenavService,
    private cdr: ChangeDetectorRef,
    
    private defaultLocationService: DefaultLocationService,
    private cookieService : CookieService
    
  ) {
    this.setViewSize();
  }
  defaultLocationId : string = '';

  ngOnInit() {
    this.defaultLocationId = JSON.parse(this.cookieService.get('role'))?.LocationId;
    const payload = {
      "locationid": this.defaultLocationId,
      "formname": "profile",
      "type":"modules",
      "defaultmodules": [
        "location",
        "ordertypes",
        "erp",
        "countrylist",
        "shipmentstatuses",
        "carrierconfiguration",
      ]
    }
    this.xfservice.getLocationMasterDefaultData(payload).subscribe((data) => {
        
      if (data.xLocationId) {
        this.onloadlocationId = data?.xLocationId;
        this.selectedLocation = this.onloadlocationId;
        this.locationOptions = data?.location || []; // Ensure it's an array, even if data.location is undefined or null
        // if (this.locationOptions.length > 0) {
        //   this.selectedLocation = this.locationOptions[0]; // Assign the first location as the selected one
        // }        
        this.processDashBoardrequest();
      }
  });

    this.dashboardList = [
      {
        icon: '/assets/images/quotenow.png',
        label: 'Quote Now',
        routePath: '/home/quotenow',
        active: false,
      },
      {
        icon: '/assets/images/ship.png',
        label: 'Ship Now',
        routePath: '/home/shipnow',
        active: true,
      },
      {
        icon: '/assets/images/track.png',
        label: 'Track Now',
        routePath: '/home/TrackShipment',
        active: false,
      },
    ];

    this.label = "Apply";

    this.sidenavSubscription = this.sidenavService.sidenavState$.subscribe(
      (isOpen) => {
        this.isOpen = isOpen;
        this.setViewSize(); // Adjust the view size when sidenav is toggled
      }
    );
    $('#example').DataTable();

    this.setViewSize();
    this.layoutService.headerHeight$.subscribe((height) => {
      this.headerHeight = height;
      // this.setTableHeight();
    });
    this.layoutService.footerHeight$.subscribe((height) => {
      this.footerHeight = height;
      this.setTableHeight();
    });
  }
  requestDateRange = {
    fromdate: new Date(new Date().setDate(new Date().getDate() - 7)), // 7 days before today
    todate: new Date(), // Today    
    locationid: this.selectedLocation,
  };
  processDashBoardrequest() {
    console.log('Request_Date: ' + this.requestDateRange);
    this.requestDateRange = {
      //fromdate: new Date(new Date().setMonth(new Date().getMonth() - 3)),
      fromdate: this.requestDateRange.fromdate,
      todate: new Date(),
      locationid: this.selectedLocation,
    };
    this.xfservice
      .getDashBoardData(this.requestDateRange)
      .subscribe((responsedata) => {
        console.log('Dashboard Response: ' + JSON.stringify(responsedata));
        this.appendshipmentsbyvolume(responsedata);
        this.appendshipmentsbyweight(responsedata);
        this.appendshipmentsbyfreight(responsedata);
        this.appendshipmentbycountry(responsedata)
        this.transformResponse(responsedata.getShipmentsMatrix);
      });
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.setViewSize();
  }

  setViewSize(): void {
    if (this.chartRef) {
      const parentWidth = this.chartRef.nativeElement.clientWidth;
      const width = (31.25 / 100) * parentWidth;
      this.viewSize = [width, 300];
      this.viewSizeBar = [width, 310];
    }
    // setTimeout(() => {
    //   this.setTableHeight();
    // }, 0);
    // Set width as 31.25vw (equivalent to 600px for a 1920px viewport width)
  }

  pieChartData1 = [];
  appendshipmentsbyvolume(responsedata: any) {
    const carriers = responsedata.getCarrierWiseCountByDate.carriers;
    const datasets = responsedata.getCarrierWiseCountByDate.datasets;
    console.log('Carriers: ' + JSON.stringify(carriers));
    // Iterate over carriers
    this.pieChartData1 = carriers.map((carrier) => {
      // Sum the dataset for the current carrier
      const totalValue = datasets[carrier].reduce(
        (acc, value) => acc + value,
        0
      );
      return { name: carrier, value: totalValue };
    });
  }

  pieChartData2 = [];
  appendshipmentsbyweight(responsedata: any) {
    const carriers = responsedata.getCountByShipmentbyWeight.carriers;
    const datasets = responsedata.getCountByShipmentbyWeight.datasets;

    // Iterate over carriers
    this.pieChartData2 = carriers.map((carrier) => {
      // Sum the dataset for the current carrier
      const totalValue = datasets[carrier].reduce(
        (acc, value) => acc + value,
        0
      );
      return { name: carrier, value: totalValue };
    });
  }

  barChartData = [];
  appendshipmentsbyfreight(responsedata: any) {
    const carriers = responsedata.getCountByShipmentbyFreight.carriers;
    const datasets = responsedata.getCountByShipmentbyFreight.datasets;

    // Iterate over carriers
    this.barChartData = carriers.map((carrier) => {
      // Sum the dataset for the current carrier
      const totalValue = datasets[carrier].reduce(
        (acc, value) => acc + value,
        0
      );
      return { name: carrier, value: totalValue };
    });
  }

  pieChartData3 = [];
  appendshipmentbycountry(responsedata: any) {
    const labels = responsedata.getCountByCountry.labels; 
    const data = responsedata.getCountByCountry.data[0]; 
    this.pieChartData3 = labels.map(label => {
      return { name: label, value: parseInt(data[label], 10) };
    });
    console.log('Pie Chart Data:', this.pieChartData3);
  }
  

  // pieChartData1 = [
  //   { name: 'Warehouse', value: 14 },
  //   { name: 'Air Freight', value: 9 },
  //   { name: 'LTL', value: 9 },
  //   { name: 'TL', value: 71 },
  // ];

  // pieChartData2 = [
  //   { name: 'Warehouse', value: 21 },
  //   { name: 'Air Freight', value: 36 },
  //   { name: 'LTL', value: 9 },
  //   { name: 'TL', value: 9 },
  //   { name: 'Parcel', value: 21 },
  // ];

  // barChartData = [
  //   { name: 'Plant A', value: 120000 },
  //   { name: 'Plant B', value: 650000 },
  //   { name: 'Plant C', value: 300000 },
  //   { name: 'Plant D', value: 950000 },
  // ];
  yAxisTickFormatting = (value: number): string => {
    return value >= 1000 ? `${value / 1000}k` : `${value}`;
  };
  customColorScheme: Color = {
    name: 'customScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#0045a5', '#0069c0', '#008ac5', '#00a9b5', '#00c698'],
  };

  displayedColumns: string[] = [
    'locationname',
    'carrier',
    'totalweight',
    'totalpackages',
    'totalfreight',
    'totaldiscountfreight',
    'averagefreight',
  ];
  dataSource = new MatTableDataSource<any>();
  transformResponse(response: any) {
    console.log(response);
    const transformedData = [];
  
    // Iterate through each carrier in the response and create table rows
    response.carriers.forEach((carrier: string) => {
      const dataset = response.datasets[carrier];
  
      // Map locationname using locationOptions
      const locationOption = this.locationOptions.find(
        (option: any) => option.LocationId === dataset[1]
      );
  
      const row = {
        location: dataset[0],
        locationname: locationOption ? locationOption.LocationName : 'Unknown Location', // Default if not found
        carrier: dataset[2],
        totalweight: dataset[3],
        totalpackages: dataset[4],
        totalfreight: '$' + dataset[5],
        totaldiscountfreight: '$' + dataset[6],
        averagefreight: '$' + dataset[7],
      };
      transformedData.push(row);
    });
  
    this.dataSource = new MatTableDataSource(transformedData);
    // return transformedData;
  }
  

  // ELEMENT_DATA = [
  //   {
  //     vendor: '1001',
  //     plantname: 'Plant A',
  //     totalShipments: 414,
  //     totalOrderqty: 100,
  //     totalweight: 500,
  //     totalFreight: 1020,
  //   },
  //   {
  //     vendor: '1002',
  //     plantname: 'Plant B',
  //     totalShipments: 104,
  //     totalOrderqty: 120,
  //     totalweight: 180,
  //     totalFreight: 1500,
  //   },
  //   {
  //     vendor: '1003',
  //     plantname: 'Plant C',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1004',
  //     plantname: 'Plant D',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1005',
  //     plantname: 'Plant E',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1006',
  //     plantname: 'Plant F',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1007',
  //     plantname: 'Plant G',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1008',
  //     plantname: 'Plant G',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1009',
  //     plantname: 'Plant G',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1010',
  //     plantname: 'Plant G',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '1011',
  //     plantname: 'Plant G',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   {
  //     vendor: '10',
  //     plantname: 'Plant G',
  //     totalShipments: 78,
  //     totalOrderqty: 55,
  //     totalweight: 350,
  //     totalFreight: 1365,
  //   },
  //   // Add more rows as needed
  // ];
  // dataSource = new MatTableDataSource(this.ELEMENT_DATA);

  toggle() {
    this.isOpen = !this.isOpen;
    this.setViewSize();
  }

  // editDashboard() {
  //   const ref = this.dialogService.open(EditDashboardComponent, {
  //     data: this.dashboardList,
  //     header: 'Customise your shortcuts',
  //     width: '400px',
  //     height: '500px',
  //     baseZIndex: 999,
  //     closeOnEscape: false,
  //     contentStyle: { height: 'calc(100% - 83px)' },
  //   });
  //   ref.onClose.subscribe((data) => {
  //     if (data) {
  //     }
  //   });
  // }

  

  ngAfterViewInit() {
    this.cdr.detectChanges();
    setTimeout(() => {
      this.setViewSize();
    }, 0);
    setTimeout(() => {
      this.setTableHeight();
    }, 0);
    this.ngOnInit();
  }
  @HostListener('window:resize', ['$event'])
  onResizeTable(event: Event) {
    this.setTableHeight(); // Recalculate height on window resize
  }

  setTableHeight(): void {
    const filterHeight = this.filterRef.nativeElement.clientHeight;
    const chartHeight = this.chartRef.nativeElement.clientHeight;
    const totalHeight = window.innerHeight;
    const adjustedValue = 0.2 * window.innerHeight;
    const tableHeight =
      totalHeight -
      this.headerHeight -
      filterHeight -
      chartHeight -
      this.footerHeight -
      adjustedValue; // Adjust 20px for padding/margin
    const tableSection = document.getElementsByClassName(
      'table-container'
    )[0] as HTMLElement;
    if (tableSection) {
      tableSection.style.height = `${tableHeight}px`;
      tableSection.style.overflow = 'auto';
    }
  }
}