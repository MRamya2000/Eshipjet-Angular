import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { WarningPopupComponent } from "../popup/warning-popup/warning-popup.component";
import { DialogModule } from "primeng/dialog";
import { AppTopBarComponent } from "../app-top-bar/app-top-bar.component";
import { AppConfigComponent } from "../app-config/app-config.component";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { OverlayModule } from "primeng/overlay";
import { OverlayPanelModule } from "primeng/overlaypanel";
import { DropdownModule } from "primeng/dropdown";
import { PanelMenuModule } from "primeng/panelmenu";
import { ButtonModule } from "primeng/button";
import { ImageCropperModule } from "../image-cropper/image-cropper.module";
import { FileUploadModule } from 'primeng/fileupload';
import { CustomPdfViewerComponent } from "./shared-label-view/shared-label-view.component";
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { CopilotPdfViewerComponent } from "./copilot-label-view/copilot-label-view.component";
import { Sidebar } from "primeng/sidebar";
import { SidebarModule } from "primeng/sidebar";
import { CardModule } from "primeng/card";

@NgModule({
  declarations: [WarningPopupComponent,AppTopBarComponent,CustomPdfViewerComponent, CopilotPdfViewerComponent],  // Declare it here
  imports: [CommonModule,DialogModule,FormsModule,ReactiveFormsModule,OverlayModule,OverlayPanelModule,DropdownModule,PanelMenuModule,ButtonModule,
    ImageCropperModule, FileUploadModule,PdfViewerModule, SidebarModule, CardModule,
  ],  // Import CommonModule to use ngIf, etc.
  exports: [WarningPopupComponent,AppTopBarComponent,CustomPdfViewerComponent, CopilotPdfViewerComponent]  // Export it so other modules can use it
})
export class SharedModule { }
