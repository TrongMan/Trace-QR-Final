import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface UserItem {
  id: number;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly base = `${environment.apiBase}/users`;

  constructor(private http: HttpClient) {}

  list(): Observable<UserItem[]> {
    return this.http.get<UserItem[]>(this.base);
  }

  updateRole(id: number, role: string): Observable<UserItem> {
    return this.http.patch<UserItem>(`${this.base}/${id}`, { role });
  }

  toggleActive(id: number, isActive: boolean): Observable<UserItem> {
    return this.http.patch<UserItem>(`${this.base}/${id}`, { isActive });
  }

  delete(id: number) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
