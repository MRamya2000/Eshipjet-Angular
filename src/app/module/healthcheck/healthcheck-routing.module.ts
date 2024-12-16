import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HealthcheckComponent } from './healthcheck.component';

const routes: Routes = [
  { path: '', component: HealthcheckComponent },
  { path: '', redirectTo: '/healthcheck', pathMatch: 'full' },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HealthcheckRoutingModule { }
