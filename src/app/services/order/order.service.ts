import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private baseUrl: string = environment.serviceapiUrl;
  private AcumaticaUrl: string= environment.erpapiurl + '/';

  constructor(private http: HttpClient) { }

  getOrderData(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/orders/getorders`,data);
  }

  getOrderAcumaticaData(param): Observable<any> {
    return this.http.get<any>(`${this.AcumaticaUrl}api/GetDeliveryDetails?ErpName=${param.ErpName}&Environment=${param.Environment}&Operation=${param.Operation}&DeliveryNo=${param.DeliveryNo}&OrderType=${param.OrderType}`);
  }

  updateAcumaticaData(DeliveryNo:any,shipmentId:any): Observable<any> {
    return this.http.get<any>(`${this.AcumaticaUrl}api/GetDeliveryDetails?ErpName=SAPS4Hana&Environment=Qa&Operation=UpdateShipmentInfo&DeliveryNo=`+DeliveryNo+`&ShippingNo=`+shipmentId);
  }
  
}
