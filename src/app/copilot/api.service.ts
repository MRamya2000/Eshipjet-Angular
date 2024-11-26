import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CopilotApiService {
  constructor(private http: HttpClient,) {}
  sendSelectedOption(message: string) {
  // Set headers
  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  const nodeEndpoint: string = `${environment.serviceapiUrl}/`;
  const carrierEndpoint: string = `${environment.scpapiurl}/`;
  const token: any = window.sessionStorage.getItem('X-Token');

  const body = {
    message,
    node_endpoint: nodeEndpoint, // Node endpoint
    carrier_endpoint: carrierEndpoint, // Carrier endpoint
    'X-Token': token, // Token passed as part of the request body if needed
  };
  // const url = `${environment.serviceapiUrl}/shippercopilotai/actions/user-selection/`;
  const url = `http://localhost:3000/shippercopilotai/actions/user-selection`;

  // Call the Node.js API (localhost) without a token
  return this.http.post<any>(url, body, { headers });
  }
}