import { Component, OnInit ,AfterViewInit ,ViewChild ,ElementRef, ViewEncapsulation} from '@angular/core';
import * as L from 'leaflet';
import CanvasJS from '@canvasjs/charts';
import { DialogService } from 'primeng/dynamicdialog';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { MapDialogComponent } from '../map-dialog.component';
@Component({
  selector: 'app-freight-analytics',
  templateUrl: './freight-analytics.component.html',
  styleUrls: ['./freight-analytics.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class FreightAnalyticsComponent implements OnInit ,AfterViewInit{
  @ViewChild('map') mapElement!: ElementRef; // Reference to the map div
  ref: DynamicDialogRef | undefined;
  constructor(private dialogService: DialogService) {}  // Inject DialogService
  private map: L.Map;
  private origin: L.LatLng = L.latLng(12.5211, 76.8976); // Mandya coordinates
  private destination: L.LatLng = L.latLng(17.3850, 78.4867); // Hyderabad coordinates
  reightCostsChartOptions = {
    animationEnabled: true,
    title: {
      text: "Freight Costs Comparison"
    },
    axisY: {
      title: "Amount (in USD)"
    },
    data: [{
      type: "column",
      dataPoints: [
        { label: "January", y: 450 },
        { label: "February", y: 414 },
        { label: "March", y: 520 },
        { label: "April", y: 460 }
      ]
    }]
  };

  // 2. Weight Distribution by Package (Pie Chart)
  weightDistributionChartOptions = {
    animationEnabled: true,
    title: {
      text: "Weight Distribution by Package"
    },
    data: [{
      type: "pie",
      startAngle: 240,
      showInLegend: true,
      toolTipContent: "<b>{label}</b>: {y}%",
      dataPoints: [
        { y: 25, label: "Package 1" },
        { y: 15, label: "Package 2" },
        { y: 40, label: "Package 3" },
        { y: 20, label: "Package 4" }
      ]
    }]
  };

  // 3. Shipment Details by Destination (Geo Map) - Leave as it is

  // 4. Items Overview (Stacked Bar Chart)
  itemsOverviewChartOptions = {
    animationEnabled: true,
    title: {
      text: "Items Overview"
    },
    axisY: {
      title: "Items"
    },
    data: [{
      type: "stackedBar",
      dataPoints: [
        { label: "Item A", y: 100 },
        { label: "Item B", y: 150 },
        { label: "Item C", y: 200 }
      ]
    }]
  };

  // 5. Invoice Amount Breakdown (Doughnut Chart)
  invoiceBreakdownChartOptions = {
    animationEnabled: true,
    title: {
      text: "Invoice Amount Breakdown"
    },
    data: [{
      type: "doughnut",
      indexLabel: "{label} - {y}",
      dataPoints: [
        { y: 350, label: "Product A" },
        { y: 300, label: "Product B" },
        { y: 200, label: "Product C" }
      ]
    }]
  };

  // 6. Carrier Usage Overview (Horizontal Bar Chart)
  carrierUsageChartOptions = {
    animationEnabled: true,
    title: {
      text: "Carrier Usage Overview"
    },
    axisY: {
      title: "Shipments"
    },
    data: [{
      type: "bar",
      dataPoints: [
        { label: "Carrier A", y: 20 },
        { label: "Carrier B", y: 30 },
        { label: "Carrier C", y: 15 }
      ]
    }]
  };
  ngOnInit(): void {
  }
  ngAfterViewInit() {
    this.initMap();
  }
  // Freight Costs Comparison (Bar Chart)
  public freightCostsData = {
    labels: ['Published Freight', 'Discount Freight'],
    datasets: [
      {
        label: 'Invoice 1',
        data: [500, 450],
        backgroundColor: '#42A5F5',
      },
      {
        label: 'Invoice 2',
        data: [400, 350],
        backgroundColor: '#66BB6A',
      },
    ],
  };
  private initMap(): void {
    this.map = L.map('map').setView(this.origin, 7); // Set map view with origin coordinates
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors TGSRTC'
    }).addTo(this.map);
  }

  // Weight Distribution (Pie Chart)
  public weightDistributionData = {
    labels: ['Package 1', 'Package 2', 'Package 3'],
    datasets: [
      {
        data: [30, 50, 20],
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
      },
    ],
  };

  // Shipment Details by Destination (Geo Map)
  public mapMarkers = [
    { lat: 40.7128, lng: -74.0060, tooltip: 'New York, USA - $1000 - ABF' },
    { lat: 48.8566, lng: 2.3522, tooltip: 'Paris, France - $1200 - DHL' },
  ];

  // Items Overview (Stacked Bar Chart)
  public itemsOverviewData = {
    labels: ['Item 1', 'Item 2', 'Item 3'],
    datasets: [
      {
        label: 'Quantity',
        data: [10, 20, 30],
        backgroundColor: '#42A5F5',
      },
      {
        label: 'Unit Weight',
        data: [5, 10, 15],
        backgroundColor: '#FFA726',
      },
    ],
  };

  // Invoice Amount Breakdown (Doughnut Chart)
  public invoiceBreakdownData = {
    labels: ['Invoice Amount', 'TMS Amount', 'Difference Amount'],
    datasets: [
      {
        data: [2000, 1800, 200],
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
      },
    ],
  };



  // Carrier Usage Overview (Horizontal Bar Chart)
  public carrierUsageData = {
    labels: ['ABF', 'DHL', 'FedEx'],
    datasets: [
      {
        label: 'Number of Shipments',
        data: [15, 20, 10],
        backgroundColor: ['#42A5F5', '#66BB6A', '#FFA726'],
      },
    ],
  };

  // Chart Options
  public chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
    },
  };

  public chartType: any = {
    bar: 'bar',
    pie: 'pie',
    doughnut: 'doughnut',
    horizontalBar: 'bar',
    stackedBar: 'bar',
  };

  public stackedOptions = {
    responsive: true,
    scales: {
      x: { stacked: true },
      y: { stacked: true },
    },
  };

  openMapPopup() {
    // Open the map in a dialog
    this.ref = this.dialogService.open(MapDialogComponent, {
      header: 'Shipment Details by Destination (Geo Map)',
      width: '80%', // You can adjust the size of the dialog
      contentStyle: { "max-height": "500px", "overflow": "auto" },
    });
  }
}
