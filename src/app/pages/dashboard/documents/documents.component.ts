import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { saveAs } from 'file-saver-es';
import { StorageService } from 'src/app/services/storage.service';
import { SharedPdfService } from 'src/app/shared/shared-pdf.service';
import * as pdfjsLib from 'pdfjs-dist';
import * as PDFJS from 'pdfjs-dist';
import { NgxGalleryImage, NgxGalleryOptions } from '@kolkov/ngx-gallery';
import { PrintserviceService } from 'src/app/shared/printservice.service';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.scss'
})
export class DocumentsComponent implements OnInit {
phL: any;
phW: any;
phH: any;
phWe: any;
base64Image: any;
  constructor(private sanitizer: DomSanitizer,private storageService: StorageService,private sharedPdfService: SharedPdfService,private printService : PrintserviceService
    


  ){
        pdfjsLib.GlobalWorkerOptions.workerSrc =  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.3.122/pdf.worker.js`;

  }
  actionOptions: any[] = [
    { label: 'Preview', value: 'preview', icon: 'pi pi-eye' },
    { label: 'Download', value: 'download', icon: 'pi pi-download' }
  ];
  @Input() shipment!: any;
  @Input() refreshFlag: boolean = false;
  // pdfUrl : any;
  shippingDocuments:any[] = [];
  ngOnInit(): void {
   
    const data:any = this.storageService.getItem('shipmentData');
    if(data)
    {
     this.shippingDocuments = data.shippingDocuments;
     if(this.shipment.HeaderInfo.DocumentType === "Freight Quote Order")
     {
      let docs =  {
        "docProvider": "EshipJet",
        "contentType": "Bill of Lading",
        "copiesToPrint": 1,
        "docName": "1ZXXXXXXXXXXXXXXXX_20250123_152527593Z_PL.pdf",
        "encodedLabel": "",
        "docType": "PDF"
    }
       this.shippingDocuments.push(docs)
     }
     this.mapSplitBtn();
     
    }
  }
  items : any = [];
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['shipment'] && this.shipment) {
      let labelsArray = [];
      let packageImagesArray = [];
  
      // Initialize shippingDocuments from shipment
      this.shippingDocuments = this.shipment.shippingDocuments || [];
  
      // Add Bill of Lading if applicable
      if (this.shipment.HeaderInfo?.DocumentType === "Freight Quote Order") {
        this.shippingDocuments.push({
          docProvider: "EshipJet",
          contentType: "Bill of Lading",
          copiesToPrint: 1,
          docName: "1ZXXXXXXXXXXXXXXXX_20250123_152527593Z_PL.pdf",
          encodedLabel: "",
          docType: "PDF"
        });
      }
  
      const packages = this.shipment.Packages || [];
     
      // Separate labels
     
  
      // Separate package images
      packages.forEach((pkg, index) => {
        const imageUrl = pkg?.Image;
        const dimensionString = pkg?.Dimension;
        const weight = pkg?.Weight;
  
        if (imageUrl && dimensionString) {
          const dimensions = dimensionString.split('X').map(dim => Number(dim.trim()));
          if (dimensions.length === 3 && dimensions.every(dim => !isNaN(dim))) {
            const [length, width, height] = dimensions;
  
            packageImagesArray.push({
              docProvider: "EshipJet",
              contentType: `Package Image ${index + 1}`,
              copiesToPrint: 1,
              length,
              width,
              height,
              weight,
              docName: imageUrl,
              encodedLabel: "",
              docType: "PDF",
              imageUrl
            });
          }
        }
      });
      const labelsArrayLenght = this.shippingDocuments.filter(doc => doc.contentType === "Label");
      if (labelsArrayLenght.length > 1) {
        this.shippingDocuments.forEach(doc => {
          if (doc.contentType === "Label") {
            labelsArray.push(doc);
          }
        })
        if (labelsArray.length) {
          this.shippingDocuments.push({
            docProvider: labelsArray?.[0]?.docProvider,
            contentType: "Carrier Labels",
            docType: "PNG",
            labels: labelsArray,
            buttonItem: [
              { label: "Download" },
              { label: "Print" }
            ]
          });
        }
    
        // Process only if there are more than 1 label documents
        this.shippingDocuments = this.shippingDocuments.filter(doc => doc.contentType !== "Label");
        console.log("Processing multiple labels:", labelsArray);
      }
      // Remove individual labels before pushing grouped object
  
      // Push combined Labels and Package Images
   
      if (packageImagesArray.length) {
        this.shippingDocuments.push({
          docProvider: "EshipJet",
          contentType: "Package Images",
          docType: "PNG",
          images: packageImagesArray,
          buttonItem: [
            { label: "Download" },
            { label: "Print" }
          ]
        });
      }
  
      console.log("Updated shippingDocuments:", this.shippingDocuments);
      this.mapSplitBtn();
    }
  
    // Reset shippingDocuments if refreshFlag changes
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue != null) {
      this.shippingDocuments = [];
    }
  }
  
  
  displayPHDSolution : boolean = false;

  previewVisible: boolean = false;
  previewUrl: any;
  encodedLabel :any;
  isPdf: boolean = false; // Property to determine the document type

contentType :any;
currentIndex = 0;  // Initialize the active index

onImageChange(index: any) {
  console.log(index);
  this.currentIndex = index.index;
}

galleryOptions: NgxGalleryOptions[] = [
  {
    width: '200px',
    height: '200px',
    imageArrows: true,   // Ensure navigation arrows are enabled
    previewArrows: true, // Enable arrows in preview mode
    arrowPrevIcon: "fa fa-chevron-left", // Custom previous icon (FontAwesome)
    arrowNextIcon: "fa fa-chevron-right", // Custom next icon (FontAwesome)
    thumbnails: false,  // ✅ This disables thumbnails
  }
];
multiImage : boolean = false;
// Gallery images
galleryImages: NgxGalleryImage[] = [];

populateGalleryImages() {
  this.galleryImages = this.response.labels.map(label => ({
    small: label.docName,  // Use the small image URL
    medium: label.docName, // Use the medium image URL
    big: label.docName     // Use the large image URL
  }));
  this.multiImage = true;
}
 /**
   * Preview the document based on type.
   * @param encodedDocument Base64-encoded document content.
   * @param docType The type of the document (PDF, PNG, etc.).
   * @param contentType Additional content type metadata.
   */
  phdSolutionPopup : any = [];
 previewDocument(product: any): void {
  console.log(product);
 
  if(product.labels && product.labels.length > 1)
  {
    this.response = product;
    this.populateGalleryImages();
    console.log(product?.labels?.docname);
    this.response = product;
    return;
  }
  const docLabel = product.docType === 'PDF' ? product.docLabel : product.encodedLabel;
  const docType = product.docType;
  const contentType = product.contentType;
  const encodedLabel =  product.encodedLabel;
  const docName =  product.docName;


  if(contentType.includes("Package Image")) {
    console.log("Product", product);
    this.phdSolutionPopup = product.images;
    this.displayPHDSolution = true;
    return;
  }
  
  this.contentType = contentType;

  if (docType === 'PDF') {
    this.handlePdfDocument(encodedLabel, docLabel, contentType,docName);
  } else if (['PNG', 'GIF', 'JPG'].includes(docType)) {
    this.handleImageDocument(docName, contentType,encodedLabel);
  } else {
    console.error('Unsupported document type:', docType);
  }
}
prevImage() {
  if (this.currentIndex > 0) {
    this.currentIndex--;
  }
}

nextImage() {
  if (this.currentIndex < this.phdSolutionPopup.length - 1) {
    this.currentIndex++;
  }
}
private handlePdfDocument(encodedLabel: any, docLabel: any, contentType: any,docName) {
  if (docName) {
    this.previewUrl = docName;
   // this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(docName);
  } else {
    this.previewUrl = `data:${contentType};base64,${encodedLabel}`;
  }
  this.isImageDialogVisible = true;
}

private handleImageDocument(docName: string, contentType: string,encodedLabel) {
  if (docName) {
    this.previewUrl = docName;
  } else {
    this.previewUrl = `data:${contentType};base64,${encodedLabel}`;
  }
  this.isImageDialogVisible = true;
}

type : any;
// downloadDocument(encodedLabel: string, description: string, docType: string) {
//   const mimeType = docType === 'PDF' ? 'application/pdf' : 'image/png';
//   const blob = this.b64toBlob(encodedLabel, mimeType);
//   saveAs(blob, `${description}.${docType.toLowerCase()}`); // Use file extension based on docType
// }
downloadDocument(pdfUrl: any): void {
  console.log(pdfUrl);
  const baseUrl = this.sharedPdfService.getBaseUrl();
  let finalUrl =  `${baseUrl}${pdfUrl.docName}`
  const isBase64 = finalUrl.startsWith('data:application/pdf;base64,');
  
  if (isBase64) {
    // Convert Base64 to Blob for download
    const byteCharacters = atob(finalUrl.split(',')[1]);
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
    link.href = finalUrl;
    link.download = finalUrl.split('/').pop() || 'document.pdf'; // Extract filename or default to 'document.pdf'
    link.click();
  }
}
b64toBlob(base64: string, contentType: string) {
  const sliceSize = 512;
  const byteCharacters = atob(base64);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: contentType });
}

showPreview(url: string, isPdf: boolean) {
  this.previewUrl = url;
  if (isPdf) {
    this.isPdfDialogVisible = true;
    this.isImageDialogVisible = false;
  } else {
    this.isImageDialogVisible = true;
    this.isPdfDialogVisible = false;
  }
}

onPdfDialogHide() {
  this.isPdfDialogVisible = false; // Close the PDF dialog
}

onImageDialogHide() {
  this.isImageDialogVisible = false; // Close the image dialog
  this.multiImage = false;
}
isPdfDialogVisible: boolean = false; // Controls the visibility of the PDF dialog
isImageDialogVisible: boolean = false; // Controls the visibility of the image dialog

printDocument() {
  // const pdfData = this.sharedPdfService.getPdfData();
}
DefaultPrinter : any;
loadPrinterFromLocalStorage(): void {
  this.DefaultPrinter = localStorage.getItem('defaultPrinter') || "";
  console.log("this.DefaultPrinter",this.DefaultPrinter);
  return  this.DefaultPrinter;
  // if (savedPrinterId) {
  //   // Find the printer that matches the saved deviceId
  //   this.DefaultPrinter = this.printers.find(printer => printer.deviceId === savedPrinterId) || null;
  // }
}
async printPDF(pdfUrlData) {
  console.log(pdfUrlData);
  if(pdfUrlData?.contentType === 'Label')
  {
    let getLabelURL = pdfUrlData?.docName;
    let printer = this.loadPrinterFromLocalStorage();
                let payload = {
                  "printerName": printer,    // The name of the printer (as listed by the system)
                  "fileUrl": getLabelURL, // The URL of the file to be printed    // Print type (e.g., "Normal", "Label", etc.)
                }            
                this.sendPrintRequest(payload);
                return;
  }
  const baseUrl = this.sharedPdfService.getBaseUrl();
  const isAbsoluteUrl = pdfUrlData.docName.startsWith('http://') || pdfUrlData.docName.startsWith('https://');
  
  // If it's an absolute URL, use it directly; otherwise, append the base URL
  let finalUrl = isAbsoluteUrl ? pdfUrlData.docName : `${baseUrl}${pdfUrlData.docName}`;
  const fileExtension = finalUrl.split('.').pop()?.toLowerCase();

  
  // Check if the file is PDF or an image
  if (fileExtension === 'pdf') {
    // If it's a PDF file, process it as before
    const pdfUrl = finalUrl;
    const pdf = await pdfjsLib.getDocument(pdfUrl).promise;

    // Create a canvas element to render the PDF pages
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (pdf.numPages > 0) {
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context!,
        viewport,
      }).promise;

      const imgData = canvas.toDataURL();
      const printWindow = window.open('', '_blank');

      // Write the image to the print window
      printWindow?.document.write(`<img src="${imgData}" onload="window.print()">`);
    }
  } else if (['png', 'jpg', 'jpeg', 'gif'].includes(fileExtension)) {
    const printWindow = window.open('', '_blank');
    // If it's an image (PNG, JPG, GIF, etc.), directly show it
    printWindow?.document.write(`
      <html>
        <head>
          <style>
            body, html {
              margin: 0;
              padding: 0;
              height: 100%;
              display: flex;
              justify-content: center;
              align-items: center;
              overflow: hidden;
            }
          </style>
        </head>
        <body>
          <img src="${finalUrl}" onload="window.print()">
        </body>
      </html>
    `);
  } else {
    console.error('Unsupported file format');
  }
}

sendPrintRequest(printData: any) {
  this.printService.printDocument(printData).subscribe(response => {
    console.log('Print job sent successfully:', response);
  }, error => {
    console.error('Error during print operation:', error);
  });
}




generateItems = (product) => {
  // this.cdr.detectChanges();
  return [
    
    {
      label: 'Download',
      command: () => {
        this.downloadDocument(product);
      },
    },
    {
      label: 'Print',
      command: () => {
        this.printPDF(product);
      },
    },
  ];
};

mapSplitBtn(){
  if(this.shippingDocuments){
    this.shippingDocuments.forEach((item)=>{
      item.buttonItem=this.generateItems(item)
     });
  }
}
response : any;
showModal = false;
  selectedLabel: any;

  // Open the modal and show the clicked image
  openModal(label: any) {
    this.selectedLabel = label;
    this.showModal = true;
  }

  // Download label
  downloadLabel(label: any) {
    const link = document.createElement('a');
    link.href = label.docName;
    link.download = label.docName.split('/').pop() || 'label.png';
    link.click();
  }

  // Print label (just example logic for now)
  printLabel(label: any) {
    const printWindow = window.open(label.docName, '_blank');
    if (printWindow) {
      printWindow.print();
    }
  }

}
