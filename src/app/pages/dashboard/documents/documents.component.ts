import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { saveAs } from 'file-saver-es';
import { StorageService } from 'src/app/services/storage.service';
import { SharedPdfService } from 'src/app/shared/shared-pdf.service';


@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.scss'
})
export class DocumentsComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer,private storageService: StorageService,private sharedPdfService: SharedPdfService){}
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
     this.mapSplitBtn();
     
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['shipment'] && this.shipment) {
      this.shippingDocuments = this.shipment.shippingDocuments;    
     this.mapSplitBtn();
    }
    if (changes['refreshFlag'] && changes['refreshFlag'].previousValue!=null) {
      this.shippingDocuments=[]
    }
  } 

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


downloadDocument(encodedLabel: string, description: string, docType: string) {
  const mimeType = docType === 'PDF' ? 'application/pdf' : 'image/png';
  const blob = this.b64toBlob(encodedLabel, mimeType);
  saveAs(blob, `${description}.${docType.toLowerCase()}`); // Use file extension based on docType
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

printDocument(encodedDocument: string, docType: string) {
  if (docType === 'PDF') {
    // Open PDF in a new tab
    const pdfWindow = window.open("");

    if (pdfWindow) {
      pdfWindow.document.open();
      pdfWindow.document.write(`
        <html>
          <head>
            <title>Print PDF</title>
          </head>
          <body>
            <iframe id="pdfIframe" width='100%' height='100%' src='data:application/pdf;base64,${encodedDocument}' style="border: none;"></iframe>
            
          </body>
        </html>
      `);
      pdfWindow.document.close();
      pdfWindow.focus();
    }
  } else if (docType === 'PNG' || docType === 'GIF') {
    // Show a message indicating that printing is not supported for images
    const imageWindow = window.open("");

    if (imageWindow) {
      imageWindow.document.open();
      imageWindow.document.write(`
        <html>
          <head>
            <title>Print Image</title>
          </head>
          <body style="text-align: center;">
            <img src="data:image/png;base64,${encodedDocument}" style="width: 100%; height:800px;" />
            <script>
              window.onload = function() {
                window.print(); // Trigger the print dialog
              };
            </script>
          </body>
        </html>
      `);
      imageWindow.document.close();
      imageWindow.focus();
    }
  } else {
    console.warn("Unsupported document type for printing");
  }
}

generateItems = (product) => {
  // this.cdr.detectChanges();
  return [
    
    {
      label: 'Download',
      command: () => {
        this.downloadDocument(product.encodedLabel, product.description, product.docType);
      },
    },
    {
      label: 'Print',
      command: () => {
        this.printDocument(product.encodedLabel, product.docType);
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
