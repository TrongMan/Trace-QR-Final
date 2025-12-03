import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TracePageComponent } from './trace-page/trace-page.component';

const routes: Routes = [
  {
    path: '',
    component: TracePageComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TraceViewerRoutingModule {}
