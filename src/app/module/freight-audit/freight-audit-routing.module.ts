import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FreightAuditComponent } from './freight-audit.component';

const routes: Routes = [{ path: '', component: FreightAuditComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FreightAuditRoutingModule { }
