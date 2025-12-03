import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BatchListComponent } from './pages/batch-list/batch-list.component';
import { BatchCreateEditComponent } from './pages/batch-create-edit/batch-create-edit.component';

const routes: Routes = [
  { path: '', component: BatchListComponent },
  { path: 'new', component: BatchCreateEditComponent },
  { path: ':id/edit', component: BatchCreateEditComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BatchesRoutingModule {}
