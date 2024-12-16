import { NgModule } from '@angular/core';

import { RateConfigRoutingModule } from './rate-config-routing.module';
import { IndianRateConfigComponent } from './indian-rate-config.component';
import { RouterModule } from '@angular/router';
import { UploadComponent } from './upload/upload.component';
import { ViewComponent } from './view/view.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';


@NgModule({
  declarations: [
    IndianRateConfigComponent,
    UploadComponent,
    ViewComponent
  ],
  imports: [
    CommonModule,
    RouterModule ,
    RateConfigRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class RateConfigModule { }
