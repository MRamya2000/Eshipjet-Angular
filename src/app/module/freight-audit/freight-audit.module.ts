import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FreightAuditRoutingModule } from './freight-audit-routing.module';
import { FreightAuditComponent } from './freight-audit.component';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { OverlayModule } from 'primeng/overlay';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { CheckboxModule } from 'primeng/checkbox';
import { SharedModule } from 'src/app/shared/shared.module';
import { NgChartsModule } from 'ng2-charts';
import { FreightAnalyticsComponent } from './freight-analytics/freight-analytics.component';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { DialogModule } from 'primeng/dialog';
import { AccordionModule } from 'primeng/accordion';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { PanelModule } from 'primeng/panel';
import { PanelMenuModule } from 'primeng/panelmenu';


@NgModule({
  declarations: [
    FreightAuditComponent,
    FreightAnalyticsComponent
  ],
  imports: [
    CommonModule,
    ChartModule,
    FreightAuditRoutingModule,
    TableModule,
    SharedModule,
    OverlayModule,
    OverlayPanelModule,
    DropdownModule,
    ReactiveFormsModule,
    CalendarModule,
    ToastModule,
    FormsModule,
    CheckboxModule,
    ChartModule,
    NgChartsModule,
    DynamicDialogModule,
    DialogModule,
    AccordionModule,
    AvatarModule,
    BadgeModule,
    
    
  ]
})
export class FreightAuditModule { }
