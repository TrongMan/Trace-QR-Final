import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {  OnInit } from '@angular/core';


@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './about-page.component.html',
  styleUrls: ['./about-page.component.scss'],
})
export class AboutPageComponent implements OnInit {
  showIntro = true;

  ngOnInit(): void {
    setTimeout(() => {
      this.showIntro = false;
    }, 50000); 
  }
}


