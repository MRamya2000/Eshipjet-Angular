
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PrintserviceService {

  private apiUrl = 'http://localhost:3000'; // Node.js API base URL

  constructor(private http: HttpClient) {}

  getPrinters(): Observable<any> {
    return this.http.get(`${this.apiUrl}/get-printers`);
  }

  printDocument(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/print-document`, data);
  }
}
