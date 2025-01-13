import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ShipRequestService {
  private apiUrl = 'https://eshipjet-stg-srvn-breabmhkhehcedd5.francecentral-01.azurewebsites.net/shipRequest/GetRequest';

  constructor(private http: HttpClient) { }

  getShipRequest(requestId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${requestId}`);
  }
  saveShipRequest(record: any): Observable<any> {
    const headers = {
      'content-type': 'application/json',
      'X-CSRF-Token': 'Fetch',
    };

    return this.http.post("https://eshipjet-stg-srvn-breabmhkhehcedd5.francecentral-01.azurewebsites.net" + '/shipRequest', record, {
      headers,
    });
    
  }

  sendEmailtoFreightCarrier(record: any): Observable<any> {
    const headers = {
      'content-type': 'application/json',
      'X-CSRF-Token': 'Fetch',
    };

    return this.http.post("https://eshipjet-stg-srvn-breabmhkhehcedd5.francecentral-01.azurewebsites.net/freightNotification/send-email-updates", record, {
      headers,
    });
    
  }
}
