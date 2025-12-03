import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface QRCodeItem {
  id: number;
  code: string;
  productId: number;
  batchId?: number | null;
  createdAt: string;
}


export interface QRCodeListResponse {
  total: number;
  items: QRCodeItem[];
}

@Injectable({ providedIn: 'root' })
export class QRCodeService {
  private readonly base = `${environment.apiBase}/qrcode`;

  constructor(private http: HttpClient) {}

  list(params: { page?: number; limit?: number; search?: string } = {}): Observable<QRCodeListResponse> {
    let httpParams = new HttpParams();

    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        httpParams = httpParams.set(k, String(v));
      }
    });

    return this.http.get<QRCodeListResponse>(this.base, { params: httpParams });
  }

  create(
    productId: number,
    batchId: number | null,
    quantity: number,
  ): Observable<QRCodeItem[] | QRCodeItem> {
    return this.http.post<QRCodeItem[] | QRCodeItem>(this.base, {
      productId,
      batchId,
      quantity,
    });
  }

  getById(id: number): Observable<QRCodeItem> {
    return this.http.get<QRCodeItem>(`${this.base}/${id}`);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
