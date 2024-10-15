import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDataService } from './user-data.service';
@Injectable({
  providedIn: 'root'
})
export class CopilotAuthService {

  private loginUrl = 'https://api.shippercopilot.com/login/';
  private tokenKey = 'access_token'; // Key for storing token in cookies

  constructor(private http: HttpClient, private userDataService: UserDataService) {}

  // Method to login and retrieve the access token
  login(email: string, password: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email, password };

    return this.http.post<any>(this.loginUrl, body, { headers });
  }

  // Store the encrypted token in cookies
  setToken(accessToken: string, expirationDays: number): void {
    this.userDataService.setEncryptedCookie(this.tokenKey, accessToken, expirationDays);
  }

  // Retrieve the decrypted token from cookies
  getToken(): string | null {
    return this.userDataService.getDecryptedCookie(this.tokenKey);
  }

  // Delete the token from cookies
  clearToken(): void {
    this.userDataService.deleteCookie(this.tokenKey);
  }

  // Check if token exists in cookies
  hasToken(): boolean {
    return this.getToken() !== null;
  }
}
