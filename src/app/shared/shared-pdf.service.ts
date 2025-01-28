import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment'; // Import environment

@Injectable({
  providedIn: 'root'
})
export class SharedPdfService {
  private pdfBaseUrl: string;

  constructor() { 
    // Set the base URL from the environment configuration
    this.pdfBaseUrl = "https://eshipjetsatge.blob.core.windows.net/shipping-labels/";
  }

  // Method to get the base URL
  getBaseUrl(): string {
    return this.pdfBaseUrl;
  }
}
