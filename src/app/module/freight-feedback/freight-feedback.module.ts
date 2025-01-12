import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FreightFeedbackRoutingModule } from './freight-feedback-routing.module';
import { FreightFeedbackComponent } from './freight-feedback.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';


@NgModule({
  declarations: [
    FreightFeedbackComponent
  ],
  imports: [
    CommonModule,
    DropdownModule,
    InputTextModule,
    ReactiveFormsModule,
    FormsModule,
    FreightFeedbackRoutingModule
  ]
})
export class FreightFeedbackModule { }
