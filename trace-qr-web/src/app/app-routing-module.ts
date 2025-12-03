
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { AdminGuard } from './core/guards/admin.guard';

const routes: Routes = [
  // Mặc định → về login
  { path: '', pathMatch: 'full', redirectTo: 'about' },

  // PUBLIC

  {
    path: 'about',
    loadChildren: () =>
      import('./modules/about/about.module').then(m => m.AboutModule),
  }, 
  {
    path: 'auth',
    loadChildren: () =>
      import('./modules/auth/auth-module').then(m => m.AuthModule),
  },
  {
    path: 'trace',
    loadChildren: () =>
      import('./modules/trace-viewer/trace-viewer.module').then(
        m => m.TraceViewerModule
      ),
  },

  // PRIVATE (ADMIN ONLY)
  {
    path: 'dashboard',
    canActivate: [AuthGuard, AdminGuard],
    canActivateChild: [AdminGuard],
    loadChildren: () =>
      import('./modules/dashboard/dashboard.module').then(
        m => m.DashboardModule
      ),
  },

  {
    path: 'account',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('../app/modules/account/account.module').then(m => m.AccountModule),
  },

  // ADMIN
  {
    path: 'dashboard',
    canActivate: [AuthGuard, AdminGuard],
    canActivateChild: [AdminGuard],
    loadChildren: () =>
      import('./modules/dashboard/dashboard.module').then(
        m => m.DashboardModule,
      ),
  },
 
  {
    path: 'account',
    canActivate: [AuthGuard],          // phải đăng nhập mới xem profile
    loadChildren: () =>
      import('./modules/account/account.module').then(
        m => m.AccountModule,
      ),
  
  
    },
  
  
  { path: '**', redirectTo: 'auth/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}

