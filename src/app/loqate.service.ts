import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoqateService {

//  private apiKey: string = 'UH54-WF14-CG11-HW19';
  private apiKey: string = 'WA26-UD72-EE89-GY67';
  private baseUrl: string = 'https://api.addressy.com';

  // Custom headers options
  private options = {
    headers: new HttpHeaders({
      'No-Loader': 'true', // Custom header to skip the loader
    }),
  };

  constructor(private http: HttpClient) {}

  // Address Lookup API
  lookupAddress(query: string): Observable<any> {
    const url = `${this.baseUrl}/Capture/Interactive/Find/v1.1/json3.ws`;
    const params = new HttpParams()
      .set('Key', this.apiKey)
      .set('Text', query)
      .set('IsMiddleware', 'false')
      .set('Countries', 'USA'); // Set the search to prioritize the USA
  
    return this.http.get(url, { params, ...this.options });
  }
  
  // Retrieve Address API
  retrieveAddress(id: string): Observable<any> {
    const url = `${this.baseUrl}/Capture/Interactive/Retrieve/v1.1/json3.ws`;
    const params = new HttpParams().set('Key', this.apiKey).set('Id', id);

    return this.http.get(url, { params, ...this.options }); // Add options with headers
  }

  // Cleanse Addresses in Batch API
  cleanseAddresses(addresses: any[]): Observable<any> {
    const url = `${this.baseUrl}/Cleansing/International/Batch/v1.00/json4.ws`;
    const params = new HttpParams().set('Key', this.apiKey);

    const body = {
      Addresses: addresses, // Format your address data as required
    };

    return this.http.post(url, body, { params, ...this.options }); // Add options with headers
  }

  findMoreDetails(params: { Key: string; Text: string; Id: string }): Observable<any> {
    const url = `https://api.addressy.com/Capture/Interactive/Find/v1.1/json3.ws`;
    return this.http.get(url, { params }); // Ensure you're using the correct request format
  }
  
}
