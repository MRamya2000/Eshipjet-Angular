// component-mapping.ts
import { Type } from '@angular/core';
import { ShipToFromComponent } from '../pages/dashboard/ship-to-from/ship-to-from.component';
import { RoutingBillingDetailComponent } from '../pages/dashboard/routing-billing-detail/routing-billing-detail.component';
import { ShipNowPackComponent } from '../pages/dashboard/ship-now-pack/ship-now-pack.component';
import { InternationalDetailsComponent } from '../pages/dashboard/international-details/international-details.component';


export const COMPONENT_MAP: { [key: string]: Type<any> } = {
  'app-ship-to-from': ShipToFromComponent,
  'app-routing-billing-detail': RoutingBillingDetailComponent,
  'app-ship-now-pack': ShipNowPackComponent,
  'app-international-details': InternationalDetailsComponent,
};
