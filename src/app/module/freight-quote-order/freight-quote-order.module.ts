import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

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
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { DialogModule } from 'primeng/dialog';
import { AccordionModule } from 'primeng/accordion';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { PanelModule } from 'primeng/panel';
import { PanelMenuModule } from 'primeng/panelmenu';
import { FreightFeedbackModule } from '../freight-feedback/freight-feedback.module';
import { SidebarModule } from 'primeng/sidebar';
import { InputTextModule } from 'primeng/inputtext';
import { FreightQuoteOrderComponent } from './freight-quote-order.component';
import { FreightQuoteOrderRoutingModule } from './freight-quote-order-routing.module';


@NgModule({
  declarations: [
    FreightQuoteOrderComponent,
  ],
  imports: [
    CommonModule,
    ChartModule,
    FreightQuoteOrderRoutingModule,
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
    FreightFeedbackModule,
    SidebarModule,
    InputTextModule
  ]
})
export class FreightQuoteOrderModule { }
