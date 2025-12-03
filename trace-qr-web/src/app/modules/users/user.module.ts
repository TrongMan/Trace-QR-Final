// src/app/modules/users/users.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserListComponent } from './pages/user-list/user-list.component';

const routes: Routes = [
  {
    path: '',
    component: UserListComponent,
  },
];

@NgModule({
  imports: [
    RouterModule.forChild(routes),
    UserListComponent, // vì là standalone
  ],
})
export class UsersModule {}
