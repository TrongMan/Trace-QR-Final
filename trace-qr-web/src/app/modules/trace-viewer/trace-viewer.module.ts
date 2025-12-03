import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TraceViewerRoutingModule } from './trace-viewer-routing.module';
import { TracePageComponent } from './trace-page/trace-page.component';

@NgModule({
  imports: [
    CommonModule,
    TraceViewerRoutingModule,
    TracePageComponent, 
  ],
})
export class TraceViewerModule {}
