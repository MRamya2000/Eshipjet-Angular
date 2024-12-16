// import { Component } from '@angular/core';

// @Component({
//   selector: 'app-healthcheck',
//   templateUrl: './healthcheck.component.html',
//   styleUrl: './healthcheck.component.scss'
// })
// export class HealthcheckComponent {

// }
import { animate, style, transition, trigger } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { ShipNowService } from 'src/app/services/ship-now/ship-now.service';
import * as pdfMake from 'pdfmake/build/pdfmake';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';  // Import the AutoTable plugin
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

declare module 'jspdf' {
    interface jsPDF {
        autoTable: (options: any) => jsPDF;
        lastAutoTable: {
            finalY: number;
        };
    }
  }
@Component({
  selector: 'app-healthcheck',
  templateUrl: './healthcheck.component.html',
  styleUrl: './healthcheck.component.scss',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class HealthcheckComponent implements OnInit {
    totalSuccess : any = 0;
    constructor(private shipNowService: ShipNowService,private datePipe: DatePipe,private http: HttpClient,private sanitizer:DomSanitizer){}
   initialData : any;
  ngOnInit(): void {
    this.initialData = this.carriers;
    this.reset();
// Assume 'carrierHealthCheckResponses' is stored in localStorage
this.loadCarriers();

  }
  environments = [{ label: 'Dev', value: 'dev' }, { label: 'Demo', value: 'demo' }];
  selectedEnvironment = 'dev';

  statusOptions = [{ label: 'All', value: null }, { label: 'Success', value: 'Success' }, { label: 'Warning', value: 'Warning' }, { label: 'Error', value: 'Error' }];
  selectedStatus: string | null = null;

  // carriers = [
  //   {
  //     id: 1,
  //     name: 'Carrier A',
  //     logo: 'assets/logo-a.png',
  //     status: 'Success',
  //     lastChecked: '2024-12-12',
  //     expanded: false,
  //     services: [
  //       { name: 'Service A1', status: 'Success', lastChecked: '2024-12-12' },
  //       { name: 'Service A2', status: 'Warning', lastChecked: '2024-12-11' },
  //       { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
  //       { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' },
  //       { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
  //       { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' },
  //       { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
  //       { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' }
  //     ]
  //   },
  //   {
  //     id: 2,
  //     name: 'Carrier B',
  //     logo: 'assets/logo-b.png',
  //     status: 'Warning',
  //     lastChecked: '2024-12-10',
  //     expanded: false,
  //     services: [
  //       { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
  //       { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' }
  //     ]
  //   }
  // ];
  carriers:any = [
    {
        "LocationId": "1001",
        "CostCenterName": "",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "ABF",
        "logo" : '../../../assets/logo/abf.png' ,
        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "CarrierType": "LTL",
        "Account": "",
        "UserId": "ABFESHIPJET",
        "Password": "Legacy!@3",
        "AccessKey": "JVG9SX85",
        "MeterId": "",
        "HubId": "",
        "FuelCharges": "",
        "LabelType": "",
        "ConnectionType": "API",
        "carrierServices": [
            {
                "ServiceName": "Time Critical by 5pm",
                "ServiceCode": "GTD_PM",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "ERPServiceID": "ABFTC5",
                "CarrierName": "ABF",

            },
            {
                "ServiceName": "Time Critical by noon",
                "ServiceCode": "GTD_NOON",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "ERPServiceID": "ABFTCN",
                "CarrierName": "ABF",

            },
            {
                "ServiceName": "Standard",
                "ServiceCode": "STND",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "ERPServiceID": "ABFSTD",
                "CarrierName": "ABF",

            }
        ],
        "IsActive": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-12-13T07:18:01.620Z",
        "UpdatedDate": "2024-12-13T07:18:01.620Z",
        "RateShop": true,
        "EDOC": false,
        "ManualRates": false,
        "ERPCarrierID": "ABF",
        "id": 32,
    },
    {
        "LocationId": "1001",
        "CostCenterName": "",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "DHL",
        "logo" : '../../../assets/logo/dhl.png' ,
        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "CarrierType": "Parcel",
        "carrierServices": [
            {
                "ServiceName": "Express World Wide - WPX",
                "ServiceCode": "P",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "965278629",
                "UserId": "apT2vB7mV1qR1b",
                "Password": "U#3mO^1vY!5mT@0j",
                "ERPServiceID": "DHLWWW",
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Domestic Express - DOM",
                "ServiceCode": "N",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Password": "U#3mO^1vY!5mT@0j",
                "UserId": "apT2vB7mV1qR1b",
                "Account": "965278629",
                "ERPServiceID": "DHLDOM",
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express World Wide - DOX",
                "ServiceCode": "D",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express World Wide - ECX",
                "ServiceCode": "U",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express Envelope - XPD",
                "ServiceCode": "X",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 09:00 - TDK",
                "ServiceCode": "K",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 09:00- TDE",
                "ServiceCode": "E",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 09:00 - DOK",
                "ServiceCode": "I",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 10:30 - TDL",
                "ServiceCode": "L",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 10:30 - TDM",
                "ServiceCode": "M",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 12:00 - TDT",
                "ServiceCode": "T",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 12:00 - TDY",
                "ServiceCode": "Y",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Express 12:00 - DOT",
                "ServiceCode": "1",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Economy Select - ESU",
                "ServiceCode": "W",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Economy Select - ESI",
                "ServiceCode": "H",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Medical Express - WMX",
                "ServiceCode": "Q",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            },
            {
                "ServiceName": "Medical Express - CMX",
                "ServiceCode": "C",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DHL",

            }
        ],
        "IsActive": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-10-23T09:04:49.907Z",
        "UpdatedDate": "2024-11-15T14:39:21.621Z",
        "id": 9,
        "LocationName": "Eshipjet Software Inc.",
        "ERPCarrierID": "DHL",
        "RateShop": true,
        "Account": "965278629",
        "ConnectionType": "API",
        "UserId": "apT2vB7mV1qR1b",
        "Password": "U#3mO^1vY!5mT@0j"
    },
    {
        "LocationId": "1001",
        "CostCenterName": "",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "DTDC",
        "logo" : '../../../assets/logo/dtdc.png' ,

        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "CarrierType": "Generic",
        "Account": "",
        "UserId": "",
        "Password": "",
        "AccessKey": "",
        "MeterId": "",
        "HubId": "",
        "FuelCharges": "",
        "LabelType": "",
        "ConnectionType": "API",
        "carrierServices": [
            {
                "ServiceName": "Standard",
                "ServiceCode": "Standard",
                "ServiceCoverage": "Both",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "DTDC",
            }
        ],
        "IsActive": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-12-10T12:11:32.070Z",
        "UpdatedDate": "2024-12-10T12:11:32.070Z",
        "RateShop": false,
        "EDOC": false,
        "ManualRates": false,
        "ERPCarrierID": "",
        "id": 27
    },
    {
        "LocationId": "1001",
        "CostCenterName": "Cost Center 2",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "FedEx",
        "logo" : '../../../assets/logo/fedex.png' ,

        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "carrierServices": [
            {
                "ServiceName": "FedEx 2Day",
                "ServiceCode": "FEDEX_2_DAY",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FDX104",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx 2Day AM",
                "ServiceCode": "FEDEX_2_DAY_AM",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FDX204",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx First Overnight",
                "ServiceCode": "FIRST_OVERNIGHT",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FDX100",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx Freight Economy",
                "ServiceCode": "FEDEX_FREIGHT_ECONOMY",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FDXFCO",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx Freight Priority",
                "ServiceCode": "FEDEX_FREIGHT_PRIORITY",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FDXFP1",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx Ground",
                "ServiceCode": "FEDEX_GROUND",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FDX201",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx International Economy",
                "ServiceCode": "INTERNATIONAL_ECONOMY",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FEXIEC",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx International First",
                "ServiceCode": "INTERNATIONAL_FIRST",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FEXIF1",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx International Priority",
                "ServiceCode": "FEDEX_INTERNATIONAL_PRIORITY",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "740561073",
                "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
                "Password": "7f271bf486084e8f8073945bb7e6a020",
                "ERPServiceID": "FEXIIP",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx SameDay",
                "ServiceCode": "SAME_DAY",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "ERPServiceID": "FDX111",
                "CarrierName": "FedEx",

            },
            {
                "ServiceName": "FedEx Priority Overnight",
                "ServiceCode": "PRIORITY_OVERNIGHT",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "ERPServiceID": "FDXFPO",
                "CarrierName": "FedEx",

            }
        ],
        "status": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-10-22T08:39:13.819Z",
        "UpdatedDate": "2024-11-19T18:56:55.835Z",
        "id": 6,
        "LocationName": "Eshipjet Software Inc.",
        "IsActive": true,
        "CarrierType": "Parcel",
        "ERPCarrierID": "FedEx",
        "RateShop": true,
        "Account": "740561073",
        "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
        "Password": "7f271bf486084e8f8073945bb7e6a020",
        "ConnectionType": "API"
    },
    {
        "LocationId": "1001",
        "CostCenterName": "Cost Center 1",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "FedEx Freight",
        "logo" : '../../../assets/logo/fedex.png' ,

        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "carrierServices": [
            {
                "ServiceName": "FedEx Freight Priority",
                "ServiceCode": "FEDEX_FREIGHT_PRIORITY",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "510087020",
                "CarrierName": "fedexfreight",

            },
            {
                "ServiceName": "FedEx Freight Economy",
                "ServiceCode": "FEDEX_FREIGHT_ECONOMY",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "510087020",
                "CarrierName": "fedexfreight",

            }
        ],
        "status": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-10-22T08:38:04.795Z",
        "UpdatedDate": "2024-11-15T13:31:11.103Z",
        "id": 4,
        "LocationName": "Eshipjet Software Inc.",
        "IsActive": true,
        "CarrierType": "LTL",
        "RateShop": true,
        "Account": "510087020",
        "ConnectionType": "API"
    },
    {
        "LocationId": "1001",
        "CostCenterName": "",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "JPMorgan Chase Internal",
        "logo" : '../../../assets/logo/jpm.png' ,

        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "carrierServices": [
            {
                "ServiceName": "Intra Express Service",
                "ServiceCode": "Intra Express Service",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "",
                "CarrierName": "Generic",

            }
        ],
        "IsActive": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-10-23T08:38:34.750Z",
        "UpdatedDate": "2024-11-02T10:30:37.710Z",
        "id": 8,
        "LocationName": "Eshipjet Software Inc.",
        "CarrierType": "Generic",
        "ERPCarrierID": "745512",
        "RateShop": true
    },
    {
        "LocationId": "1001",
        "CostCenterName": "",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "Other",
        "logo" : '../../../assets/logo/jpm.png' ,

        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "CarrierType": "Generic",
        "Account": "",
        "UserId": "",
        "Password": "",
        "AccessKey": "",
        "MeterId": "",
        "HubId": "",
        "FuelCharges": "",
        "LabelType": "",
        "ConnectionType": "API",
        "carrierServices": [
            {
                "ServiceName": "Intra Express Service",
                "ServiceCode": "Intra Express Service",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "",
                "CarrierName": "Other",

            }
        ],
        "IsActive": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-12-10T18:53:58.065Z",
        "UpdatedDate": "2024-12-11T17:28:46.623Z",
        "RateShop": false,
        "EDOC": false,
        "ManualRates": false,
        "ERPCarrierID": "",
        "id": 28,
        "LocationName": "eshipJet Software Inc."
    },
    {
        "LocationId": "1001",
        "CostCenterName": "Cost Center 1",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "RL",
        "logo" : '../../../assets/logo/rl.png' ,

        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "carrierServices": [
            {
                "ServiceName": "Expedited",
                "ServiceCode": "EXPD",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "AccessKey": "ItO0YzFzIxZ1Q0MWQtZWNlZi00MDVkLTgxYzNGNiQlMzMTkTC",
                "CarrierName": "RL"
            },
            {
                "ServiceName": "Guaranteed",
                "ServiceCode": "GSDS",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "AccessKey": "ItO0YzFzIxZ1Q0MWQtZWNlZi00MDVkLTgxYzNGNiQlMzMTkTC",
                "CarrierName": "RL"
            },
            {
                "ServiceName": "Guaranteed By Noon",
                "ServiceCode": "GSAM",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "AccessKey": "ItO0YzFzIxZ1Q0MWQtZWNlZi00MDVkLTgxYzNGNiQlMzMTkTC",
                "CarrierName": "RL"
            },
            {
                "ServiceName": "Guaranteed Hourly Window",
                "ServiceCode": "GSHW",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "AccessKey": "ItO0YzFzIxZ1Q0MWQtZWNlZi00MDVkLTgxYzNGNiQlMzMTkTC",
                "CarrierName": "RL"
            },
            {
                "ServiceName": "Standard",
                "ServiceCode": "STD",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "CarrierName": "RL"
            }
        ],
        "status": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-10-22T08:37:28.330Z",
        "UpdatedDate": "2024-11-19T08:33:04.351Z",
        "id": 3,
        "LocationName": "Eshipjet Software Inc.",
        "IsActive": true,
        "CarrierType": "LTL",
        "RateShop": true,
        "AccessKey": "ItO0YzFzIxZ1Q0MWQtZWNlZi00MDVkLTgxYzNGNiQlMzMTkTC",
        "ConnectionType": "API"
    },
    {
        "LocationId": "1001",
        "CostCenterName": "Cost Center 2",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "UPS",
        "logo" : '../../../assets/logo/ups.png' ,

        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "carrierServices": [
            {
                "ServiceName": "UPS Standard",
                "ServiceCode": "11",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "B24W72",
                "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
                "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
                "ERPServiceID": "UPSSTD",
                "CarrierName": "UPS"
            },
            {
                "ServiceName": "UPS Worldwide Express",
                "ServiceCode": "07",
                "ServiceCoverage": "International",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "B24W72",
                "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
                "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
                "ERPServiceID": "UPSWXP",
                "CarrierName": "UPS"

            },
            {
                "ServiceName": "UPS Ground",
                "ServiceCode": "03",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "B24W72",
                "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
                "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
                "ERPServiceID": "UPSGND",
                "CarrierName": "UPS"

            },
            {
                "ServiceName": "UPS 2nd Day Air",
                "ServiceCode": "02",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "B24W72",
                "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
                "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
                "ERPServiceID": "UPS102",
                "CarrierName": "UPS"
            }
        ],
        "status": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-10-22T08:40:15.685Z",
        "UpdatedDate": "2024-11-15T13:27:37.015Z",
        "id": 7,
        "LocationName": "Eshipjet Software Inc.",
        "IsActive": true,
        "CarrierType": "Parcel",
        "ERPCarrierID": "UPS",
        "RateShop": true,
        "Account": "B24W72",
        "ConnectionType": "API",
        "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
        "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
    },
    {
        "LocationId": "1001",
        "CostCenterName": "Cost Center 1",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "CarrierName": "USPS",
        "logo" : '../../../assets/logo/usps.png' ,
        "ShipURL": "",
        "VoidURL": "",
        "RateURL": "",
        "TrackURL": "",
        "Environment": "Test",
        "carrierServices": [
            {
                "ServiceName": "First-Class Package Service",
                "ServiceCode": "First",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "3087617",
                "UserId": "3087617",
                "Password": "October2024!",
                "ERPServiceID": "USPS10",
                "CarrierName": "USPS"
            },
            {
                "ServiceName": "First-Class Package Service",
                "ServiceCode": "First",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "3087617",
                "UserId": "3087617",
                "Password": "October2024!",
                "ERPServiceID": "USPS20",
                "CarrierName": "USPS"

            },
            {
                "ServiceName": "Library Mail",
                "ServiceCode": "LibraryMail",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "3087617",
                "UserId": "3087617",
                "Password": "October2024!",
                "ERPServiceID": "USPS30",
                "CarrierName": "USPS"

            },
            {
                "ServiceName": "Media Mail",
                "ServiceCode": "MediaMail",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "3087617",
                "UserId": "3087617",
                "Password": "October2024!",
                "ERPServiceID": "USPS40",
                "CarrierName": "USPS"

            },
            {
                "ServiceName": "Parcel Select",
                "ServiceCode": "Parcel Select",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "3087617",
                "UserId": "3087617",
                "Password": "October2024!",
                "CarrierName": "USPS"

            },
            {
                "ServiceName": "Priority Mail",
                "ServiceCode": "Priority",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "3087617",
                "UserId": "3087617",
                "Password": "October2024!",
                "ERPServiceID": "USPS60",
                "CarrierName": "USPS"

            },
            {
                "ServiceName": "Priority Mail Express",
                "ServiceCode": "PriorityExpress",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "Account": "3087617",
                "UserId": "3087617",
                "Password": "October2024!",
                "ERPServiceID": "USPS70",
                "CarrierName": "USPS"

            },
            {
                "ServiceName": "Retail Ground",
                "ServiceCode": "RetailGround",
                "ServiceCoverage": "Domestic",
                "ConnectionType": "API",
                "IsActive": true,
                "ERPServiceID": "USPS80",
                "CarrierName": "USPS"

            }
        ],
        "status": true,
        "CreatedUser": "info@eshipjet.ai",
        "UpdatedUser": "info@eshipjet.ai",
        "CreatedDate": "2024-10-22T08:38:24.924Z",
        "UpdatedDate": "2024-11-19T05:29:05.724Z",
        "id": 5,
        "LocationName": "Eshipjet Software Inc.",
        "IsActive": true,
        "CarrierType": "Parcel",
        "ERPCarrierID": "USPS",
        "RateShop": true,
        "ConnectionType": "API",
        "Account": "3087617",
        "UserId": "3087617",
        "Password": "October2024!"
    }
]
  filteredCarriers = [...this.carriers];
  totalFailures = 0;
  totalWarnings = 0;

  filterByStatus() {
    // this.filteredCarriers = this.selectedStatus
    //   ? this.carriers.filter(c => c.status === this.selectedStatus)
    //   : [...this.carriers];
  }

  retryCarrier(carrier: any) {
    // Retry logic
  }
   payload : any = {
    "HeaderInfo": {
        "FeederSystem": "Ship Request / Label",
        "DocumentNumber": "DN000003477",
        "DocumentType": "Delivery Number",
        "ShipDate": "2024-12-13T13:12:50.236Z",
        "CreatedDate": "2024-12-13T13:12:50.235Z",
        "ShipmentType": "Ship Request / Label",
        "Location": "1001",
        "ERP": "Ship Request / Label",
        "TotalWeight": "020",
        "InsuranceAmount": "",
        "InsuranceCurrency": "",
        "Currency": "USD",
        "Incoterm": "DDU",
        "Notes": "",
        "Description": "",
        "IsDutiable": false,
        "InvoiceNumber": "DN000003477",
        "SONumber": "",
        "PONumber": ""
    },
    "ShipTo": {
        "COMPANY": "Nvidia",
        "CONTACT": "Stephen",
        "ADDRESS_LINE1": "6621 Betlam St",
        "ADDRESS_LINE2": "Betlam ",
        "ADDRESS_LINE3": null,
        "CITY": "Fremont",
        "STATE": "CA",
        "ZIPCODE": "94538",
        "COUNTRY": "US",
        "PHONE": "9898989898",
        "EMAIL": "john@eshipjet.ai",
        "TAXID": null,
        "VAT": null,
        "EORI": null,
        "LocationType": null
    },
    "SoldTo": {
        "COMPANY": "Nvidia",
        "CONTACT": "Stephen",
        "ADDRESS_LINE1": "6621 Betlam St",
        "ADDRESS_LINE2": "Betlam ",
        "ADDRESS_LINE3": null,
        "CITY": "Fremont",
        "STATE": "CA",
        "ZIPCODE": "94538",
        "COUNTRY": "US",
        "PHONE": "9898989898",
        "EMAIL": "john@eshipjet.ai",
        "TAXID": null,
        "VAT": null,
        "EORI": null,
        "LocationType": null
    },
    "Packages": [
        {
            "ItemsInfo": [
                {
                    "ItemNo": "PRD0003",
                    "ProductNo": "PRD0003",
                    "Description": "Water bottles",
                    "IsDG": null,
                    "UnitCost": "12.89",
                    "UnitWeight": "1",
                    "Dimension": "10X10X10",
                    "HTSCode": "HTS0003",
                    "ECCN": "",
                    "UN": "",
                    "Class": "50",
                    "NMFC": "",
                    "CountryofMFR": "",
                    "Currency": "",
                    "Category": "",
                    "LicenseNo": "",
                    "IsSerial": null,
                    "IsBatch": null,
                    "IsStackable": null,
                    "IsActive": true,
                    "LocationId": "",
                    "UOM": "",
                    "id": 1,
                    "Sno": 1,
                    "Quantity": 5,
                    "Partial": "",
                    "Balance": ""
                }
            ],
            "SpecialServices": {},
            "Weightunits": "LBS",
            "DimensionUnits": "IN",
            "Sno": 1,
            "HU": 10042,
            "Weight": "5.00",
            "Dimension": "10X10X10",
            "PackageSpecialServiceTyeps": []
        }
    ],
    "ShipmentLevelServices": {},
    "id": 86,
    "ShipmentSpecialServiceTypes": [],
    "ShipmentLevelSpecialServices": {},
    "InternationalDetails": {
        "ItemInfo": [],
        "TermsofShipment": "DDU",
        "dutiesAccountnumber": "",
        "B13AFilingOption": "",
        "Permitnumber": "",
        "ITN": "",
        "iNTDutiesTaxes": "RECIPIENT",
        "PayorZipCode": "",
        "ITNXTNSEDEEI": "",
        "ATLASMRN": "",
        "IncoTermLocation": "",
        "CustomDecValCurrency": "",
        "DutiesAccount": "",
        "payorCountryCode": "",
        "ShipFromTax": "",
        "bookingConfirmnumber": "",
        "ShipToTax": "",
        "ReasonforExport": "SOLD",
        "FreightForwarderTax": "",
        "Permit": "",
        "CustomDecVal": "0.000",
        "compliStatement": "",
        "documentsContentType": "",
        "InvoiceNo": "DN000003477"
    },
    "CarrierDetails": {
        "Carrier": "UPS",
        "CarrierType": "Parcel",
        "ServiceName": "03",
        "PaymentType": "Sender",
        "ShippingAccount": "B24W72",
        "BillingAccount": "",
        "BillingCountry": "",
        "BillingZipCode": "",
        "Reference1": "DN000003477",
        "Reference2": "",
        "Reference3": "",
        "Reference4": "",
        "Note": "",
        "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
        "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
        "AccessKey": "",
        "ConnectionType": "",
        "CostCenterName": "",
        "ShipURL": "",
        "TrackURL": "",
        "RateURL": "",
        "VoidURL": "",
        "ShipfromCountry": "",
        "ShipToCountry": "",
        "ERPCarrierID": "",
        "MeterId": ""
    },
    "ShipFrom": {
        "COMPANY": "eshipJet Software Inc.",
        "CONTACT": "Steve Marsh",
        "ADDRESS_LINE1": "5717 Legacy",
        "ADDRESS_LINE2": "Suite 250",
        "ADDRESS_LINE3": "",
        "CITY": "Plano",
        "STATE": "TX",
        "ZIPCODE": "75024",
        "COUNTRY": "US",
        "PHONE": "(888) 464 2360",
        "EMAIL": "info@eshipjet.ai",
        "TAXID": null,
        "VAT": null,
        "EORI": null,
        "LocationType": null
    },
    "Shipper": {
        "COMPANY": "eshipJet Software Inc.",
        "CONTACT": "Steve Marsh",
        "ADDRESS_LINE1": "5717 Legacy",
        "ADDRESS_LINE2": "Suite 250",
        "ADDRESS_LINE3": null,
        "CITY": "Plano",
        "STATE": "TX",
        "ZIPCODE": "75024",
        "COUNTRY": "US",
        "PHONE": "(888) 464 2360",
        "EMAIL": "info@eshipjet.ai",
        "TAXID": null,
        "VAT": null,
        "EORI": null,
        "LocationType": null
    }
}
  async refreshAll() {
    // console.log(this.carriers);
    // console.log(this.payload);
    let data = await this.performCarrierHealthCheck();
    // console.log(data);
    // Refresh all logic
  }

  // Function to perform health check and update localStorage
// performCarrierHealthCheck() {
//     const updatedCarrierDataPromises = this.carriers.map((carrier: any) => {
//       if (carrier.IsActive) {
//         // Process each carrier service
//         const servicePromises = carrier.carrierServices.map((service: any) => {
//           if (service.IsActive) {
//             const startTime = Date.now();
//             return new Promise((resolve) => {
//                 // console.log(carrier.CarrierName);
//               // Simulate API call (replace this with actual API call logic)
//               if(carrier.CarrierName === 'FedEx Freight')
//               {
//                 carrier.CarrierName = 'fedexfreight'
//               }
//               else if(carrier.CarrierName === 'JPMorgan Chase Internal')
//               {
//                 carrier.CarrierName = 'generic'
//               }
//               // Update the payload with the latest carrier details
// this.payload.carrierDetails = servicePromises;
// // console.log("this.payload",this.payload);
// // console.log("this.payload",this.payload.carrierDetails);
//               this.shipNowService.sendCarrierRequest(this.payload, carrier.CarrierName).subscribe({
//                 next: (response) => {
//                   const elapsedTime = Date.now() - startTime;
//                   let status = 'Success';
  
//                   // Check for warning condition
//                   if (elapsedTime > 10000) {
//                     status = 'Warning';
//                   }
  
//                   // Update service with status and lastChecked timestamp
//                   carrier.HealthCheckstatus = status;
//                   carrier.lastChecked = new Date().toISOString();
//                   service.HealthCheckstatus = status;
//                   service.lastChecked = new Date().toISOString();
  
//                   // console.log(`Carrier service ${service.ServiceName} completed with status: ${status}.`);
//                   resolve(service);
//                 },
//                 error: (err) => {
//                   // Mark service as failed
//                   carrier.HealthCheckstatus = 'Failed';
//                   carrier.lastChecked = new Date().toISOString();
//                   service.HealthCheckstatus = 'Failed';
//                   service.lastChecked = new Date().toISOString();
  
//                   // console.error(`Carrier service ${service.ServiceName} failed:`, err);
//                   resolve(service);
//                 },
//               });
//             });
//           }
//           return Promise.resolve(service);
//         });
  
//         return Promise.all(servicePromises).then((updatedServices) => ({
//           ...carrier,
//           carrierServices: updatedServices,
//         }));
//       }
//       return Promise.resolve(carrier);
//     });
  
//     // Wait for all carriers and their services to be processed
//     Promise.all(updatedCarrierDataPromises).then((updatedCarriers) => {
//       // console.log("All API calls completed. Final updated carrier data:", updatedCarriers);
  
//       // Save the final updated data to localStorage
//       localStorage.setItem('carrierHealthCheckResponses', JSON.stringify(updatedCarriers));
//       // console.log("Updated carrier data saved to localStorage.");
//       this.generatePDFReport(updatedCarriers)
//     });
//   }
readtoPrintData : any;
performCarrierHealthCheck() {
    const updatedCarrierDataPromises = this.carriers.map((carrier: any) => {
        console.log("carrier",carrier);
      if (carrier.IsActive) {
        // Process each carrier service
        const servicePromises = carrier.carrierServices.map((service: any) => {
          if (service.IsActive) {

            const startTime = Date.now();
            return new Promise((resolve) => {
              // Update CarrierName if required
              if (carrier.CarrierName === 'Other') {
                carrier.CarrierName = 'Other';
              }
              if (carrier.CarrierName === 'FedEx Freight') {
                carrier.CarrierName = 'fedexfreight';
              } else if (carrier.CarrierName === 'JPMorgan Chase Internal') {
                carrier.CarrierName = 'generic';
              }
       
            //   "CarrierDetails": {
            //     "Carrier": "UPS",
            //     "CarrierType": "Parcel",
            //     "ServiceName": "03",
            //     "PaymentType": "Sender",
            //     "ShippingAccount": "B24W72",
            //     "BillingAccount": "",
            //     "BillingCountry": "",
            //     "BillingZipCode": "",
            //     "Reference1": "DN000003477",
            //     "Reference2": "",
            //     "Reference3": "",
            //     "Reference4": "",
            //     "Note": "",
            //     "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            //     "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
            //     "AccessKey": "",
            //     "ConnectionType": "",
            //     "CostCenterName": "",
            //     "ShipURL": "",
            //     "TrackURL": "",
            //     "RateURL": "",
            //     "VoidURL": "",
            //     "ShipfromCountry": "",
            //     "ShipToCountry": "",
            //     "ERPCarrierID": "",
            //     "MeterId": ""
            // },
              // Update the payload with the latest carrier details
              this.payload.CarrierDetails = {
                ...this.payload.CarrierDetails, // Retain existing fields
                Carrier: carrier.CarrierName,
                ServiceName: service.ServiceName,
                ShippingAccount: service.ShippingAccount,
                UserId: service.UserId,
                Password: service.Password,
              };
              
              // console.log("Updated payload:", service.CarrierName);

              // console.log("Updated payload:", this.payload);
              // console.log("Updated payload:", this.payload);

              // Make API call
              this.makeCarrierRequest(this.payload, this.payload.CarrierDetails.Carrier).subscribe({
                next: (response) => {
                  const elapsedTime = Date.now() - startTime;
                  let status = 'Success';
  
                  // Check for warning condition
                  if (elapsedTime > 10000) {
                    status = 'Success';
                  }
  
                  // Update service with status and lastChecked timestamp
                  carrier.HealthCheckstatus = status;
                  carrier.lastChecked = new Date().toISOString();
                  service.HealthCheckstatus = status;
                  service.lastChecked = new Date().toISOString();
  
                  // console.log(`Carrier service ${service.ServiceName} completed with status: ${status}.`);
                  resolve(service);
                },
                error: (err) => {
                  // Handle API failure (including 404)
                  if (err.status === 404) {
                    // console.error(`Carrier service ${service.ServiceName} not found (404).`);
                    service.HealthCheckstatus = 'Failed';
                    carrier.HealthCheckstatus = 'Failed';
                    carrier.lastChecked = new Date().toISOString();
                  } else {
                    // console.error(`Carrier service ${service.ServiceName} failed:`, err);
                    service.HealthCheckstatus = 'Failed';
                    carrier.HealthCheckstatus = 'Failed';
                    carrier.lastChecked = new Date().toISOString();
                  }
  
                  // Update carrier and service with failure status
                  carrier.HealthCheckstatus = 'Failed';
                  carrier.lastChecked = new Date().toISOString();
                  service.lastChecked = new Date().toISOString();
  
                  resolve(service);
                },
              });
            });
          }
          return Promise.resolve(service);
        });
        // console.log("servicePromises",servicePromises);
        return Promise.all(servicePromises).then((updatedServices) => ({
          ...carrier,
          carrierServices: updatedServices,
        }));
      }
      return Promise.resolve(carrier);
    });
  
    // Wait for all carriers and their services to be processed
    Promise.all(updatedCarrierDataPromises).then((updatedCarriers) => {
      // console.log("All API calls completed. Final updated carrier data:", updatedCarriers);
  
      // Save the final updated data to localStorage
      localStorage.setItem(`carrierHealthCheckResponses${this.selectedEnvironment}`, JSON.stringify(updatedCarriers));
      // console.log("Updated carrier data saved to localStorage.");
      this.carriers = updatedCarriers;
      // console.log("this.carriers", this.carriers);
    
      // Initialize counts
      let totalFailures = 0;
      let totalWarnings = 0;
      let totalSuccess = 0;
    
      // Iterate through the carriers data and count success, warnings, and failures
      this.carriers.forEach((carrier: any) => {
        carrier.carrierServices.forEach((service: any) => {
          if (service.HealthCheckstatus === 'Success') {
            totalSuccess++;
          } else if (service.HealthCheckstatus === 'Warning') {
            totalWarnings++;
          } else if (service.HealthCheckstatus === 'Failed') {
            totalFailures++;
          }
        });
      });
    
      // Store these counts in component properties for use in HTML
      this.totalSuccess = totalSuccess;
      this.totalWarnings = totalWarnings;
      this.totalFailures = totalFailures;
      // Generate PDF report
      this.generatePDFReport(updatedCarriers);
    });
  }
  

    // Toggles the expanded state of a carrier
    toggleCarrier(carrier: any): void {
      carrier.expanded = !carrier.expanded;
    }
    isDialogVisible: boolean = false;
    selectedCarrier: any = null;
  
    showCarrierDetails(carrier: any): void {
      //carrier.expanded = !carrier.expanded; // Toggle icon
      this.selectedCarrier = carrier; // Set selected carrier
      this.isDialogVisible = true; // Open dialog
    }

    // generatePDFReport(carrierData: any[]) {
    //     const doc = new jsPDF();
        
    //     const currentTime = new Date().toLocaleString();
        
    //     let totalServices = 0;
    //     let successCount = 0;
    //     let warningCount = 0;
    //     let failedCount = 0;
      
    //     // Loop through carrierData to calculate totals
    //     carrierData.forEach((carrier) => {
    //       const activeServices = carrier.carrierServices.filter((service) => service.IsActive);
    //       totalServices += activeServices.length;
      
    //       activeServices.forEach((service) => {
    //         if (service.HealthCheckstatus === 'Success') successCount++;
    //         if (service.HealthCheckstatus === 'Warning') warningCount++;
    //         if (service.HealthCheckstatus === 'Failed') failedCount++;
    //       });
    //     });
      
    //     // Add title
    //     doc.setFontSize(16);
    //     doc.text('Carrier Health Check Report', 20, 20); 
      
    //     // Add metadata
    //     doc.setFontSize(12);
    //     doc.text(`Generated on: ${currentTime}`, 20, 30);
      
    //     // Add Overview Section
    //     doc.text(`Total Services Tested: ${totalServices}`, 20, 40);
    //     doc.text(`Successful Services: ${successCount}`, 20, 50);
    //     doc.text(`Services with Warnings: ${warningCount}`, 20, 60);
    //     doc.text(`Failed Services: ${failedCount}`, 20, 70);
      
    //     doc.text('Carrier-Specific Breakdown:', 20, 80);
      
    //     // Loop through each carrier and its services to add details
    //     let yPosition = 90;  // Initial position to start adding carrier data.
        
    //     carrierData.forEach((carrier) => {
    //       doc.text(`${carrier.CarrierName}: ${carrier.carrierServices.length} service(s) tested.`, 20, yPosition);
    //       yPosition += 10;  // Increment Y-position after each text entry.
    //     });
      
    //     // Add a table header with fixed columns.
    //     doc.text('Carrier Name', 20, yPosition);
    //     doc.text('Service Name', 70, yPosition);
    //     doc.text('Status', 120, yPosition);
    //     doc.text('Last Checked', 170, yPosition);
        
    //     yPosition += 10; // Increase the Y position to start the table content.
      
    //     // Loop through each carrier and service to add rows to the table.
    //     carrierData.forEach((carrier) => {
    //       carrier.carrierServices.forEach((service) => {
    //         // Ensure that `x` and `y` are numbers and `text` is a string
    //         doc.text(String(carrier.CarrierName), 20, yPosition);
    //         doc.text(String(service.ServiceName), 70, yPosition);
    //         doc.text(String(service.HealthCheckstatus), 120, yPosition);
    //         doc.text(String(service.lastChecked), 170, yPosition);
    //         yPosition += 10; // Increment Y position after each row.
    //       });
    //     });
      
    //     // Save PDF with a filename.
    //     doc.save('Carrier_Health_Check_Report.pdf');
    //   }

//     generatePDFReport(carrierData: any[]) {
//         const doc = new jsPDF();
      
//         // Helper function to format date to INR style
//         const formatDateToINR = (date: Date) => {
//           return date.toLocaleString('en-IN', { hour12: false });
//         };
      
//         const currentTime = formatDateToINR(new Date());
        
//         let totalServices = 0;
//         let successCount = 0;
//         let warningCount = 0;
//         let failedCount = 0;
//         const carrierDetails: { [key: string]: { success: number, failed: number } } = {};
      
//         carrierData.forEach((carrier) => {
//           const activeServices = carrier.carrierServices.filter((service) => service.IsActive);
//           totalServices += activeServices.length;
      
//           let carrierSuccess = 0;
//           let carrierFailed = 0;
      
//           activeServices.forEach((service) => {
//             if (service.HealthCheckstatus === 'Success') {
//               successCount++;
//               carrierSuccess++;
//             }
//             if (service.HealthCheckstatus === 'Warning') warningCount++;
//             if (service.HealthCheckstatus === 'Failed') {
//               failedCount++;
//               carrierFailed++;
//             }
//           });
      
//           carrierDetails[carrier.CarrierName] = { success: carrierSuccess, failed: carrierFailed };
//         });

//         const pageWidth = doc.internal.pageSize.getWidth();
// const pageHeight = doc.internal.pageSize.getHeight();

// // Calculate center positions
// const centerX = pageWidth / 2;
// const centerY = pageHeight / 2;

// // Add centered watermark

//         doc.setFontSize(50);
// doc.setTextColor(230, 230, 230);
// doc.text('eshipjet.ai', centerX, centerY, { angle: 45, align: 'center' });
//       // Header Section
//       doc.setFontSize(16);
//       doc.setTextColor(0, 0, 0);
//       doc.setFont("helvetica", "bold");
//       doc.text('Health Check Report', 105, 20, { align: 'center' });
  
//       doc.setFontSize(12);
//       doc.setFont("helvetica", "normal");
//       doc.text('Manifest Receipt', 105, 28, { align: 'center' });
//       doc.text('DRIVER COPY', 105, 36, { align: 'center' });
  
//       // Line under header
//       doc.setDrawColor(0, 0, 0);
//       doc.line(15, 40, 195, 40);
      
//         // // Add Watermark
//         // doc.setFontSize(50);
//         // doc.setTextColor(150, 150, 150); // Light gray
//         // doc.text('eshipjet.ai', 60, 200, { angle: 45, align: 'center' });
      
//         // // Add Header
//         // doc.setFontSize(16);
//         // doc.setFont('helvetica', 'bold');
//         // doc.text('Carrier Health Check Report', 20, 20);
      
//         // Add Metadata
//         doc.setFontSize(12);
//         doc.setFont('helvetica', 'normal');
//         doc.text(`Generated on: ${currentTime}`, 20, 30);
      
//         // Overview Section
//         doc.setFontSize(12);
//         doc.text(`Total Services Tested: ${totalServices}`, 20, 40);
//         doc.text(`Successful Services: ${successCount}`, 20, 50);
//         doc.text(`Services with Warnings: ${warningCount}`, 20, 60);
//         doc.text(`Failed Services: ${failedCount}`, 20, 70);
      
//         // Carrier-Level Success and Failure
//         doc.text('Carrier-Specific Breakdown:', 20, 80);
//         let carrierYPosition = 90;
//         Object.entries(carrierDetails).forEach(([carrierName, { success, failed }]) => {
//           doc.text(`${carrierName}: ${success} success(es), ${failed} failure(s)`, 20, carrierYPosition);
//           carrierYPosition += 10;
//         });
      
//         // Add Table for Carrier Services
//         const tableData = [];
//         carrierData.forEach((carrier) => {
//           carrier.carrierServices.forEach((service) => {
//             tableData.push([carrier.CarrierName, service.ServiceName, service.HealthCheckstatus, service.lastChecked]);
//           });
//         });
      
//         // Add Table to PDF using jsPDF AutoTable plugin
//         doc.autoTable({
//           startY: carrierYPosition + 10,  // Start after the last entry
//           head: [['Carrier Name', 'Service Name', 'Status', 'Last Checked']],
//           body: tableData,
//           theme: 'grid',
//           headStyles: { fillColor: [22, 160, 133], textColor: 255, fontSize: 12, font: 'helvetica', halign: 'center' },
//           bodyStyles: { fontSize: 10, font: 'helvetica' },
//           columnStyles: {
//             0: { cellWidth: 'auto' },
//             1: { cellWidth: 'auto' },
//             2: { cellWidth: 'auto' },
//             3: { cellWidth: 'auto' }
//           },
//           margin: { top: 10, left: 20, right: 20 },
//         });
      
//         // Add Footer with page number
//         doc.setFontSize(10);
//         doc.setFont('helvetica', 'normal');
//         doc.text(`Page ${doc.internal.pages.length}`, 180, doc.internal.pageSize.height - 20, { align: 'center' });
      
//         // Save PDF with a filename
//         doc.save('Carrier_Health_Check_Report.pdf');
//       }

generatePDFReport(carrierData: any[]) {
    const doc = new jsPDF();
  
    // Helper function to format date to INR style
    const formatDateToINR = (date: Date) => {
      return date.toLocaleString('en-IN', { hour12: false });
    };
  
    const currentTime = formatDateToINR(new Date());
    
    let totalServices = 0;
    let successCount = 0;
    let warningCount = 0;
    let failedCount = 0;
    const carrierDetails: { [key: string]: { success: number, failed: number } } = {};
  
    carrierData.forEach((carrier) => {
      const activeServices = carrier.carrierServices.filter((service) => service.IsActive);
      totalServices += activeServices.length;
  
      let carrierSuccess = 0;
      let carrierFailed = 0;
  
      activeServices.forEach((service) => {
        if (service.HealthCheckstatus === 'Success') {
          successCount++;
          carrierSuccess++;
        }
        if (service.HealthCheckstatus === 'Warning') warningCount++;
        if (service.HealthCheckstatus === 'Failed') {
          failedCount++;
          carrierFailed++;
        }
      });
  
      carrierDetails[carrier.CarrierName] = { success: carrierSuccess, failed: carrierFailed };
    });
  
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
  
    // Calculate center positions for watermark
    const centerX = pageWidth / 2;
    const centerY = pageHeight / 2;
  
    // Add centered watermark
    doc.setFontSize(50);
    doc.setTextColor(230, 230, 230);
    doc.text('eshiptjet.ai', centerX, centerY, { angle: 45, align: 'center' });

    // Header Section
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text(`Carrier Health Check Report : ${this.selectedEnvironment.toUpperCase()} Enviroment`, 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated on: ${currentTime}`, 105, 28, { align: 'center' });

    // Line under header
    doc.setDrawColor(0, 0, 0);
    doc.line(15, 40, 195, 40);

    // Overview Card Section (Total Services, Success, Warnings, and Failures)
    const overviewX = 15;
    const overviewY = 45;
    const overviewWidth = 180;
    const overviewHeight = 40;
    doc.setFillColor(22, 140, 133); // Green color for background
    doc.rect(overviewX, overviewY, overviewWidth, overviewHeight, 'F'); // Draw filled rectangle
    
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255); // White text
    doc.text(`Overview: Total Services: ${totalServices}`, overviewX + 10, overviewY + 10);
    doc.text(`Success: ${successCount}`, overviewX + 10, overviewY + 17);
    doc.text(`Warnings: ${warningCount}`, overviewX + 10, overviewY + 25);
    doc.text(`Failures: ${failedCount}`, overviewX + 10, overviewY + 33);
    
    // Carrier-Level Success and Failure Table
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Carrier-Level Breakdown : ${this.selectedEnvironment.toUpperCase()} Enviroment`, 60, 95, { align: 'center' });
    // doc.text('Carrier-Level Breakdown:', 20, 90);
    
    const tableData = [];
    Object.entries(carrierDetails).forEach(([carrierName, { success, failed }]) => {
        tableData.push([carrierName, success, failed]);
    });

    // Add Carrier-Level Breakdown Table
    doc.autoTable({
      startY: 100,
      head: [['Carrier Name', 'Successes', 'Failures']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [22, 180, 133], textColor: 255, fontSize: 12, font: 'helvetica', halign: 'center' },
      bodyStyles: { fontSize: 10, font: 'helvetica' },
      columnStyles: {
        0: { cellWidth: 'auto' },
        1: { cellWidth: 'auto' },
        2: { cellWidth: 'auto' }
      },
      margin: { top: 10, left: 20, right: 20 },
    });

    // Add Table for Carrier Services (Service-Level Details)
    const serviceTableData = [];
    carrierData.forEach((carrier) => {
      carrier.carrierServices.forEach((service) => {
        // Format the date
        const formattedDate = service.lastChecked ? 
        new Date(service.lastChecked).toLocaleString('en-IN', {
          weekday: 'short',  // Optional: Adds the weekday (e.g., "Mon")
          year: 'numeric', 
          month: 'short',    // Use 'long' for full month name
          day: 'numeric', 
          hour: '2-digit',   // Format hour (12-hour format)
          minute: '2-digit', // Format minute
          second: '2-digit', // Format second
          hour12: true        // 12-hour format with AM/PM
        }) : 'N/A';
              
        // Add data to the table, with formatting
        serviceTableData.push([
          carrier.CarrierName, 
          service.ServiceName, 
          service.HealthCheckstatus, 
          formattedDate
        ]);
      });
    });
    
    // Add Service-Level Table to PDF using jsPDF AutoTable plugin
    doc.autoTable({
      startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 50,  // Start after the last table, or at a default Y position
      head: [['Carrier Name', 'Service Name', 'Status', 'Last Checked']],
      body: serviceTableData,
      theme: 'grid',
      headStyles: { fillColor: [22, 160, 133], textColor: 255, fontSize: 12, font: 'helvetica', halign: 'center' },
      bodyStyles: { fontSize: 10, font: 'helvetica' },
      columnStyles: {
        0: { cellWidth: 'auto' },
        1: { cellWidth: 'auto' },
        2: { cellWidth: 'auto' },
        3: { cellWidth: 'auto' }
      },
      margin: { top: 10, left: 20, right: 20 },
      // Row styles based on health check status
      willDrawCell: (data) => {
        if (data.row.index !== undefined && data.row.raw[2] === 'Failed') {
            // console.log(data.row.raw[2])
          // Highlight 'Failed' rows with a red background
          data.cell.styles.fillColor = [255, 0, 0];  // Red for failed rows
          data.cell.styles.textColor = [255, 255, 255];  // White text for contrast
        }
      }
    });
    
    // Add Footer with page number
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Page ${doc.internal.pages.length}`, 180, doc.internal.pageSize.height - 20, { align: 'center' });

    // Save PDF with a filename
    doc.save('Carrier_Health_Check_Report.pdf');
    const pdfBlob = doc.output('blob');

      // Create a URL for the Blob
      const pdfUrl = URL.createObjectURL(pdfBlob);
  
      // Sanitize the URL for use in an iframe
      this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(pdfUrl);
  
      // Show the sidebar
      this.displaySidebar = true;
}
displaySidebar: boolean = false; // Controls sidebar visibility
pdfSrc: SafeResourceUrl | null = null; // Holds the PDF source // Format date with time (Indian format with hours and minutes)
 getFormattedDateWithTime(lastChecked: string) {
    return this.datePipe.transform(lastChecked, 'dd/MM/yyyy HH:mm:ss');
  }
  makeCarrierRequest(payload: any, carrier: string): Observable<any> {
    console.log(" this.selectedEnvironment ", this.selectedEnvironment );
    const url =
      this.selectedEnvironment === 'demo'
        ? `https://eshipjet-demo-scpn-drb3g2b5etb0e8hz.francecentral-01.azurewebsites.net/${carrier}`
        : `https://eshipjet-stg-scpn-byargfehdgdtf8f3.francecentral-01.azurewebsites.net/${carrier}`;
  
    return this.http.post<any>(url, payload);
  }

  onEnvironmentChange(env: string): void {
    this.selectedEnvironment = env;
    this.loadCarriers();
  }

  reset() {
    const environments = ['demo', 'dev'];
    environments.forEach(env => {
      if (localStorage.getItem(`carrierHealthCheckResponses${env}`)) {
        localStorage.removeItem(`carrierHealthCheckResponses${env}`);
        console.log(`Removed: carrierHealthCheckResponses${env}`);
      }
    });
    this.fetchCarriersFromAPI();
  }
  loadCarriers(): void {
    const data = localStorage.getItem(`carrierHealthCheckResponses${this.selectedEnvironment}`);

    if (data) {
      this.carriers = JSON.parse(data);
      // console.log(data);

if (data) {
    this.carriers = JSON.parse(data);
    // console.log("this.carriers", this.carriers);
  
    // Initialize counts
    let totalFailures = 0;
    let totalWarnings = 0;
    let totalSuccess = 0;
  
    // Iterate through the carriers data and count success, warnings, and failures
    this.carriers.forEach((carrier: any) => {
      carrier.carrierServices.forEach((service: any) => {
        if (service.HealthCheckstatus === 'Success') {
          totalSuccess++;
        } else if (service.HealthCheckstatus === 'Warning') {
          totalWarnings++;
        } else if (service.HealthCheckstatus === 'Failed') {
          totalFailures++;
        }
      });
    });
  
    // Store these counts in component properties for use in HTML
    this.totalSuccess = totalSuccess;
    this.totalWarnings = totalWarnings;
    this.totalFailures = totalFailures;
  } else {
    // console.log("No data found in localStorage.");
  }
    } else {
      // Handle scenario where data is not available in localStorage
      this.fetchCarriersFromAPI();
    }
  }

  fetchCarriersFromAPI(): void {
    this.carriers = this.initialData;
  }

  viewPDF(){
    let data :any = localStorage.getItem(`carrierHealthCheckResponses${this.selectedEnvironment}`);
 
    this.generatePDFReport(JSON.parse(data))
    this.displaySidebar = true;
  }
}
