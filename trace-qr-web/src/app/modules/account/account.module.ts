// src/app/modules/account/account.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile/profile-page.component').then(
        m => m.ProfilePageComponent,
      ),
  },
  // /account -> tự redirect sang /account/profile
  { path: '', pathMatch: 'full', redirectTo: 'profile' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class AccountModule {}
