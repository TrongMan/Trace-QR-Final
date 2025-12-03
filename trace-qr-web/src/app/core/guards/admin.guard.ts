import { Injectable } from '@angular/core';
import {CanActivate,CanActivateChild,Router,UrlTree,ActivatedRouteSnapshot,RouterStateSnapshot,} from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate, CanActivateChild {
  constructor(
    private auth: AuthService,
    private router: Router,
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): boolean | UrlTree {
    // chưa login → đá về login như AuthGuard
    if (!this.auth.isAuthenticated) {
      return this.router.parseUrl(
        `/auth/login?returnUrl=${encodeURIComponent(state.url)}`,
      );
    }

    // đã login + là admin → OK
    if (this.auth.isAdmin) {
      return true;
    }

    // đã login nhưng không phải admin → đá sang giao diện user
    return this.router.parseUrl('/trace');
  }

  canActivateChild(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): boolean | UrlTree {
    return this.canActivate(route, state);
  }
}
