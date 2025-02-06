import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FreightQuoteOrderComponent } from './freight-quote-order.component';

const routes: Routes = [{ path: '', component: FreightQuoteOrderComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FreightQuoteOrderRoutingModule { }
