import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FreightFeedbackComponent } from './freight-feedback.component';

const routes: Routes = [{ path: '', component: FreightFeedbackComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FreightFeedbackRoutingModule { }
