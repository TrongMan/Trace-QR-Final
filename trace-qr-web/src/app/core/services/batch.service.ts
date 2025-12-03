import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
export interface Batch {
  id: number;
  batchCode: string;
  productionDate: string;
  expiryDate: string;
  deletedAt: string | null;
  product?: {
    id: number;
    name: string;
    sku: string;
    deletedAt: string | null;
  };
}
export interface BatchCreatePayload {
  batchCode: string;
  productId: number;
  productionDate: string;
  expiryDate: string;
}
interface BatchListResponse {
  total: number;
  items: Batch[];
}
@Injectable({ providedIn: 'root' })
export class BatchService {
  private readonly base = `${environment.apiBase}/batch`;
  constructor(private http: HttpClient) {}
  list(params: Record<string, any> = {}): Observable<Batch[]> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        p = p.set(k, String(v));
      }
    });
    return this.http
      .get<BatchListResponse>(this.base, { params: p })
      .pipe(map((res) => res.items));
  }

  listRaw(params: any = {}): Observable<BatchListResponse> {
  let p = new HttpParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) p = p.set(k, String(v));
  });

  return this.http.get<BatchListResponse>(this.base, { params: p });
}

listAll() {
  return this.listRaw({ limit: 9999 });
}

  get(id: number): Observable<Batch> {
    return this.http.get<Batch>(`${this.base}/${id}`);
  }
  create(dto: BatchCreatePayload): Observable<Batch> {
    return this.http.post<Batch>(this.base, dto);
  }
  update(id: number, dto: BatchCreatePayload): Observable<Batch> {
    return this.http.patch<Batch>(`${this.base}/${id}`, dto);
  }
  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
