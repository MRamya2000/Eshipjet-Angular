import { Injectable } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { SharedPdfService } from '../shared/shared-pdf.service';


@Injectable({
  providedIn: 'root',
})
export class CopilotUtilityService {
  constructor(private sharedPdfService: SharedPdfService) {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.3.122/pdf.worker.js`;    
  }
  public reuse_info;
  public containerWidth: number = 0; 
  setContainerWidth(width: number): void {
    this.containerWidth = width;
  }
  public locationId;
  getCopilotColumns() {
    return [
      {
        header: 'Request ID',
        fieldName: 'details.HeaderInfo.DocumentNumber',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Created Date',
        fieldName: 'details.HeaderInfo.CreatedDate',
        fieldType: 'Date',
        editable: false,
        visible: true,
        datatype: 'date',
      },
      {
        header: 'Ship Date',
        fieldName: 'details.HeaderInfo.ShipDate',
        fieldType: 'Date',
        editable: false,
        visible: true,
        datatype: 'date',
      },
      {
        header: 'Shipment Type',
        fieldName: 'details.HeaderInfo.ShipmentType',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Carrier Name',
        fieldName: 'details.CarrierDetails.Carrier',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Service Level',
        fieldName: 'details.CarrierDetails.ServiceName',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Tracking Number',
        fieldName: 'details.Packages[0].TrackingNumber',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Status',
        fieldName: 'details.HeaderInfo.Status',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Ship To Company',
        fieldName: 'details.ShipTo.COMPANY',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Contact',
        fieldName: 'details.ShipTo.CONTACT',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },

      {
        header: 'Ship To Address Line 1',
        fieldName: 'details.ShipTo.ADDRESS_LINE1',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To City',
        fieldName: 'details.ShipTo.CITY',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To State',
        fieldName: 'details.ShipTo.STATE',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Country',
        fieldName: 'details.ShipTo.COUNTRY',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Zipcode',
        fieldName: 'details.ShipTo.ZIPCODE',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Phone',
        fieldName: 'details.ShipTo.PHONE',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Ship To Email',
        fieldName: 'details.ShipTo.EMAIL',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Requester Name',
        fieldName: 'details.HeaderInfo.CreatedUser',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Connected To',
        fieldName: 'details.HeaderInfo.FeederSystem',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Order Type',
        fieldName: 'details.HeaderInfo.DocumentType',
        fieldType: 'Textbox',
        editable: false,
        visible: false,
        datatype: 'string',
      },
      {
        header: 'Priority Level',
        fieldName: 'details.HeaderInfo.category',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'RF ID',
        fieldName: 'details.HeaderInfo.Rfid',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'string',
      },
      {
        header: 'Updated',
        fieldName: 'details.HeaderInfo.updated',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        datatype: 'boolean',
      },
    ];
  }
  getRateColumns(){
    return [
      {
        header: 'Carrier',
        fieldName: 'Carrier',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        dataType: 'string',
      },
      {
        header: 'Service Name',
        fieldName: 'serviceName',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        dataType: 'string',
      },
      {
        header: 'Published Rate',
        fieldName: 'publishedFreight',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        dataType: 'number',
      },
      {
        header: 'Discount Rate',
        fieldName: 'discountFreight',
        fieldType: 'Textbox',
        editable: false,
        visible: true,
        dataType: 'number',
      },
      {
        header: 'Estimated Arrival',
        fieldName: 'expectedDeliveryDate',
        fieldType: 'Date',
        editable: false,
        visible: true,
        dataType: 'date',
      },
      {
        header: 'In Days',
        fieldName: 'transitDays',
        fieldType: 'number',
        editable: false,
        visible: true,
        dataType: 'number',
      },
    
    ]
  }
  formatDateToMMDDYYYYWithDay(dateString: string): string {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    
    // Get the day name abbreviation (e.g., "Mon", "Tue")
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

    return `${month}/${day}/${year} ${dayName}`;
  }
  formatDateToMMDDYYYY(dateString: string): string {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    
    return `${month}/${day}/${year}`;
  }
  getTransitDays(expectedDeliveryDate: Date): number {
    const today = new Date();
    const expectedDate = new Date(expectedDeliveryDate);
    const timeDiff = expectedDate.getTime() - today.getTime(); // difference in milliseconds
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); // convert to days
    return dayDiff >= 0 ? dayDiff : 0; // return 0 if negative (past date)
  }
  calculateColumnWidths(data: any[]): { [key: string]: number } {
    
    const columnWidths: { [key: string]: number } = {};
    const keys = data.length > 0 ? Object.keys(data[0]) : [];

    keys.forEach((key) => {
      // Get the width of the header
      let maxWidth = this.getTextWidth(key);

      // Compare against each value in the column
      data.forEach((item) => {
        const value = item[key] ? item[key].toString() : '';
        maxWidth = Math.max(maxWidth, this.getTextWidth(value));
      });

      // Apply a minimum width (e.g., 50px for numeric columns like age)
      columnWidths[key] = Math.max(maxWidth + 20, 50); // Add padding of 20px
    });
    
    // Step 2: Adjust the first 4 columns to set their widths
    if (keys.length > 0) {
      const firstFourKeys = keys.slice(0, 4);
      this.containerWidth = this.containerWidth || (window.innerWidth * 0.47);

      // Calculate total width occupied by the first four columns based on their content
      let occupiedWidth = 0;
      firstFourKeys.forEach((key) => {
          occupiedWidth += columnWidths[key];
      });

      // Calculate the remaining width for the fifth column
      // const remainingWidth = Math.max(this.containerWidth - occupiedWidth, 150);

      // // Ensure the fifth column takes up the remaining width or maintains a minimum width
      // if (keys.length > 4) {
      //     const fifthKey = keys[4];
      //     const contentBasedWidth = columnWidths[fifthKey];
      //     const remainingWidth = Math.max(this.containerWidth - occupiedWidth, 50);
      //     columnWidths[fifthKey] = remainingWidth;
      //     // Ensure the fifth column uses the maximum of its content width or remaining width
      //     columnWidths[fifthKey] = Math.max(contentBasedWidth, remainingWidth);
      // }
    }
    
    return columnWidths;
  }
//   calculateColumnWidths(transformedData: any[], columns: any[]): { [key: string]: number } {
//     const columnWidths: { [key: string]: number } = {};

//     columns.forEach((column) => {
//         const header = column.header;
//         let maxWidth = this.getTextWidth(header) + 50; // Start with the header width + padding

//         transformedData.forEach((row) => {
//             const value = row[header] ? row[header].toString() : ''; // Access value using header key
//             const valueWidth = this.getTextWidth(value) + 50; // Add padding
//             maxWidth = Math.max(maxWidth, valueWidth);
//         });

//         columnWidths[header] = Math.max(maxWidth, 100); // Ensure a minimum width of 50px
//     });

//     return columnWidths;
// }
  async convertPdfToImages(doc: string): Promise<string[]> {
    const images: string[] = [];
    let base64Pdf: string;
    await this.convertPdfToBase64(doc).then((data) => {
      base64Pdf = data;
    })
    const pdfData = atob(base64Pdf);
    const pdfBuffer = new Uint8Array(pdfData.length);

    for (let i = 0; i < pdfData.length; i++) {
      pdfBuffer[i] = pdfData.charCodeAt(i);
    }

    const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: context, viewport }).promise;
      const imgDataUrl = canvas.toDataURL('image/png');
      images.push(imgDataUrl);
    }

    return images;
  }

  async convertPdfToBase64(doc): Promise<any> {
    try {
      // const baseUrl = this.sharedPdfService.getBaseUrl();
      // let url = `${baseUrl}${doc}`;
      let url = doc;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch PDF');
      }
      const arrayBuffer = await response.arrayBuffer();  // Get PDF as ArrayBuffer
      const base64String = this.arrayBufferToBase64(arrayBuffer);  // Convert to Base64 string
      return base64String;
    } catch (error) {
      console.error('Error:', error);
    }
  }
  arrayBufferToBase64(buffer) {
    const byteArray = new Uint8Array(buffer);
    let binaryString = '';
    
    // Process the buffer in chunks to avoid stack overflow
    for (let i = 0; i < byteArray.length; i++) {
      binaryString += String.fromCharCode(byteArray[i]);
    }
  
    // Return Base64 encoded string
    return window.btoa(binaryString);
  }

  // Helper function to check if a string is base64
  isBase64(str: string): boolean {
    //  console.log('Checking if string is base64:', str);
    const base64Regex = /^data:(.+?);base64,/; // Basic base64 detection for data URLs
    const isBase64 = base64Regex.test(str);
    //  console.log('Is base64:', isBase64);
    return isBase64;
  }

  private getTextWidth(text: string, fontSizeRem: number = 1, fontFamily: string = 'Inter'): number {
    const fontSizePx = fontSizeRem * 16;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (context) {
      context.font = `${fontSizePx}px ${fontFamily}`;
      const metrics = context.measureText(text);
      return metrics.width;
    }
    return 0;
  }

  public getNestedValue(item: any, path: string): any {
    return path.split('.').reduce((acc, part) => {
      if (acc === undefined || acc === null) return undefined;
      const match = part.match(/(\w+)\[(\d+)\]/);
      if (match) {
        const arrayName = match[1];
        const index = parseInt(match[2], 10);
        return acc[arrayName] ? acc[arrayName][index] : undefined;
      } else {
        return acc[part];
      }
    }, item);
  }
  public buildDataArray = (data: any[], copilotUtilityService: CopilotUtilityService) => {
    const columns = copilotUtilityService.getCopilotColumns();
  
    // Array to store the final transformed data
    const transformedData = data.map(item => {
      // Build each row based on the defined columns
      const row = {};
      columns.forEach(column => {
        let fieldValue = copilotUtilityService.getNestedValue(item, column.fieldName);
  
        // If the field type is 'Date', format the date to 'MM/dd/yyyy'
        if (column.fieldType === 'Date' && fieldValue) {
          const date = new Date(fieldValue);
          fieldValue = isNaN(date.getTime()) ? fieldValue : date.toLocaleDateString('en-US');
        }
  
        row[column.header] = fieldValue;
      });
  
      return row;
    });
  
    return transformedData;
  };

  public GetStatusPayload = (selectedCarrier: string) => {
    let payload: any;
    if(selectedCarrier === 'ups'){
        payload = {
            "CarrierDetails": {
                "Carrier": "UPS",
                "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
                "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
                "Reference1": "xyz"
            },
            "Packages": [
                {
                    "TrackingNumber": "1Z6825920390871345"
                }
            ]
        }
    }
    else if(selectedCarrier === 'fedex'){

        payload={
            "CarrierDetails": {
                "Carrier": "FEDEX",
                "UserId": "l74268712d9cbc46c6a246002dd196cd34",
                "Password": "2d6a0bbce81448ea9a24f669a01e1ec9",
                "Reference1": "xyz"
            },
            "Packages": [
                {
                    "TrackingNumber": "1234567890"
                }
            ]
        }
    }
    return payload;
  };

  // Loading PDF to canvas 
  // async loadPdfToCanvas(pdfUrl: string, canvas: HTMLCanvasElement): Promise<void> {
  //   try {
  //     // Fetch the PDF
  //     const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
  //     const page = await pdf.getPage(1);

  //     // Get viewport and adjust for canvas size
  //     const viewport = page.getViewport({ scale: 1 });
  //     const context = canvas.getContext('2d');
  //     if (context) {
  //       canvas.height = viewport.height;
  //       canvas.width = viewport.width;

  //       // Render the page
  //       const renderContext = {
  //         canvasContext: context,
  //         viewport: viewport
  //       };
  //       await page.render(renderContext).promise;
  //     }
  //   } catch (error) {
  //     console.error('Error loading PDF:', error);
  //   }
  // }

  // downloadPdf(pdfUrl: string, filename: string = 'document.pdf'): void {
  //   const link = document.createElement('a');
  //   link.href = pdfUrl;
  //   link.download = filename;
  //   link.click();
  // }


}