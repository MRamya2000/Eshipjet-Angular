import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EusersinterfaceRoutingModule } from './eusersinterface-routing.module';
import { EDashboardComponent } from './e-dashboard/e-dashboard.component';
import { EloginComponent } from './elogin/elogin.component';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { EusersinterfaceComponent } from './euserinterface.component';
import { InputText, InputTextModule } from 'primeng/inputtext';
import { ConfigurationComponent } from './configuration/configuration.component';
import { DropdownModule } from 'primeng/dropdown';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    EusersinterfaceComponent,
    EDashboardComponent,
    EloginComponent,
    ConfigurationComponent,
    ],
  imports: [
    CommonModule,
    InputTextModule,
    EusersinterfaceRoutingModule,
    DialogModule,
    FormsModule,
    SharedModule,
    DropdownModule
  ]
})
export class EusersinterfaceModule { }
