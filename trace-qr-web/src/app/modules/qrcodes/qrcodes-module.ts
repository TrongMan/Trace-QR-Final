// src/app/modules/qrcodes/qrcodes-module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { QRCodesRoutingModule } from './qrcodes-routing-module';
import { QRCodeListComponent } from './pages/qrcode-list/qrcode-list.component';
import { QRCodeGenerateComponent } from './pages/qrcode-generate/qrcode-generate.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    QRCodesRoutingModule,
    QRCodeListComponent,
    QRCodeGenerateComponent,
  ],
})
export class QRCodesModule {}
