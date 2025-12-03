// src/app/modules/qrcodes/qrcodes-routing-module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { QRCodeListComponent } from './pages/qrcode-list/qrcode-list.component';
import { QRCodeGenerateComponent } from './pages/qrcode-generate/qrcode-generate.component';

const routes: Routes = [
  {
    path: '',
    component: QRCodeListComponent,
  },
  {
    path: 'generate',
    component: QRCodeGenerateComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QRCodesRoutingModule {}
