import { Component, Input, SimpleChanges } from '@angular/core';
import { SharedPdfService } from '../shared-pdf.service';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-view.component.html',
  styleUrls: ['./pdf-view.component.scss']
})
export class PdfViewerComponent {
  @Input() src: any | null = null;
  previewUrl: string = '';
  isPdfDialogVisible: boolean = false;
  isLoading: boolean = false;  // To control loader visibility

  constructor(private sharedPdfService: SharedPdfService) {}
  ngOnChanges(changes: SimpleChanges): void {
    // If the input source (src) changes, refetch the document
    if (changes['src'] && this.src) {
      this.fetchDocuments();
    }
  }

  fetchDocuments(): void {
    console.log('Fetching document from URL:', this.src);

    // Show the loader before fetching the document
    this.isLoading = true;

    // Get the configured base URL from the service
    const baseUrl = this.sharedPdfService.getBaseUrl();
    this.previewUrl = `${baseUrl}${this.src}`;  // Concatenate the base URL with the file name
    
    console.log(this.previewUrl);  // For debugging

    // Show the PDF dialog
    this.isPdfDialogVisible = true;
  }

  onPdfLoaded(): void {
    // Hide the loader once the PDF is loaded
    this.isLoading = false;
  }
}
