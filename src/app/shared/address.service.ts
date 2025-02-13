import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AddressService {
  private nominatimUrl = 'https://nominatim.openstreetmap.org/search';

  constructor(private http: HttpClient) {}

  getAddressPredictions(query: string): Observable<any> {
    return this.http.get<any>(`${this.nominatimUrl}?format=json&q=${query}`);
  }
}
