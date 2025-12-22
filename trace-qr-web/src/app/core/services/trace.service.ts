import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

// src/app/core/services/trace.service.ts

export interface TraceStep {
  id: number;
  order: number;
  stepName: string;

  description?: string | null;
  performedAt?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;

 
  
  name?: string | null;

  // dùng ở {{ s.description || s.note }}
  note?: string | null;

  // dùng ở (s.performedAt || s.createdAt)
  createdAt?: string | null;

  // dùng ở s.location
  location?: string | null;
}


export interface TraceBatch {
  id: number;
  batchCode: string;
  code?: string | null;

  productionDate: string | null;
  expiryDate: string | null;
  steps: TraceStep[];

  

  quantity?: number | null;
  unit?: string | null;
}

export interface TraceScanLog {
  at: string | null;
  ip?: string;
  ua?: string;
}

export interface TraceProduct {
  id: number;
  name: string;
  sku: string | null;
  imageUrl: string | null;
  description: string | null;

  origin?: string | null;

  certification?: string | null;
  usage?: string | null;
  ingredients?: string | null;
  producer?: string | null;      // Nhà sản xuất
  category?: string | null;      // Loại sản phẩm
  productStatus?: string | null; // Trạng thái

  owner?: any;
}

export interface TraceResponse {
  code: string;

  product: TraceProduct;

  batches: TraceBatch[];


  scanLogs: TraceScanLog[];

  
  steps?: TraceStep[];
  scans?: any[];

  activeBatchCode?: string;
}



@Injectable({ providedIn: 'root' })
export class TraceService {
  private readonly pub = `${environment.apiBase}/public`;

  constructor(private http: HttpClient) {}

  traceByCode(code: string): Observable<TraceResponse> {
  const safeCode = encodeURIComponent(code.trim());
  return this.http.get<TraceResponse>(`${this.pub}/trace/${safeCode}`);
}

}
