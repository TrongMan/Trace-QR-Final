import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { BatchesRoutingModule } from './batches-routing-module';
import { BatchListComponent } from './pages/batch-list/batch-list.component';
import { BatchCreateEditComponent } from './pages/batch-create-edit/batch-create-edit.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,

    BatchesRoutingModule,
    BatchListComponent,
    BatchCreateEditComponent,
  ],
})
export class BatchesModule {}
