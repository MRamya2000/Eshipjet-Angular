import { Component, Input, OnInit } from '@angular/core';
import { SharedPdfService } from '../shared-pdf.service';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-view.component.html',
  styleUrls: ['./pdf-view.component.scss'],
  template: `
  <iframe 
    *ngIf="src"
    [src]="src" 
    style="width: 100%; height: 100%; border: none;">
  </iframe>
`,
})
export class PdfViewerComponent {
  @Input() src: any | null = null;
}