import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';



export interface ScanlogSummary {
  todayCount: number;
  recent: Array<{
    id: number;
    createdAt: string;
    location?: string | null;
    device?: string | null;
    qrcode?: {
      code: string;
      product?: { name: string };
    };
  }>;
}
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private base = environment.apiBase;

  constructor(private http: HttpClient) {}

  getScanlogSummary(limit = 5) {
    return this.http.get<{
      todayCount: number;
      recent: Array<{
        id: number;
        createdAt: string;
        location?: string | null;
        device?: string | null;
        qrcode?: {
          code: string;
          product?: { name: string };
        };
      }>;
    }>(`${this.base}/scanlog/dashboard/summary`, {
      params: { limit }
    });
  }
}
