import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BlobServiceClient } from '@azure/storage-blob';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-view',
  templateUrl: './view.component.html',
  styleUrl: './view.component.scss'
})
export class ViewComponent {
  displayData ; any;
  fileName: string = 'Sample Excel File'; // Set the Excel file name
 constructor(private router:Router)
 {
  this.displayExcelFile();
 }
  async displayExcelFile() {

    const sasUrl = 'https://eshipjetsatge.blob.core.windows.net?sv=2022-11-02&ss=bfqt&srt=sco&sp=rwdlacupiytfx&se=2025-12-06T18:01:02Z&st=2024-12-07T10:01:02Z&spr=https&sig=DkamrpjwQcJhMJw4v%2FW6wXZ50DfR4KCJ8eg74c4mvmI%3D';
    const containerName = 'indian-rate-excel'; // Replace with actual container name
      const blobName = 'shipment_data (1).xlsx';
  
      try {
          const blobServiceClient = new BlobServiceClient(sasUrl);
          const containerClient = blobServiceClient.getContainerClient(containerName);
          const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  
          const downloadResponse = await blockBlobClient.download();
          console.log("downloadResponse",downloadResponse);
          const blob = await downloadResponse.blobBody;
          const file = new File([await blob], blobName);
  
          const reader = new FileReader();
          reader.onload = (e: any) => {
              const data = e.target.result;
              const workbook = XLSX.read(data, { type: 'binary' });
  
              // Assuming the first sheet
              const sheetName = workbook.SheetNames[0];
              const sheet = workbook.Sheets[sheetName];
  
              const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
              console.log(jsonData); // JSON array of the Excel data
  
              this.displayData = jsonData; // Assign to a variable for display in the template
          };
  
          reader.readAsBinaryString(file);
      } catch (error) {
          console.error('Error reading file:', error);
      }
  }
  onRowClick(row: any) {
    // Apply the 'clicked' class to zoom in on the clicked row
    const rows = document.querySelectorAll('tbody tr');
    rows.forEach((rowElement: any) => {
      rowElement.classList.remove('clicked');
    });
    row.classList.add('clicked');
  }

    // Navigate to view the uploaded Excel data
    viewExcelData() {
      this.router.navigateByUrl('/rate/upload');
    }
}
