// src/app/modules/qrcodes/pages/qrcode-list/qrcode-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { QRCodeService } from '../../../../core/services/qrcode.service';

export interface QRCodeItem {
  id: number;
  code: string;
  batchId?: number | null;
  createdAt: string;
}

@Component({
  selector: 'app-qrcode-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './qrcode-list.component.html',
  styleUrls: ['./qrcode-list.component.scss'],
})
export class QRCodeListComponent implements OnInit {
  loading = false;
  error: string | null = null;
  success: string | null = null;         

  items: QRCodeItem[] = [];
  filtered: QRCodeItem[] = [];
  paged: QRCodeItem[] = [];

  search = '';

  page = 1;
  pageSize = 10;
  totalPages = 1;
  pages: number[] = [];

  constructor(
    private qrService: QRCodeService,
    private router: Router,
    private route: ActivatedRoute,        
  ) {}

  ngOnInit(): void {
    // đọc message success nếu có (vd sau khi generate xong redirect về list)
    this.route.queryParamMap.subscribe((params) => {
      this.success = params.get('success');
    });

    this.fetch();
  }

  fetch(): void {
    this.loading = true;
    this.error = null;

    this.qrService.list().subscribe({
      next: (res: any) => {
        this.items = res.items ?? res ?? [];
        this.filtered = [...this.items];
        this.page = 1;
        this.rebuildPaging();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        if (err?.status === 401 || err?.status === 403) {
          this.error = 'Bạn không có quyền xem danh sách QR code.';
        } else {
          this.error = 'Không tải được danh sách QR code.';
        }
      },
    });
  }

  onSearch(raw: string): void {
    this.search = raw;
    const q = (raw || '').trim().toLowerCase();

    if (!q) {
      this.filtered = [...this.items];
    } else {
      this.filtered = this.items.filter((item) => {
        const code = (item.code || '').toLowerCase();
        const batch = String(item.batchId ?? '').toLowerCase();
        return code.includes(q) || batch.includes(q);
      });
    }

    this.page = 1;
    this.rebuildPaging();
  }

  rebuildPaging(): void {
    const total = this.filtered.length;
    this.totalPages = Math.max(1, Math.ceil(total / this.pageSize));
    if (this.page > this.totalPages) {
      this.page = this.totalPages;
    }

    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paged = this.filtered.slice(start, end);

    this.pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      this.pages.push(i);
    }
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages || p === this.page) return;
    this.page = p;
    this.rebuildPaging();
  }

  gotoGenerate(): void {
    this.router.navigate(['/dashboard/qrcodes/generate']);
  }

  // dùng cho (click)="openTrace(q)" trong HTML
  openTrace(q: QRCodeItem): void {
    if (!q.code) return;

    // admin trace viewer
    this.router.navigate(['/dashboard/trace-viewer'], {
      queryParams: { code: q.code },
    });
  }

  trackById(_index: number, item: QRCodeItem): number {
    return item.id;
  }
}
