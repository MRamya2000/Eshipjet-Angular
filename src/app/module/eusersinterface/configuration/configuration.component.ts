import { Component, OnInit } from '@angular/core';
import { RegisterCompanyService } from 'src/app/register-company.service';
import { RoleService } from 'src/app/services/role.service';

@Component({
  selector: 'app-configuration',
  templateUrl: './configuration.component.html',
  styleUrl: './configuration.component.scss'
})
export class ConfigurationComponent implements OnInit {
  constructor(private roleService: RoleService,private regcomservise: RegisterCompanyService) {}
  companies: any[] = [];
  selectedCompany: any = null; // This will hold the selected company object
  isSidebarOpen = false; // Sidebar state

  userRoles: string[] = ['Admin', 'Editor', 'Viewer'];
  ngOnInit(): void {
    const roles = ['Admin', 'Editor', 'Viewer','Ilogin'];
    this.roleService.setRoles('Ilogin');
    this.getCompaniesData();
  }

  getCompaniesData() {
      this.regcomservise.getCompanyData().subscribe(
        (data) => {
          if(data.responseCode === 1000)
          {
            // this.companies = data.results;
            this.companies = data.results.map((item: any) => item.details);
            console.log("this.companies", this.companies);
                      }
          else {
           //this.warningPopup.showWarning("Failed to get Company")

          }
        },
        (error) => {
          alert(error);
        }
      );
  }

    // Handling company selection from dropdown
    onCompanyChange(event: any) {
      this.selectedCompany = event.value;
      console.log('Selected Company:', this.selectedCompany);
    }

     // Handle sidebar toggle event
  onSidebarToggle(isOpen: boolean) {
    console.log(isOpen);
    this.isSidebarOpen = isOpen;

    const contentWrapper = document.querySelector('.configuration-container');
    const topbar = document.querySelector('.layout-topbar');

    if (this.isSidebarOpen) {
      contentWrapper?.classList.add('shifted');
      topbar?.classList.add('shifted');
    } else {
      contentWrapper?.classList.remove('shifted');
      topbar?.classList.remove('shifted');
    }
  }
}