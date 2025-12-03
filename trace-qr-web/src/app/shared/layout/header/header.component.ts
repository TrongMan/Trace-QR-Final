import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AsyncPipe, NgIf } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, NgIf, AsyncPipe],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent {
  menuOpen = false;

  constructor(
    private router: Router,
    private auth: AuthService,
  ) {}

  // stream thông tin user
  get me$() {
    return this.auth.me$;
  }

  // check login (rx state)
  get isLoggedIn() {
    return this.auth.isLoggedIn();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  getAvatarLetter(user: any): string {
    if (!user) return '?';
    const name = (user.fullName || user.email || '').trim();
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  gotoProfile(): void {
    this.menuOpen = false;                   // ĐÓNG DROPDOWN
    this.router.navigate(['/account/profile']);
  }

  logout(): void {
    this.auth.clear();
    this.menuOpen = false;
    this.router.navigate(['/auth/login']);
  }
}
