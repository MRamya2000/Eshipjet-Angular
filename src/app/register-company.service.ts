import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RegisterCompanyService {
  // sourceurl: string = 'http://localhost:3000';

   sourceurl: string = environment.serviceapiUrl;


  constructor(private http: HttpClient) {}

  // Register company method
  saveCompany(record: any): Observable<any> {
    alert('Request received: ' + JSON.stringify(record));
    const headers = {
      'content-type': 'application/json',
    };

    return this.http.post(
      this.sourceurl + '/elogin/register',
      record,
      { headers }
    );
  }

  // Login method
  processLogin(credentials: any): Observable<any> {
    const headers = {
      'content-type': 'application/json',
    };

    return this.http.post(
      this.sourceurl + '/elogin/login',
      credentials,
      { headers }
    );
  }

  getCompanyData(): Observable<any> {
    const headers = {
      'content-type': 'application/json',
    };

    return this.http.get(
      this.sourceurl + '/elogin/getCompanies',
    );
  }
}
