import { Component } from '@angular/core';
import { BlobServiceClient } from '@azure/storage-blob';
import { Router } from '@angular/router';  // Import Router for navigation

@Component({
  selector: 'app-upload',
  template: `
    <div class="upload-container">
      <h2>Upload File to Indian Rate Config</h2>
      
      <div class="file-input-container">
        <label for="file-input" class="file-label">Choose a File</label>
        <input
          id="file-input"
          type="file"
          (change)="onFileSelected($event)"
          class="file-input"
        />
      </div>

      <div *ngIf="selectedFile" class="file-details">
        <p><strong>Selected File:</strong> {{ selectedFile.name }}</p>
        <p><strong>Size:</strong> {{ selectedFile.size / 1024 | number: '1.0-0' }} KB</p>
      </div>

      <div class="upload-actions">
        <button
          [disabled]="!selectedFile"
          (click)="uploadFile()"
          class="upload-button"
        >
          Upload File
        </button>
      </div>

      <div *ngIf="uploadStatus" class="upload-status" [ngClass]="{ success: isSuccess, error: !isSuccess }">
        <p>{{ uploadStatus }}</p>
      </div>

      <div *ngIf="isUploading" class="upload-progress-container">
        <p>Uploading... <span class="spinner"></span></p>
      </div>

      <!-- View Excel Data Button -->
      <div class="view-data-container">
        <button (click)="viewExcelData()" class="view-data-button">View Exisiting Excel Data</button>
      </div>
    </div>
  `,
  styles: [
    `
      .upload-container {
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
        background-color: #f9f9f9;
        border-radius: 8px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
        font-family: 'Roboto', sans-serif;
      }

      h2 {
        text-align: center;
        color: #333;
        font-size: 24px;
        margin-bottom: 20px;
      }

      .file-input-container {
        margin-bottom: 15px;
        text-align: center;
      }

      .file-label {
        font-size: 18px;
        color: #333;
        cursor: pointer;
        display: inline-block;
        padding: 10px 20px;
        background-color: #007bff;
        color: white;
        border-radius: 5px;
      }

      .file-input {
        display: none;
      }

      .file-details {
        margin-bottom: 20px;
        font-size: 14px;
        color: #555;
      }

      .upload-actions {
        text-align: center;
      }

      .upload-button {
        padding: 10px 20px;
        background-color: #28a745;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 16px;
        transition: background-color 0.3s ease;
      }

      .upload-button:disabled {
        background-color: #ddd;
        cursor: not-allowed;
      }

      .upload-button:hover {
        background-color: #218838;
      }

      .upload-status {
        margin-top: 20px;
        text-align: center;
        font-size: 16px;
        padding: 10px;
        border-radius: 5px;
      }

      .upload-status.success {
        background-color: #d4edda;
        color: #155724;
      }

      .upload-status.error {
        background-color: #f8d7da;
        color: #721c24;
      }

      .upload-progress-container {
        text-align: center;
        margin-top: 20px;
      }

      .spinner {
        border: 4px solid #f3f3f3;
        border-top: 4px solid #007bff;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        animation: spin 2s linear infinite;
        display: inline-block;
        margin-left: 10px;
      }

      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .view-data-container {
        margin-top: 20px;
        text-align: center;
      }

      .view-data-button {
        padding: 10px 20px;
        background-color: #007bff;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 16px;
        transition: background-color 0.3s ease;
      }

      .view-data-button:hover {
        background-color: #0056b3;
      }
    `,
  ],
})
export class UploadComponent {
  selectedFile: File | null = null;
  uploadStatus: string = '';
  isUploading: boolean = false;
  isSuccess: boolean = false;

  constructor(private router: Router) {}

  async onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  async uploadFile() {
    if (!this.selectedFile) {
      console.error('No file selected for upload.');
      this.uploadStatus = 'Please select a file before uploading.';
      this.isSuccess = false;
      return;
    }

    const sasUrl = 'https://eshipjetsatge.blob.core.windows.net?sv=2022-11-02&ss=bfqt&srt=sco&sp=rwdlacupiytfx&se=2025-12-06T18:01:02Z&st=2024-12-07T10:01:02Z&spr=https&sig=DkamrpjwQcJhMJw4v%2FW6wXZ50DfR4KCJ8eg74c4mvmI%3D';
    const containerName = 'indian-rate-excel'; // Replace with actual container name

    try {
      this.isUploading = true;
      this.uploadStatus = 'Uploading your file...';
      this.isSuccess = false;

      const blobServiceClient = new BlobServiceClient(sasUrl);
      const containerClient = blobServiceClient.getContainerClient(containerName);

      const blobName = this.selectedFile.name;
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);

      const uploadResponse = await blockBlobClient.uploadBrowserData(this.selectedFile, {
        blobHTTPHeaders: { blobContentType: this.selectedFile.type },
      });

      console.log('Upload Response:', uploadResponse);
      this.uploadStatus = 'File uploaded successfully: ' + blobName;
      this.isSuccess = true;
    } catch (error) {
      console.error('Error during upload:', error);
      this.uploadStatus = `Error uploading file: ${error.message}`;
      this.isSuccess = false;
    } finally {
      this.isUploading = false;
    }
  }

  // Navigate to view the uploaded Excel data
  viewExcelData() {
    this.router.navigateByUrl('/indian-rate-config/view');
  }
}
