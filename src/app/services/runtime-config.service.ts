import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface RuntimeConfig {
  environment: any;
}

@Injectable({
  providedIn: 'root'
})
export class RuntimeConfigService {

  private config: RuntimeConfig | null = null;

  constructor(private http: HttpClient) { }

  loadConfig(): Observable<RuntimeConfig> {
    
      return this.http.get<RuntimeConfig>('/runtime-config.json');
  }

}
