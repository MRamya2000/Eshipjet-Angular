import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HealthcheckRoutingModule } from './healthcheck-routing.module';
import { HealthcheckComponent } from './healthcheck.component';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { PrimeIcons } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SidebarModule } from 'primeng/sidebar';


@NgModule({
  declarations: [
    HealthcheckComponent
  ],
  imports: [
    CommonModule,
    DropdownModule,
    ReactiveFormsModule,
    FormsModule,
    TableModule,
    PaginatorModule,
    HealthcheckRoutingModule,
    ButtonModule,
    DialogModule,
    SidebarModule
  ]
})
export class HealthcheckModule { }
