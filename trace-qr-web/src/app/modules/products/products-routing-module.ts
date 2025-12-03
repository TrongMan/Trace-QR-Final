// src/app/modules/products/products-routing-module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductListComponent } from './pages/product-list/product-list.component';
import { ProductCreateEditComponent } from './pages/product-create-edit/product-create-edit.component';

const routes: Routes = [
  { path: '', component: ProductListComponent },
  { path: 'new', component: ProductCreateEditComponent },
  { path: ':id/edit', component: ProductCreateEditComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProductsRoutingModule {}
