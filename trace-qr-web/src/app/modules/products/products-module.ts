// src/app/modules/products/products-module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ProductsRoutingModule } from './products-routing-module';
import { ProductListComponent } from './pages/product-list/product-list.component';
import { ProductCreateEditComponent } from './pages/product-create-edit/product-create-edit.component';

@NgModule({
  // standalone component
  declarations: [],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    ProductsRoutingModule,
    ProductListComponent,
    ProductCreateEditComponent,
  ],
})
export class ProductsModule {}
