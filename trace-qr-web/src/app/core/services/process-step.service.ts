import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProcessStepService {
  private base = `${environment.apiBase}/process-step`;
  constructor(private http: HttpClient) {}
  list(params?: any) { return this.http.get(this.base, { params }); }
  create(dto: any) { return this.http.post(this.base, dto); }
  update(id: number, dto: any) { return this.http.patch(`${this.base}/${id}`, dto); }
  remove(id: number) { return this.http.delete(`${this.base}/${id}`); }
}
