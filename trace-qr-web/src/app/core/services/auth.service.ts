import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import {jwtDecode }from 'jwt-decode';
import { environment } from '../../../environments/environment';
import { Me } from '../models/auth.models'; 


export interface LoginRes {
  access_token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly base = `${environment.apiBase}/auth`;
  private readonly TOKEN_KEY = 'access_token';

  private meSubject = new BehaviorSubject<Me | null>(null);
  me$ = this.meSubject.asObservable();

  constructor(private http: HttpClient) {
    if ( this.token) {
      this.fetchMe().subscribe();
    }
  }

  
isLoggedIn(): boolean {
  return !!this.token;
}

get currentUser(): Me | null {
  return this.meSubject.value;
}


getCurrentUserEmail(): string | null {
  return this.currentUser?.email ?? null;
}

  // --- LOGIN ---
 

  login(email: string, password: string): Observable<LoginRes> {
  return this.http
    .post<LoginRes>(`${this.base}/login`, { email, password })
    .pipe(
      tap((res) => {
        this.storeToken(res.access_token);
        localStorage.setItem(this.TOKEN_KEY, res.access_token);
        this.fetchMe().subscribe();
      })
    );
}

changePassword(currentPassword: string, newPassword: string) {
  return this.http.post(`${this.base}/change-password`, {
    currentPassword,
    newPassword,
  });
}



  // --- REGISTER ---
  register(email: string, password: string, fullName: string, role?: 'admin' | 'user') {
    return this.http.post(`${this.base}/register`, { email, password, fullName, role });
  }

  // --- FETCH ME ---
  fetchMe(): Observable<Me | null> {
    if (!this.token) {
      this.meSubject.next(null);
      return of(null);
    }
    return this.http.get<Me>(`${this.base}/me`).pipe(
      tap(profile => this.meSubject.next(profile))
    );
  }

  // --- TOKEN HELPERS ---
  get token(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  

  storeToken(t: string) {
    localStorage.setItem(this.TOKEN_KEY, t);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.meSubject.next(null);
  }

  clear() {
    this.logout();
  }

  // --- AUTH STATE ---
  get isAuthenticated(): boolean {
    return !!this.token;
  }

  // --- CLAIMS FROM JWT ---
  get sub(): number | null {
    const t = this.token;
    if (!t) return null;
    try {
      return (jwtDecode(t) as any)?.sub ?? null;
    } catch {
      return null;
    }
  }

  get roles(): string[] {
    const t = this.token;
    if (!t) return [];
    try {
      const p = jwtDecode(t) as any;
      const r = p?.roles || p?.role || [];
      return Array.isArray(r) ? r : [r];
    } catch {
      return [];
    }
  }

  get isAdmin(): boolean {
    return this.roles.includes('admin');
  }

  get isUser(): boolean {
    return this.roles.includes('user');
  }
}
