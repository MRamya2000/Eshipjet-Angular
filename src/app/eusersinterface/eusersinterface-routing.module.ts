import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EDashboardComponent } from './e-dashboard/e-dashboard.component';
import { EloginComponent } from './elogin/elogin.component';
import { EusersinterfaceComponent } from './euserinterface.component';
import { ConfigurationComponent } from './configuration/configuration.component';
const routes: Routes = [
  // Redirect 'elogin' to 'login' without a component
  { path: 'elogin', redirectTo: '/elogin/login', pathMatch: 'full' },
  { path: 'login', component: EloginComponent },
  { path: 'configuration', component: ConfigurationComponent },
  { path: 'DashBoard', component: EDashboardComponent },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EusersinterfaceRoutingModule { }
