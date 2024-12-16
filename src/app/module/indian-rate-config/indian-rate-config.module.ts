import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IndianRateConfigRoutingModule } from './indian-rate-config-routing.module';
import { IndianRateConfigComponent } from './indian-rate-config.component';
import { RouterModule } from '@angular/router';
import { UploadComponent } from './upload/upload.component';
import { ViewComponent } from './view/view.component';


@NgModule({
  declarations: [
    IndianRateConfigComponent,
    UploadComponent,
    ViewComponent
  ],
  imports: [
    CommonModule,
    RouterModule ,
    IndianRateConfigRoutingModule,
    
  ]
})
export class IndianRateConfigModule { }
