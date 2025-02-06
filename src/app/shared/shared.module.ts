import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { WarningPopupComponent } from "../popup/warning-popup/warning-popup.component";
import { DialogModule } from "primeng/dialog";
import { AppTopBarComponent } from "../app-top-bar/app-top-bar.component";
import { AppConfigComponent } from "../app-config/app-config.component";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { OverlayModule } from "primeng/overlay";
import { OverlayPanelModule } from "primeng/overlaypanel";
import { Dropdown, DropdownModule } from "primeng/dropdown";
import { PanelMenuModule } from "primeng/panelmenu";
import { Button, ButtonModule } from "primeng/button";
import { ImageCropperModule } from "../image-cropper/image-cropper.module";
import { FileUploadModule } from 'primeng/fileupload';
import { CustomPdfViewerComponent } from "./shared-label-view/shared-label-view.component";
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { CopilotPdfViewerComponent } from "./copilot-label-view/copilot-label-view.component";
import { Sidebar } from "primeng/sidebar";
import { SidebarModule } from "primeng/sidebar";
import { CardModule } from "primeng/card";
import { TranslatePipe } from "../common/pipes/translate.pipe";
import { ColConfigComponent } from "../col-config/col-config.component";
import { CalendarModule } from "primeng/calendar";
import { CheckboxModule } from "primeng/checkbox";
import { ConfigTableComponent } from "../config-table/config-table.component";
import { TableModule } from "primeng/table";
import { SplitButtonModule } from "primeng/splitbutton";
import { PaginatorModule } from "primeng/paginator";
import { PaginatorComponent } from "../paginator/paginator.component";
import { VisibleColumnsPipe } from "../visible-columns.pipe";
import { FreightAnalyticsComponent } from "../module/freight-audit/freight-analytics/freight-analytics.component";
import { ChartModule } from "primeng/chart";
import { InputSwitchModule } from 'primeng/inputswitch';


@NgModule({
  declarations: [WarningPopupComponent, AppTopBarComponent, CustomPdfViewerComponent, CopilotPdfViewerComponent, TranslatePipe, ColConfigComponent, ConfigTableComponent,PaginatorComponent,VisibleColumnsPipe],  // Declare it here
  imports: [CommonModule, DialogModule, FormsModule, ReactiveFormsModule, OverlayModule, OverlayPanelModule, DropdownModule, PanelMenuModule, ButtonModule,DialogModule,
    ImageCropperModule, FileUploadModule, PdfViewerModule, SidebarModule, CardModule, OverlayModule, CalendarModule, CheckboxModule,TableModule,SplitButtonModule,PaginatorModule,ChartModule, InputSwitchModule
  ],  // Import CommonModule to use ngIf, etc.
  exports: [WarningPopupComponent, AppTopBarComponent, CustomPdfViewerComponent, CopilotPdfViewerComponent, TranslatePipe, ColConfigComponent, ConfigTableComponent,PaginatorComponent,VisibleColumnsPipe]  // Export it so other modules can use it
})
export class SharedModule { }
