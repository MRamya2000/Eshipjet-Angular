import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { PdfViewerComponent } from 'ng2-pdf-viewer';
import { SharedPdfService } from '../shared-pdf.service';
import { ActivatedRoute } from '@angular/router';
import { PDFDocumentProxy } from 'ng2-pdf-viewer';

@Component({
  selector: 'shared-label-view',
  templateUrl: './shared-label-view.component.html',
  styleUrls: ['./shared-label-view.component.scss'],
})
export class CustomPdfViewerComponent implements OnInit {
  @Input() src: any | null = null;
  @Input() type: any | null = null;

  @ViewChild(PdfViewerComponent) private pdfComponent: PdfViewerComponent;
  private pdf: PDFDocumentProxy;

  previewUrl: string = '';
  isPdfDialogVisible: boolean = false;
  isLoading: boolean = false;
  zoomLevel: number = 1;
  currentPage: number = 1;
  totalPages: number = 0;
  searchQuery: string = '';
  isPdf: boolean = false;
  isImage: boolean = false;
  showToolbar: boolean = true;
  isPdfLoaded = false;
phL: any;
phW: any;
phH: any;
phWe: any;
base64Image: any;
  constructor(private activatedRoute: ActivatedRoute,private sharedPdfService : SharedPdfService) {}

  ngOnInit(): void {
    console.log("previewUrl", this.previewUrl);
    // Check the current URL and hide the toolbar if it matches the condition
    const currentUrl = this.activatedRoute.snapshot.url.join('/');
    console.log('Current URL:', currentUrl);

    if (currentUrl === 'shiprequestmodal') {
     //  console.log('Hiding toolbar for this URL');
      this.showToolbar = false;
    }
  }
  ngAfterViewInit():void{
    this.isLoading = false;
  }
  onLoaded(pdf: PDFDocumentProxy) {
    this.pdf = pdf;
    this.isPdfLoaded = true;
  }
  ngOnChanges(changes: SimpleChanges): void {
   //  console.log('ngOnChanges triggered:', changes);
    if (changes['src'] && this.src) {
      const fileExtension = this.getFileExtension(this.src);
     //  console.log('File extension detected:', fileExtension);

      if (fileExtension === 'pdf') {
       //  console.log('Handling PDF file');
        if (this.isBase64(this.src)) {
         //  console.log('Source is base64 encoded');
          this.previewUrl = this.src;
          this.isPdfDialogVisible = true;
        } else {
         //  console.log('Source is a URL, fetching document');
          this.fetchDocuments();
        }
      } else if (fileExtension === 'png' || fileExtension === 'gif') {
       //  console.log('Handling PNG file');
        if (this.isBase64(this.src)) {
         //  console.log('Source is base64 encoded');
          this.previewUrl = this.src;
          this.isPdfDialogVisible = true;
        } else {
         //  console.log('Source is a URL, fetching document');
          this.fetchDocuments();
        }
      } else {
        this.previewUrl = this.src;
        this.isPdfDialogVisible = true;      }
    }
  }

  // Helper to get the file extension
  getFileExtension(fileName: string): string {
   //  console.log('Extracting file extension from:', fileName);
    const extension = fileName.split('.').pop();
    return extension ? extension.toLowerCase() : '';
  }

  // Helper function to check if a string is base64
  isBase64(str: string): boolean {
   //  console.log('Checking if string is base64:', str);
    const base64Regex = /^data:(.+?);base64,/; // Basic base64 detection for data URLs
    const isBase64 = base64Regex.test(str);
   //  console.log('Is base64:', isBase64);
    return isBase64;
  }

  // // Fetch documents for URL-based src
  // fetchDocuments(): void {
  //  //  console.log('Fetching document...');
  //   this.isLoading = true;
  //   console.log(this.src);

  //   const baseUrl = this.sharedPdfService.getBaseUrl();
  //   console.log(baseUrl);

  //   this.previewUrl = `${baseUrl}${this.src}`;
  //  //  console.log('Preview URL set to:', this.previewUrl);
  //   this.isPdfDialogVisible = true;
  // }
  fetchDocuments(): void {
    this.isLoading = true;
    console.log('Source URL:', this.src);
  
    const baseUrl = this.sharedPdfService.getBaseUrl();
    console.log('Base URL:', baseUrl);
  
    // Check if `this.src` is already an absolute URL
    const isAbsoluteUrl = this.src.startsWith('http://') || this.src.startsWith('https://');
  
    // If it's an absolute URL, use it directly; otherwise, append the base URL
    this.previewUrl = isAbsoluteUrl ? this.src : `${baseUrl}${this.src}`;
    console.log('Preview URL set to:', this.previewUrl);
  
    this.isPdfDialogVisible = true;
  }
  

  onPdfLoaded(pdf: any): void {
   //  console.log('PDF loaded:', pdf);
    this.isLoading = false;
    this.totalPages = pdf.numPages;
    this.pdf = pdf;

   //  console.log('Total pages in PDF:', this.totalPages);
  }

  onSearchQueryChange(): void {
   //  console.log('Search query changed:', this.searchQuery);
    if (this.searchQuery.trim()) {
      this.search(this.searchQuery);
    }
  }

  search(stringToSearch: string) {
   //  console.log('Searching for string:', stringToSearch);
    this.pdfComponent.eventBus.dispatch('find', {
      query: stringToSearch,
      type: 'again',
      caseSensitive: false,
      findPrevious: undefined,
      highlightAll: true,
      phraseSearch: true,
    });
  }

  zoomIn(): void {
   //  console.log('Zooming in...');
    this.zoomLevel += 0.1;
   //  console.log('Zoom level:', this.zoomLevel);
  }

  zoomOut(): void {
    if (this.zoomLevel > 0.1) {
     //  console.log('Zooming out...');
      this.zoomLevel -= 0.1;
     //  console.log('Zoom level:', this.zoomLevel);
    }
  }

  resetZoom(): void {
   //  console.log('Resetting zoom...');
    this.zoomLevel = 1;
   //  console.log('Zoom level reset to:', this.zoomLevel);
  }

  previousPage() {
   //  console.log('Navigating to previous page...');
    if (this.currentPage > 1) {
      this.currentPage--;
     //  console.log('Current page:', this.currentPage);
    }
  }

  nextPage() {
   //  console.log('Navigating to next page...');
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
     //  console.log('Current page:', this.currentPage);
    }
  }
  downloadPdf(pdfUrl: string): void {
    const isBase64 = pdfUrl.startsWith('data:application/pdf;base64,');
    
    if (isBase64) {
      // Convert Base64 to Blob for download
      const byteCharacters = atob(pdfUrl.split(',')[1]);
      const byteNumbers = new Array(byteCharacters.length).fill(0).map((_, i) => byteCharacters.charCodeAt(i));
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);
  
      // Create a temporary link and trigger download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'document.pdf';
      link.click();
      URL.revokeObjectURL(blobUrl); // Clean up
    } else {
      // Handle direct URL download
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = pdfUrl.split('/').pop() || 'document.pdf'; // Extract filename or default to 'document.pdf'
      link.click();
    }
  }

  printPdf() {
    this.pdf.getData().then((u8) => {
        let blob = new Blob([u8.buffer], {
            type: 'application/pdf'
        });

        const blobUrl = window.URL.createObjectURL((blob));
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = blobUrl;
        document.body.appendChild(iframe);
        iframe.contentWindow.print();
    });
  }
}
