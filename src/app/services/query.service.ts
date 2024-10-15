import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class QueryService {
  private apiUrl = 'http://localhost:3000/api/execute-query'; // Your Node.js backend URL
  private updateUrl = 'http://localhost:3000/api/update-data'; // For updating data

  constructor(private http: HttpClient) { }

  // Function to send a question to the backend
  executeQuery(question: string): Observable<any> {
    return this.http.post<any>(this.apiUrl, { question });
  }

  // Function to send a SQL query to update data
  updateData(sqlQuery: string): Observable<any> {
    return this.http.post<any>(this.updateUrl, { sqlQuery });
  }
}