import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoqateService {
  private apiKey: string = 'WA26-UD72-EE89-GY67';
  private baseUrl: string = 'https://api.addressy.com';

  

  constructor(private http: HttpClient) {}

  // Example for Address Lookup API (adjust endpoints as necessary)
  lookupAddress(query: string): Observable<any> {
    const url = `${this.baseUrl}/Capture/Interactive/Find/v1.1/json3.ws`;
    const params = new HttpParams()
      .set('Key', this.apiKey)
      .set('Text', query)
      .set('IsMiddleware', 'false');

    return this.http.get(url, { params });
  }

  retrieveAddress(id: string): Observable<any> {
    const url = `${this.baseUrl}/Capture/Interactive/Retrieve/v1.1/json3.ws`;
    const params = new HttpParams()
      .set('Key', this.apiKey)
      .set('Id', id);

    return this.http.get(url, { params });
  }

   // Method to cleanse addresses in batch
   cleanseAddresses(addresses: any[]): Observable<any> {
    const url = `${this.baseUrl}/Cleansing/International/Batch/v1.00/json4.ws`;
    const params = new HttpParams().set('Key', this.apiKey);

    const body = {
      Addresses: addresses, // Format your address data as required
    };

    return this.http.post(url, body, { params });
  }
}
