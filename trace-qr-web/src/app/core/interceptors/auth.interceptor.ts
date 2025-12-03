import { Injectable } from '@angular/core';
import {
  HttpInterceptor,HttpRequest,HttpHandler,HttpEvent,HttpErrorResponse} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  private readonly TOKEN_KEY = 'access_token';

  constructor(
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Lấy token trực tiếp từ localStorage để tránh vòng lặp
    const token = localStorage.getItem(this.TOKEN_KEY);

    const authReq = token
      ? req.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        })
      : req;

    return next.handle(authReq).pipe(
      catchError((err: HttpErrorResponse) => {

        // Token hết hạn → xoá token + chuyển login
        if (err.status === 401 || err.status === 403) {
          localStorage.removeItem(this.TOKEN_KEY);
          this.router.navigate(['/auth/login'], {
            queryParams: { sessionExpired: true },
          });
        }

        return throwError(() => err);
      })
    );
  }
}
