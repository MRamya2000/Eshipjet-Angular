import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { saveAs } from 'file-saver-es';
import { StorageService } from 'src/app/services/storage.service';
import { SharedPdfService } from 'src/app/shared/shared-pdf.service';
import * as pdfjsLib from 'pdfjs-dist';
import * as PDFJS from 'pdfjs-dist';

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
  constructor(private sanitizer: DomSanitizer,private storageService: StorageService,private sharedPdfService: SharedPdfService,
    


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
      this.shippingDocuments = this.shipment.shippingDocuments || [];    
  
      if (this.shipment.HeaderInfo.DocumentType === "Freight Quote Order") {
        let docs = {
          "docProvider": "EshipJet",
          "contentType": "Bill of Lading",
          "copiesToPrint": 1,
          "docName": "1ZXXXXXXXXXXXXXXXX_20250123_152527593Z_PL.pdf",
          "encodedLabel": "",
          "docType": "PDF"
        };
        this.shippingDocuments.push(docs);
      }
  
      let packages = this.shipment.Packages || [];  
      let docsArray = [];
  
      packages.forEach((pkg, i) => { // 'i' is the index in the forEach loop
        if (pkg.Image && pkg.Dimension) { // Check if image and dimensions are available
          let dimensionString = pkg.Dimension; // Assuming Dimensions is a string like "LxWxH"
          let lengths: number, width: number, height: number;
      
          this.items.push(pkg.Image); // Add the image URL to the 'items' array
      
          if (dimensionString) {
            // Split the dimension string by 'X' and map the results to numbers
            [lengths, width, height] = dimensionString.split('X').map(dim => Number(dim.trim()));
            this.phL = lengths;
            this.phW = width;
            this.phH = height;
            this.phWe = pkg.Weight;
      
            // Ensure the dimensions are valid numbers
            if (isNaN(lengths) || isNaN(width) || isNaN(height)) {
              console.error('Invalid dimension format for package', pkg);
              return; // Skip this package if dimensions are invalid
            }
          }
      
          // Add the package image data to the docs array
          this.type = "PkgImage";  // Set the type if needed
          docsArray.push({
            "docProvider": "EshipJet",
            "contentType": `Package Image ${i + 1}`, // Add the index (i) to contentType
            "copiesToPrint": 1,
            "length": lengths,
            "width": width,
            "height": height,
            "weight": pkg.Weight,
            "docName": pkg.Image,
            "encodedLabel": "",
            "docType": "PDF",
            "imageUrl": pkg.Image
          });
        }
      });
      
      
      // Spread operator to push individual items from docsArray
      this.shippingDocuments.push(...docsArray); 
  
      this.mapSplitBtn();
    }
  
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


 /**
   * Preview the document based on type.
   * @param encodedDocument Base64-encoded document content.
   * @param docType The type of the document (PDF, PNG, etc.).
   * @param contentType Additional content type metadata.
   */
 previewDocument(product: any): void {
  const docLabel = product.docType === 'PDF' ? product.docLabel : product.encodedLabel;
  const docType = product.docType;
  const contentType = product.contentType;
  const encodedLabel =  product.encodedLabel;
  const docName =  product.docName;


  if(contentType.includes("Package Image")) {
    this.base64Image = docName;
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
}
isPdfDialogVisible: boolean = false; // Controls the visibility of the PDF dialog
isImageDialogVisible: boolean = false; // Controls the visibility of the image dialog

printDocument() {
  // const pdfData = this.sharedPdfService.getPdfData();
}

async printPDF(pdfUrlData) {
  console.log(pdfUrlData);
  const baseUrl = this.sharedPdfService.getBaseUrl();
  let finalUrl = `${baseUrl}${pdfUrlData.docName}`;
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

}
