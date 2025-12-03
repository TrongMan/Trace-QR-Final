import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardLayoutComponent } from '../../shared/layout/dashboard-layout.component';
import { HomeComponent } from './home/home.component';

const routes: Routes = [
  {
    path: '',
    component: DashboardLayoutComponent,
    children: [
      // ====== HOME (MỚI) ======
      {
        path: '',
        component: HomeComponent, 
      },

      {
        path: 'products',
        loadChildren: () =>
          import('../products/products-module').then(
            (m) => m.ProductsModule,
          ),
      },
      {
        path: 'batches',
        loadChildren: () =>
          import('../batches/batches-module').then(
            (m) => m.BatchesModule,
          ),
      },
      {
        path: 'qrcodes',
        loadChildren: () =>
          import('../qrcodes/qrcodes-module').then(
            (m) => m.QRCodesModule,
          ),
      },
      {
        path: 'trace-viewer',
        loadChildren: () =>
          import('../trace-viewer/trace-viewer.module').then(
            (m) => m.TraceViewerModule,
          ),
      },

      {
        path: 'users',
        loadChildren: () =>
          import('../users/user.module').then(m => m.UsersModule),
      },

      {
  path: 'account/profile',
  loadComponent: () =>
    import('../account/pages/profile/profile-page.component').then(
      (m) => m.ProfilePageComponent,
    ),
},

    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardRoutingModule {}
