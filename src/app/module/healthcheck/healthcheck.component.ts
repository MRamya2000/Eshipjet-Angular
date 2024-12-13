// import { Component } from '@angular/core';

// @Component({
//   selector: 'app-healthcheck',
//   templateUrl: './healthcheck.component.html',
//   styleUrl: './healthcheck.component.scss'
// })
// export class HealthcheckComponent {

// }
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-healthcheck',
  templateUrl: './healthcheck.component.html',
  styleUrl: './healthcheck.component.scss'
})
export class HealthcheckComponent implements OnInit {
  ngOnInit(): void {
    this.loadCarriers()
  }
  environments = [{ label: 'Dev', value: 'dev' }, { label: 'Demo', value: 'demo' }];
  selectedEnvironment = 'dev';

  statusOptions = [{ label: 'All', value: null }, { label: 'Success', value: 'Success' }, { label: 'Warning', value: 'Warning' }, { label: 'Error', value: 'Error' }];
  selectedStatus: string | null = null;

  carriers = [
    {
      id: 1,
      name: 'Carrier A',
      logo: 'assets/logo-a.png',
      status: 'Success',
      lastChecked: '2024-12-12',
      expanded: false,
      services: [
        { name: 'Service A1', status: 'Success', lastChecked: '2024-12-12' },
        { name: 'Service A2', status: 'Warning', lastChecked: '2024-12-11' },
        { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
        { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' },
        { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
        { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' },
        { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
        { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' }
      ]
    },
    {
      id: 2,
      name: 'Carrier B',
      logo: 'assets/logo-b.png',
      status: 'Warning',
      lastChecked: '2024-12-10',
      expanded: false,
      services: [
        { name: 'Service B1', status: 'Error', lastChecked: '2024-12-09' },
        { name: 'Service B2', status: 'Success', lastChecked: '2024-12-08' }
      ]
    }
  ];

  filteredCarriers = [...this.carriers];
  totalFailures = this.carriers.filter(c => c.status === 'Error').length;
  totalWarnings = this.carriers.filter(c => c.status === 'Warning').length;

  filterByStatus() {
    this.filteredCarriers = this.selectedStatus
      ? this.carriers.filter(c => c.status === this.selectedStatus)
      : [...this.carriers];
  }

  retryCarrier(carrier: any) {
    // Retry logic
  }

  refreshAll() {
    // Refresh all logic
  }

  loadCarriers()
  {

  }

    // Toggles the expanded state of a carrier
    toggleCarrier(carrier: any): void {
      carrier.expanded = !carrier.expanded;
    }
  
}
