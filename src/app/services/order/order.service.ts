import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private baseUrl: string = environment.apiUrl;
  private AcumaticaUrl: string= environment.erpurl + '/';

  constructor(private http: HttpClient) { }

  getOrderData(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/orders/getorders`,data);
  }

  getOrderAcumaticaData(DeliveryNo): Observable<any> {
    return this.http.get<any>(`${this.AcumaticaUrl}api/GetDeliveryDetails?ErpName=SAPS4Hana&Environment=Qa&Operation=GetDeliveryInfo&DeliveryNo=`+DeliveryNo);
  }

  updateAcumaticaData(DeliveryNo:any,shipmentId:any): Observable<any> {
    return this.http.get<any>(`${this.AcumaticaUrl}api/GetDeliveryDetails?ErpName=SAPS4Hana&Environment=Qa&Operation=UpdateShipmentInfo&DeliveryNo=`+DeliveryNo+`&ShippingNo=`+shipmentId);
  }
  
}
