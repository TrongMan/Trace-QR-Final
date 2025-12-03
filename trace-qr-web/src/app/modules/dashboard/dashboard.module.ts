// src/app/modules/dashboard/dashboard.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { HomeComponent } from './home/home.component';
import { SharedModule } from '../../shared/shared-module';

@NgModule({
  
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,      
    HomeComponent,     
    DashboardRoutingModule,
  ],
})
export class DashboardModule {}
