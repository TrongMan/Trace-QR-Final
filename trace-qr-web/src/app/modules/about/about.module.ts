import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AboutPageComponent } from '../about/pages/about-page/about-page.component';
import { CommonModule } from '@angular/common';

const routes: Routes = [
  {
    path: '',
    component: AboutPageComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,          
    AboutPageComponent,    
    RouterModule.forChild(routes),
  ],
  exports: [RouterModule]
})
export class AboutModule {}
