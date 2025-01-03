import { Component, Input, SimpleChanges, ViewChild } from '@angular/core';
import { PdfViewerComponent } from 'ng2-pdf-viewer';
import { SharedPdfService } from '../shared-pdf.service';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-view.component.html',
  styleUrls: ['./pdf-view.component.scss'],
})
export class CustomPdfViewerComponent {
  @Input() src: any | null = null;
  @ViewChild(PdfViewerComponent) private pdfComponent: PdfViewerComponent;

  previewUrl: string = '';
  isPdfDialogVisible: boolean = false;
  isLoading: boolean = false;
  zoomLevel: number = 1;
  currentPage: number = 1;
  totalPages: number = 0;
  searchQuery: string = '';

  constructor(private sharedPdfService: SharedPdfService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src'] && this.src) {
      if (this.isBase64(this.src)) {
        // If the src is base64, use it directly and skip the API call
        this.previewUrl = this.src;
        this.isPdfDialogVisible = true;
      } else {
        // If it's not base64, call fetchDocuments (API call)
        this.fetchDocuments();
      }
    }
  }
  
  // Helper function to check if a string is base64
  isBase64(str: string): boolean {
    const base64Regex = /^data:(.+?);base64,/; // Basic base64 detection for data URLs
    return base64Regex.test(str);
  }
  
  // The fetchDocuments method will now only be triggered for URL-based src, not base64.
  fetchDocuments(): void {
    this.isLoading = true;
    const baseUrl = this.sharedPdfService.getBaseUrl();
    this.previewUrl = `${baseUrl}${this.src}`;
    this.isPdfDialogVisible = true;
  }
  

  onPdfLoaded(pdf: any): void {
    this.isLoading = false;
    this.totalPages = pdf.numPages;
  }

  onSearchQueryChange(): void {
    if (this.searchQuery.trim()) {
      this.search(this.searchQuery);
    }
  }

  search(stringToSearch: string) {
    this.pdfComponent.eventBus.dispatch('find', {
      query: stringToSearch, type: 'again', caseSensitive: false, findPrevious: undefined, highlightAll: true, phraseSearch: true
    });
  }

  zoomIn(): void {
    this.zoomLevel += 0.1;
  }

  zoomOut(): void {
    if (this.zoomLevel > 0.1) {
      this.zoomLevel -= 0.1;
    }
  }

  resetZoom(): void {
    this.zoomLevel = 1;
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
}
