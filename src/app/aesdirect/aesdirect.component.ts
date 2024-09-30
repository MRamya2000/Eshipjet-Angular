import { Component, OnInit } from '@angular/core';
import { ERPSHIPService } from '../erpship.service';

@Component({
  selector: 'app-aesdirect',
  templateUrl: './aesdirect.component.html',
  styleUrl: './aesdirect.component.scss'
})
export class AESDirectComponent implements OnInit{

  isProgressDataAvl: boolean = false;
  progressDetails: any = {
    pageTitle: 'AES Direct',
    buttonTitle: 'Add EEI',
    isButtonAvl: true,
  };

  shipRequests: any[] = [];


  documentCountList = {
    'submitted':  0,
    'approved' :  0,
    'rejected' :  0,
    'cancelled': 0
  }
  locationData: any;
  finalColumns: any;
  mandatoryColumns = [
    'LOcation Name',
    'Export Date',
    'Delivery #',
    'ITN Number',
    'Shipment Request',
    'Status',
    'Last Updated',
    'User name',
    'Ship to Com',
    'Notes',
    'Action'
  ];
  isDataLoaded = true;

  constructor(private xfservice: ERPSHIPService ){

  }

  ngOnInit(): void {
    this.xfservice.getLocationMasterData().subscribe((data) => {
      this.progressDetails.shipmentState = data.shipmentstatuses;
      this.isProgressDataAvl = true;
      this.locationData = data;
      if(this.locationData != undefined)
        {
          this.xfservice
          .getxFormRecordsByFromName('ShipRequest')
          .subscribe((data: any) => {  
            data.sort((a, b) => b.id - a.id);
            const validData = data.filter((item: any) => {
              const details = item.details;
              return details && Object.keys(details).length > 1; // Ensures 'details' contains more than just 'id'
            });
            // Initialize counters
            let openCount = 0;
            let shippedCount = 0;
            let cancelledCount = 0;
      
            validData.forEach((item: any) => {
              const details = item.details;
      
              // Handling Status and Open/Close logic
              if (details?.HeaderInfo?.Status === 'Open') {
                details.items = this.generateOpenItems(details);
                details.isOpenStatus = true;
                openCount++; // Increment openCount if status is 'Open'
              } else if (details?.HeaderInfo?.Status === 'Shipped') {
                details.items = this.generateItems(details);
                details.isOpenStatus = false;
                shippedCount++; // Increment shippedCount if status is 'Shipped'
              } 
              else if(details?.HeaderInfo?.Status === 'Cancelled'){
                details.items = this.generateItems(details);
                details.isOpenStatus = false;
                cancelledCount++; // Increment shippedCount if
              }
              else {
                details.items = this.generateItems(details);
                details.isOpenStatus = false;
              }
      
              if (details?.Packages && details?.Packages.length > 0) {
                // Loop through all packages to find the tracking number
                const trackingNumber = details.Packages.find(pkg => pkg.TrackingNumber)?.TrackingNumber;
                details.TrackingNumber = trackingNumber || '';  // Default if no tracking number is found
              }
      
              if (details?.CarrierDetails) {
                // Assuming details contains a ServiceCode you want to match dynamically
                const serviceCodeToMatch = details?.CarrierDetails.ServiceName;
                // Find the matching service based on ServiceCode
                const matchedService = this.locationData?.carrierservices.find(service => service.ServiceCode === serviceCodeToMatch);
      
                if (matchedService) {
                  const serviceName = matchedService.ServiceName;
                  // Push the details with the matched service name
                  this.shipRequests.push({
                    ...details,
                    TrackingNumber: details?.TrackingNumber,
                    ServiceName: serviceName // push the dynamically found ServiceName
                  });
                }
        }
      });
      
            // Store the counts in variables or use them as needed
            //this.totalRecords = validData.length;
            //this.openRecordsCount = openCount; // Add this property to track open count
            //this.shippedRecordsCount = shippedCount;
            //this.cancelledRecordsCount = cancelledCount // Add this property to track shipped count
          /*  this.documentCountList = {
              'totalRecords': this.totalRecords || 0,
              'openRecords' : this.openRecordsCount|| 0,
              'shippedRecords' : this.shippedRecordsCount|| 0,
              'cancelledRecords': this.cancelledRecordsCount || 0
            }*/
           // this.isDataLoaded = true;
          });
        }
    });
  }

  downloadFile(): void {
    alert('DOWNLAOD STARTED');
  }


  generateOpenItems = (shipRequest) => {
    // this.cdr.detectChanges();
     return [
      {
        label: 'View',
        command: () => {
          //this.viewShipRequest(shipRequest);
        },
      },
      {
        label: 'Edit',
        command: () => {
          //this.edit(shipRequest);
        },
      },
      {
        label: 'Copy',
        command: () => {
          //this.copy(shipRequest);
        },
      },
      {
        label: 'Delete',
        command: () => {
          //this.delete(shipRequest);
        },
      },
      {
        label: 'Print',
        command: () => {
          //this.print(shipRequest);
        },
      },
    ];
  };




  generateItems = (shipRequest) => {
    // this.cdr.detectChanges();
    return [
      {
        label: 'Copy',
        command: () => {
          //this.copy(shipRequest);
        },
      },
      {
        label: 'Print',
        command: () => {
          //this.print(shipRequest);
        },
      },
    ];
  };

}
