// src/app/core/services/batch.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

// Interface định nghĩa dữ liệu trả về từ Server
export interface Batch {
  id: number;
  batchCode: string;
  productionDate: string; // ISO string
  expiryDate: string;     // ISO string
  deletedAt: string | null;
  
  // Thông tin sản phẩm đi kèm
  product?: {
    id: number;
    name: string;
    sku: string;
    deletedAt: string | null;
  };

  // [ALABAS CONFIRMED] Các trường mới
  quantity?: number;
  unit?: string;
}

// Interface định nghĩa dữ liệu gửi đi khi Tạo mới
export interface BatchCreatePayload {
  batchCode: string;
  productId: number;
  productionDate: string;
  expiryDate: string;
  quantity?: number;
  unit?: string;
}

// Interface định nghĩa phản hồi danh sách (phân trang)
export interface BatchListResponse {
  total: number;
  items: Batch[];
}

@Injectable({ providedIn: 'root' })
export class BatchService {
  private readonly base = `${environment.apiBase}/batch`;

  constructor(private http: HttpClient) {}

  /**
   * Lấy danh sách Lô hàng (chỉ trả về mảng items)
   * Dùng cho Dropdown hoặc danh sách đơn giản
   */
  list(params: Record<string, any> = {}): Observable<Batch[]> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        p = p.set(k, String(v));
      }
    });

    return this.http
      .get<BatchListResponse>(this.base, { params: p })
      .pipe(
        map((res) => {
          // Logic map an toàn: Ưu tiên res.items, nếu không có thì trả về mảng rỗng
          return res?.items || [];
        })
      );
  }

  /**
   * Lấy danh sách Lô hàng (trả về full data phân trang)
   * Dùng cho bảng dữ liệu có phân trang (Pagination)
   */
  listRaw(params: any = {}): Observable<BatchListResponse> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) p = p.set(k, String(v));
    });

    return this.http.get<BatchListResponse>(this.base, { params: p });
  }

  // Helper lấy tất cả (không phân trang)
  listAll() {
    return this.listRaw({ limit: 9999 });
  }

  // Lấy chi tiết 1 lô
  get(id: number): Observable<Batch> {
    return this.http.get<Batch>(`${this.base}/${id}`);
  }

  // Tạo mới
  create(dto: BatchCreatePayload): Observable<Batch> {
    return this.http.post<Batch>(this.base, dto);
  }

  // Cập nhật (Sử dụng Partial để cho phép gửi thiếu trường nếu cần)
  update(id: number, dto: Partial<BatchCreatePayload>): Observable<Batch> {
    return this.http.patch<Batch>(`${this.base}/${id}`, dto);
  }

  // Xóa
  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}