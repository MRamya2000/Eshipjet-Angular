// z-index.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DefaultLocationService {
  private defaultLocationSubject = new BehaviorSubject<any>({});
  private baseUrl: string = environment.serviceapiUrl;
  
  defaultLocation$ = this.defaultLocationSubject.asObservable();

  constructor(private http: HttpClient) { }

  setDefaultLocation(data:any) {
    this.defaultLocationSubject.next(data);
   
  }

  async refreshDefaultLocation(locationId){
    const payload = {
      "locationid": locationId,
      "formname":"shipments",
      "type": "modules",
      "defaultmodules": [
        "erp",
        "carriers",
        "location",
        "ordertypes",
        "dimensions",
        "carrieraccounts",
        "carrierservices",
        "countrylist",
        "shipmentstatuses",
        "costcenter",
        "products",
        "addressbook",
        "packagetypes"
      ]
    }
   const  response= await this.http.post<any>(`${this.baseUrl}/LocationMaster/defaultdata`,payload).toPromise();
    this.defaultLocationSubject.next(response);

  }

}

