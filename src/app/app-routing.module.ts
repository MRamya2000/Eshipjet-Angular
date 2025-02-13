import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { bLoginComponent } from './blogin/blogin.component';

import { AppMainComponent } from './app-main/app-main.component';
import { DashBoardComponent } from './dash-board/dash-board.component';
import { DashBoardsComponent } from './dash-boards/dash-boards.component';
import { DynamicformsComponent } from './dynamicforms/dynamicforms.component';
import { FormOperationsComponent } from './form-operations/form-operations.component';
import { ShipRequestComponent } from './ship-request/ship-request.component';
import { CarrierSpecialServiceConfigComponent } from './carrier-special-service-config/carrier-special-service-config.component';
import { ConsolidationComponent } from './consolidation/consolidation.component';
import { ConsolidationTemplateComponent } from './consolidation-template/consolidation-template.component';
import { SloginComponent } from './slogin/slogin.component';
import { RoutingguideComponent } from './routingguide/routingguide.component';
import { RoutingGuideParametersComponent } from './routing-guide-parameters/routing-guide-parameters.component';
import { RGFieldPriorityComponent } from './rgfield-priority/rgfield-priority.component';
import { NewroutingruleComponent } from './newroutingrule/newroutingrule.component';
import { RoutingGuideDefaultsComponent } from './routing-guide-defaults/routing-guide-defaults.component';
import { ShipNowComponent } from './ship-now/ship-now.component';
import { ProductService } from './pages/dashboard/dashboard-table/productservice';
import { ShipRequestModalComponent } from './ship-request-modal/ship-request-modal.component';
import { TrackShipmentComponent } from './track-shipment/track-shipment.component';
import { CopilotComponent } from './copilot/copilot.component';
import { PageNotFoundComponent } from './pages/page-not-found/page-not-found.component';
import { OrdersComponent } from './orders/orders.component';
import { CarrierCatalogComponent } from './carriercatalog/carriercatalog.component';

import { AESDirectComponent } from './aesdirect/aesdirect.component';
import { AddEeiComponent } from './add-eei/add-eei.component';
import { PaymentComponent } from './pages/payment/payment.component';
import { RoutingGuideComponent } from './routing-guide/routing-guide.component';
import { RoutingGuideModalComponent } from './routing-guide-modal/routing-guide-modal.component';
import { ReportsComponent } from './reports/reports.component';
import { CommonMasterComponent } from './commonmaster/commonmaster.component';
import { UserRolesComponent } from './user-roles/user-roles.component';
import { BatchShippingComponent } from './batch-shipping/batch-shipping.component';
import { QuickShipComponent } from './pages/dashboard/quick-ship/quick-ship.component';
import { QuoteNowComponent } from './pages/dashboard/quote-now/quote-now.component';
import { EtradeDocumentComponent } from './masterdata/etrade-document/etrade-document.component';
import { CarrierAccountConfigComponent } from './carrier-account-config/carrier-account-config.component';
import { DefaultConfigurationComponent } from './default-configuration/default-configuration.component';
import { RoleGuard } from './services/role.guard';
import { PageAccessDeniedComponent } from './pages/page-access-denied/page-access-denied.component';
import { UploadComponent } from './module/rate/upload/upload.component';
import { ViewComponent } from './module/rate/view/view.component';
import { ShippingManifestComponent } from './shipping-manifest/shipping-manifest.component';




const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'slogin', component: SloginComponent },
  { path: 'upload', component: UploadComponent },
  { path: 'view', component: ViewComponent },
  { path: 'healthcheck', loadChildren: () => import('./module/healthcheck/healthcheck.module').then(m => m.HealthcheckModule) },
  { path: 'elogin', loadChildren: () => import('./module/eusersinterface/eusersinterface.module').then(m => m.EusersinterfaceModule) },
  { path: 'rate', loadChildren: () => import('./module/rate/indian-rate-config.module').then(m => m.RateConfigModule) },
  { path: 'freight-feedback-form', loadChildren: () => import('./module/freight-feedback/freight-feedback.module').then(m => m.FreightFeedbackModule) },
  { path: 'blogin', component: bLoginComponent },
  { path: 'payment', component: PaymentComponent },
  {
    path: 'home',
    component: AppMainComponent,
    children: [
      {
        path: 'DashBoard',
        component: DashBoardComponent,
        pathMatch: 'full',
      },

      {
        path: 'Reports',
        component: ReportsComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'payment',
        component: PaymentComponent,
        pathMatch: 'full',
      },

      {
        path: 'DashBoards',
        component: DashBoardsComponent,
        pathMatch: 'full',
      },
      {
        path: 'DynamicForms',
        component: DynamicformsComponent,
        pathMatch: 'full',
      },
      {
        path: 'quickShip',
        component: QuickShipComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'quoteNow',
        component: QuoteNowComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'formoperations/:id',
        component: FormOperationsComponent,
        pathMatch: 'full',
      },
      {
        path: 'ShipNow',
        component: ShipNowComponent,
        pathMatch: 'full',
      },
      {
        path: 'Manifest',
        component: ShippingManifestComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full'
      },
      {
        path: 'BatchShip',
        component: BatchShippingComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'shiprequest',
        component: ShipRequestComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'routingguide',
        component: RoutingGuideComponent,
        pathMatch: 'full',
      },
      {
        path: 'routingguidemodal',
        component: RoutingGuideModalComponent,
        pathMatch: 'full',
      },
      {
        path: 'location',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'locationMaster' }
      },
      {
        path: 'carriercatalog',
        component: CarrierCatalogComponent,
        pathMatch: 'full',
      },
      {
        path: 'etrade-documents',
        component: EtradeDocumentComponent,
        pathMatch: 'full',
      },
      {
        path: 'SpecialService',
        component: CarrierSpecialServiceConfigComponent,
        pathMatch: 'full',
      },
      {
        path: 'consolidation',
        component: ConsolidationComponent,
        pathMatch: 'full',
      },
      {
        path: 'consolidationTemplate',
        component: ConsolidationTemplateComponent,
        pathMatch: 'full',
      },
      {
        path: 'routingguide',
        component: RoutingguideComponent,
        pathMatch: 'full',
      },
      {
        path: 'RoutingGuideParameters',
        component: RoutingGuideParametersComponent,
        pathMatch: 'full',
      },
      {
        path: 'RoutingGuideDefaults',
        component: RoutingGuideDefaultsComponent,
        pathMatch: 'full',
      },
      {
        path: 'RGFieldPriority',
        component: RGFieldPriorityComponent,
        pathMatch: 'full',
      },
      {
        path: 'newroutingrule',
        component: NewroutingruleComponent,
        pathMatch: 'full',
      },
      {
        path: 'newroutingrule/:id',
        component: NewroutingruleComponent,
        pathMatch: 'full',
      },
      {
        path: 'shipnow',
        component: ShipNowComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full'
      },
      {
        path: 'shiprequestmodal',
        component: ShipRequestModalComponent,
        pathMatch: 'full',
      },
      {
        path: 'TrackShipment',
        component: TrackShipmentComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'shiprequestmodal/:id',
        component: ShipRequestModalComponent,
        pathMatch: 'full',
      },
      {
        path: 'copilot',
        component: CopilotComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'orders',
        component: OrdersComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'aesdirect',
        component: AESDirectComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'AddEEIPopup',
        component: AddEeiComponent,
        pathMatch: 'full',
      },
      {
        path: 'costcenter',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'costCenterMaster' }
      },
      {
        path: 'users',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'userMaster' }
      },
      {
        path: 'addressbook',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'addressBookMaster' }
      },
      {
        path: 'roles',
        component: UserRolesComponent,
        // canActivate: [RoleGuard],
        pathMatch: 'full',
      },
      {
        path: 'carrierconfiguration',
        component: CarrierAccountConfigComponent,
        pathMatch: 'full',
      },
      {
        path: 'orderTypes',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'orderTypes' }
      },
      {
        path: 'erp',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'erpMaster' }
      },
      {
        path: 'shipmentstatus',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'shipmentStatusMaster' }
      },
      {
        path: 'products',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'productsMaster' }
      },
      {
        path: 'thirdparty',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'thirdPartyMaster' }
      },
      {
        path: 'orderTypes',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'orderTypesMaster' }
      },
      {
        path: 'ltlclass',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'ltlMaster' }
      },
      {
        path: 'nmfc',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'nmfcMaster' }
      },
      {
        path: 'mot',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'motMaster' }
      },
      {
        path: 'packagetypes',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'packageTypesMaster' }
      },
      {
        path: 'smtpconfiguration',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'smtpConfigurationMaster' }
      },
      {
        path: 'incoterms',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'incotermsMaster' }
      },
      {
        path: 'dimensions',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'dimensionsMaster' }
      },
      {
        path: 'paymenttypes',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'paymentTypesMaster' }
      },
      {
        path: 'defaultconfiguration',
        component: DefaultConfigurationComponent,
        pathMatch: 'full',
      },
      {
        path: 'EUCountrylist',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'euCountriesMaster' }
      },
      {
        path: 'countrylist',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'countriesMaster' }
      },
      {
        path: 'dangerousgoods',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'dangerousGoodsMaster' }
      },
      {
        path: 'trackingrange',
        component: CommonMasterComponent,
        pathMatch: 'full',
        // canActivate: [RoleGuard],
        data: { masterName: 'trackingRangeMaster' }
      },
      { path: 'freight-audit', loadChildren: () => import('./module/freight-audit/freight-audit.module').then(m => m.FreightAuditModule) },
      { path: 'freight-quote-orders', loadChildren: () => import('./module/freight-quote-order/freight-quote-order.module').then(m => m.FreightQuoteOrderModule) },
     

      // {
      //   path: 'EFA',
      //   component: InvoiceAuditComponent,
      //   pathMatch: 'full',
      // },

      //  {
      //    path: 'Editor',SpecialService
      //    component: EditorComponent,
      //    pathMatch: 'full',
      //  },
    ],
  },


  { path: '404', component: PageNotFoundComponent, data: { title: 'Page 404' } },
  { path: 'unauthorized', component: PageAccessDeniedComponent, data: { title: 'Page 401' } },
  { path: 'freight-feedback', loadChildren: () => import('./module/freight-feedback/freight-feedback.module').then(m => m.FreightFeedbackModule) },
  // { path: 'freight-audit', loadChildren: () => import('./module/freight-audit/freight-audit.module').then(m => m.FreightAuditModule) },

  { path: '**', redirectTo: '/404' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: false })],
  exports: [RouterModule],
  providers: [ProductService],
})
export class AppRoutingModule { }
