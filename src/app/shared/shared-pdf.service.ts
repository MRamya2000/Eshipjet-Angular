import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface DocumentResponse {
  docProvider: string;
  contentType: string;
  copiesToPrint: number | string;
  docLabel: string;
  encodedLabel: string;
  docType: string;
}

@Injectable({
  providedIn: 'root',
})
export class SharedPdfService {
  private baseUrl: string = ''; // Configure the base URL here

  constructor(private http: HttpClient) {}

  /**
   * Configure the base URL for the service.
   * @param url - The base URL to set.
   */
  configureUrl(url: string): void {
    this.baseUrl = url;
  }

  /**
   * Fetch PDF data from the given endpoint.
   * @param endpoint - The specific endpoint to call.
   * @returns Observable of the mapped response.
   */
  fetchPdfData(endpoint: string): Observable<DocumentResponse[]> {
    const fullUrl = `${this.baseUrl}${endpoint}`;
    return this.http.get<DocumentResponse[]>(fullUrl).pipe(
      map((response) => this.mapResponse(response))
    );
  }

  /**
   * Map the response to ensure consistent data format.
   * @param response - The raw response from the API.
   * @returns Mapped response.
   */
  private mapResponse(response: DocumentResponse[]): DocumentResponse[] {
    return response.map((doc) => ({
      ...doc,
      copiesToPrint: +doc.copiesToPrint, // Ensure `copiesToPrint` is a number
    }));
  }

  /**
   * Get the full URL of a document.
   * @param docLabel - The label of the document.
   * @returns Full URL to access the document.
   */
  getDocumentUrl(docLabel: string): string {
    return `${this.baseUrl}/files/${docLabel}`;
  }
}
