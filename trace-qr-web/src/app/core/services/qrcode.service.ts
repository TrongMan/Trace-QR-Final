import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

// [QUAN TRỌNG] Interface này phải đầy đủ
export interface QRCodeItem {
  id: number;
  code: string;
  productId: number;
  batchId?: number | null;
  createdAt: string;

  product?: {
    id: number;
    name: string;
    sku?: string;
  };
  
  batch?: {
    id: number;
    batchCode: string;
  };
}

export interface QRCodeListResponse {
  total: number;
  items: QRCodeItem[];
  page?: number;
  limit?: number;
}

@Injectable({ providedIn: 'root' })
export class QRCodeService {
  private readonly base = `${environment.apiBase}/qrcode`;

  constructor(private http: HttpClient) {}

  list(params: any = {}): Observable<QRCodeListResponse> {
    let httpParams = new HttpParams();

    if (params.page) httpParams = httpParams.set('page', String(params.page));
    if (params.limit) httpParams = httpParams.set('limit', String(params.limit));
    
    // Map search -> q
    if (params.q) {
        httpParams = httpParams.set('q', String(params.q));
    } else if (params.search) {
        httpParams = httpParams.set('q', String(params.search));
    }

    if (params.sort) httpParams = httpParams.set('sort', String(params.sort));
    if (params.productId) httpParams = httpParams.set('productId', String(params.productId));
    if (params.batchId) httpParams = httpParams.set('batchId', String(params.batchId));

    return this.http.get<QRCodeListResponse>(this.base, { params: httpParams });
  }

  create(
    productId: number,
    batchId: number | null,
    quantity: number,
  ): Observable<QRCodeItem[] | QRCodeItem> {
    return this.http.post<QRCodeItem[] | QRCodeItem>(this.base, {
      productId: Number(productId),
      batchId: batchId ? Number(batchId) : null,
      quantity: Number(quantity),
    });
  }

  getById(id: number): Observable<QRCodeItem> {
    return this.http.get<QRCodeItem>(`${this.base}/${id}`);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}