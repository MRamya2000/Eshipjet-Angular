import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FreightFeedbackRoutingModule } from './freight-feedback-routing.module';
import { FreightFeedbackComponent } from './freight-feedback.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { EditableRow, TableModule } from 'primeng/table';
import { RadioButtonModule } from 'primeng/radiobutton';
import { NumberInputDirective } from 'src/app/directive/number-input.directive';


@NgModule({
  declarations: [
    FreightFeedbackComponent, 
    // NumberInputDirective
  ],
  imports: [
    CommonModule,
    DropdownModule,
    InputTextModule,
    ReactiveFormsModule,
    FormsModule,
    FreightFeedbackRoutingModule,
    TableModule,
    RadioButtonModule
  ],
  exports: [
    FreightFeedbackComponent
  ]
})
export class FreightFeedbackModule { }
