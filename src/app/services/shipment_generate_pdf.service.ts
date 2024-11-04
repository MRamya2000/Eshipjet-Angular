import { Injectable } from '@angular/core';
import * as pdfMake from 'pdfmake/build/pdfMake';
import * as QRCode from 'qrcode';
import { DatePipe } from '@angular/common';
import { ShipNowService } from './ship-now/ship-now.service';




@Injectable({
  providedIn: 'root'
})
export class ShipmentGeneratePDFService {
  footerlenght: any = '';
  pdfserviceName: any = '';



  constructor(private datePipe: DatePipe,
    private shipNowService: ShipNowService,
  ) {}

  triggerMail(payload,email) {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    let emailValid = emailPattern.test(email)

    if (emailValid) {
      this.shipNowService.sendMail(payload).subscribe(
        {
          next: (response) => {

          },
          error: (err) => {

          },
        });
    }
  }


  async generatePDF(shipRequest, type) {
    try {
        const qrCodeUrl = await this.generateQRCode(
            shipRequest.HeaderInfo.DocumentNumber,
            shipRequest
        );

        const docDefinition = this.getDocDefinition(shipRequest, qrCodeUrl);

        // Create a Promise to handle the PDF generation
        const blob:any = await new Promise((resolve, reject) => {
            pdfMake.createPdf(docDefinition).getBlob((generatedBlob) => {
                if (generatedBlob) {
                    resolve(generatedBlob);
                } else {
                    reject(new Error('Failed to generate PDF Blob'));
                }
            });
        });

        if (type === 'shipmentform') {
            return blob; // Return the Blob for further use
        } else {
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank'); // Open the PDF in a new tab
        }
    } catch (error) {
        console.error('Error generating PDF:', error);
    }
}

   // Function to generate QR Code
   async generateQRCode(data: string, shipRequest): Promise<string> {
    return new Promise((resolve, reject) => {
      QRCode.toDataURL(data, { errorCorrectionLevel: 'H' }, (err, url) => {
        if (err) {
          console.error('Error generating QR Code', err);
          reject(err);
        } else {
          resolve(url);
        }
      });
    });
  }

  getDocDefinition(shipRequest, qrCodeUrl: string) {
    const formattedDate = this.datePipe.transform(
      shipRequest.HeaderInfo.ShipDate,
      'MM/dd/yyyy h:mm a'
    );

    if (shipRequest.Items.length < 4) {
      this.footerlenght = 70;
    } else {
      this.footerlenght = 40;
    }

    const totalWeight = this.getTotalUnitWeight(shipRequest);
    return {
      content: [
        // Header Section with the QR code and the red line
        {
          columns: [
            //{ text: 'JPMorgan Chase & Co.', style: 'header' },
            { text: shipRequest.Shipper.COMPANY, style: 'header' },
            {
              text: 'SHIP REQUEST FORM',
              //style: 'header',
              margin: [50, 0, 0, 0],
              alignment: 'left',
              fontSize: 18,
              bold: true,
              color: '#000084',
            },
          ],
        },
        // Adding a red horizontal line below the header
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 0,
              x2: 515, // Width of the page to span the entire width
              y2: 0,
              lineWidth: 1,
              lineColor: 'red',
            },
          ],
          margin: [0, 10, 0, 10], // Adds some margin around the line for spacing
        },
        // QR Code and Shipment Type Information side by side
        {
          columns: [
            {
              //width: 'auto',
              image: qrCodeUrl,
              width: 140,
              margin: [15, -10, 0, 0], // Margin around the Order ID box
              alignment: 'left',
            },
            {
              width: '*',
              table: {
                widths: ['auto', '*'],
                body: [
                  [{ text: 'Shipment Date' }, { text: formattedDate }],
                  [
                    { text: 'Shipment Type', margin: [0, 5, 0, 0] },
                    {
                      text: shipRequest.HeaderInfo.ShipmentType,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  [
                    { text: 'Shipment Category', margin: [0, 5, 0, 0] },
                    {
                      text: shipRequest.HeaderInfo.category,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  [
                    { text: 'Paid By', margin: [0, 5, 0, 0] },
                    { text: 'John', margin: [0, 5, 0, 0] },
                  ],
                  [
                    { text: 'Ship Method', margin: [0, 5, 0, 0] },
                    {
                      text: shipRequest.CarrierDetails.Carrier,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  [
                    { text: 'Service Name', margin: [0, 5, 0, 0] },
                    {
                      text: this.pdfserviceName,
                      margin: [0, 5, 0, 0],
                    },
                  ],
                  // [
                  //   { text: 'Dimensions', margin: [0, 5, 0, 0] },
                  //   { text: '40X50X60', margin: [0, 5, 0, 0] },
                  // ],
                  [
                    { text: 'Weight(lbs)', margin: [0, 5, 0, 0] },
                    { text: totalWeight, margin: [0, 5, 0, 0] },
                  ],
                  [
                    { text: 'Total Packages', margin: [0, 5, 0, 0] },
                    { text: shipRequest.Items.length, margin: [0, 5, 0, 0] },
                  ],
                ],
              },
              layout: 'noBorders',
              margin: [160, 0, 0, 0], // Adds spacing between the QR code and the text
            },
          ],
          margin: [0, 10, 0, 0], // Margin to add space between the QR code and the content
        },

        // Order ID in a Box
        {
          table: {
            widths: ['auto'],
            body: [
              [
                {
                  stack: [
                    {
                      text:
                        'Ship Request ID: ' +
                        shipRequest.HeaderInfo.DocumentNumber,
                      bold: true,

                      margin: [20, 13, 0, 5],
                    },
                  ],
                  border: [false, false, false, false], // Add borders around the cell
                  margin: [0, 0, 0, 0],
                },
              ],
            ],
          },
          layout: {
            hLineWidth: function () {
              return 1; // Set the line width for the horizontal borders
            },
            vLineWidth: function () {
              return 1; // Set the line width for the vertical borders
            },
          },
          margin: [0, -40, 0, 0], // Margin around the Order ID box
        },

        // Sender and Recipient Information Table
        {
          table: {
            widths: ['50%', '50%'],
            body: [
              [
                {
                  text: 'Sender Information',
                  style: 'tableHeader',
                  fillColor: '#eeeeee',
                  color: 'black',
                  alignment: 'left',
                },
                {
                  text: 'Recipient Information',
                  style: 'tableHeader',
                  fillColor: '#eeeeee',
                  color: 'black',
                  alignment: 'left',
                },
              ],
              [
                {
                  stack: [
                    {
                      text: 'Contact Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.CONTACT,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Company Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.COMPANY,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },

                    {
                      text: 'Address1: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.ADDRESS_LINE1,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'City, State Zip: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text:
                        shipRequest.Shipper.CITY +
                        ', ' +
                        shipRequest.Shipper.STATE +
                        ' ' +
                        shipRequest.Shipper.ZIPCODE,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Phone: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: this.formatPhoneNumber(shipRequest.Shipper.PHONE),
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Email: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.Shipper.EMAIL,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                  ],

                  // { text: 'Contact Name: David' },
                  // { text: 'Address1: 3695 Peachtree Pkwy' },
                  // { text: 'Address2: St 678' },
                  // { text: 'City, State Zip: Suwanee, GA 30024' },
                  // { text: 'Phone: 8888888888' },
                  // { text: 'Email: info@jpmorgan.com' },
                },
                {
                  stack: [
                    {
                      text: 'Contact Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.CONTACT,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Company Name: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.COMPANY,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },

                    {
                      text: 'Address1: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.ADDRESS_LINE1,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'City, State Zip: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text:
                        shipRequest.ShipTo.CITY +
                        ', ' +
                        shipRequest.ShipTo.STATE +
                        ' ' +
                        shipRequest.ShipTo.ZIPCODE,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Phone: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: this.formatPhoneNumber(shipRequest.ShipTo.PHONE),
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                    {
                      text: 'Email: ',
                      margin: [0, 5, 0, 0],
                    },
                    {
                      text: shipRequest.ShipTo.EMAIL,
                      margin: [75, -10, 0, 0],
                      bold: true,
                    },
                  ],
                },
              ],
            ],
          },
          layout: {
            hLineWidth: function () {
              return 1; // Set the line width for the horizontal borders
            },
            vLineWidth: function () {
              return 1; // Set the line width for the vertical borders
            },
            hLineColor: function () {
              return '#000'; // Black color for the borders
            },
            vLineColor: function () {
              return '#000'; // Black color for the borders
            },
          },
          margin: [0, 20, 0, 20], // Margin around the table
        },

        {
          text: 'Item Details',
          style: 'subheader',
        },
        // Shipment Details Table
        {
          table: {
            headerRows: 1,
            margin: [0, 10, 0, 0],
            // fillColor: '#eeeeee',
            // color: 'black',
            widths: ['auto', '*', '*', 'auto', 'auto', 'auto'],
            body: this.getBodyContent(shipRequest),
          },
        },

        // Special Instructions and Services Section
        {
          text: 'Special Instructions and Services',
          style: 'subheader',
          margin: [0, 25, 0, 10],
        },
        {
          columns: [
            {
              width: '*',
              text: [
                { text: 'Signature Required on Delivery ' },
                { text: '[   ]  ' },
                { text: 'Fragile ' },
                { text: '[   ]  ' },
                { text: 'Perishable ' },
                { text: '[   ]  ' },
                { text: 'Hazmat Materials ' },
                { text: '[   ]' },
              ],
            },
          ],
          margin: [0, 0, 0, 10],
        },

        // Other Instructions Section with a Box
        { text: 'Other Instructions', margin: [0, 10, 0, 0] },
        {
          table: {
            widths: ['*'],
            body: [
              [
                {
                  text: '', // Empty space to create the appearance of an input box
                  border: [true, true, true, true],
                  margin: [0, 15, 0, 15],
                },
              ],
            ],
          },
          layout: {
            hLineWidth: function () {
              return 1;
            },
            vLineWidth: function () {
              return 1;
            },
          },
          margin: [0, 5, 0, 20], // Margin around the other instructions box
        },

        // Payment Information Section
        {
          text: 'Payment Information',
          style: 'subheader',
          margin: [0, 0, 0, 0],
        },
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: 'Account Number:', margin: [0, 10, 0, 0] },
                { text: 'Billing Information:', margin: [0, 10, 0, 10] },
              ],
            },
          ],
        },
        // Payment Information Section
        {
          text: shipRequest.HeaderInfo.Requester == "On Behalf" ? 'Shipment Booked by - ' + shipRequest.Shipper.CONTACT + '  (On behalf of ' + shipRequest.ShipFrom.CONTACT + ')' : 'Shipment Booked by - ' + shipRequest.Shipper.CONTACT,
          style: 'subheader',
          margin: [0, 2, 0, 2],
        },

        // Adding a red horizontal line below the header
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 0,
              x2: 515, // Width of the page to span the entire width
              y2: 0,
              lineWidth: 1,
              lineColor: 'red',
            },
          ],
          margin: [0, this.footerlenght, 0, 10], // Adds some margin around the line for spacing
        },
        {
          text: 'Copyright ©2024 eshipjet.ai, Inc. All rights reserved.',
          alignment: 'center',
          margin: [0, -5, 0, -5],
        },
      ],
      styles: {
        header: { fontSize: 16, bold: false },
        subheader: { fontSize: 12, bold: false, margin: [0, 10, 0, 5] },
        tableHeader: {
          bold: false,
          fontSize: 10,
          fillColor: '#eeeeee',
          color: 'black',
          margin: [0, 5, 0, 5],
        },
      },
      defaultStyle: {
        fontSize: 9,
      },
    };
  }

  getBodyContent(shipRequest) {
    // Add the header row
    const body = [
      [
        { text: '#', style: 'tableHeader' },
        { text: 'Product Code', style: 'tableHeader' },
        { text: 'Description', style: 'tableHeader' },
        { text: 'Quantity', style: 'tableHeader' },
        { text: 'Dimensions', style: 'tableHeader' },
        { text: 'Weight(lbs)', style: 'tableHeader' },
      ],
    ];

    // Add rows dynamically based on the items
    shipRequest.Items.forEach((item, index) => {
      body.push([
        (index + 1).toString(), // Serial number
        item.ProductNo, // Product Code
        item.Description, // Description
        { text: item.Quantity, alignment: 'right' }, // Quantity aligned right
        this.formatDimension(item.Dimension), // Dimensions
        { text: item.UnitWeight, alignment: 'right' }, // Weight aligned center
      ]);
    });

    return body;
  }

  formatDimension(dimension) {
    return dimension
      .split('X')
      .map((num) =>
        parseInt(num, 10) < 10 && num.length === 1 ? '0' + num : num
      )
      .join('X');
  }

  
  formatPhoneNumber(phoneNumber: string): string {
    // Check if the phone number exists
    if (!phoneNumber) {
      return ''; // Return an empty string or handle as needed if no phone number is provided
    }

    // Remove all non-digit characters to normalize the phone number
    const cleanedPhoneNumber = phoneNumber.replace(/\D/g, '');

    // Check if the phone number is 10 digits long
    if (cleanedPhoneNumber.length !== 10) {
      return phoneNumber; // Return the original if the phone number is not 10 digits
    }

    // Format the phone number to (XXX) XXX XXXX
    const formattedPhoneNumber = cleanedPhoneNumber.replace(
      /(\d{3})(\d{3})(\d{4})/,
      '($1) $2 $3'
    );

    return formattedPhoneNumber;
  }

  getTotalUnitWeight(shipRequest): number {
    const totalWeight = shipRequest.Items.reduce((total, item) => {
      // Ensure that UnitWeight is treated as a number and add it to the total
      return total + parseFloat(item.UnitWeight);
    }, 0);
    // Round the total to 2 decimal places and return it as a number
    return parseFloat(totalWeight.toFixed(2));
  }
}
