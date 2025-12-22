// src/app/modules/batches/pages/batch-list/batch-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { BatchService, Batch } from '../../../../core/services/batch.service';

@Component({
  selector: 'app-batch-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './batch-list.component.html',
  styleUrls: ['./batch-list.component.scss'],
})
export class BatchListComponent implements OnInit {
  loading = false;
  error: string | null = null;
  success: string | null = null;

  batches: Batch[] = [];

  // search + pagination 
  search = '';
  filtered: Batch[] = [];
  paged: Batch[] = [];
  page = 1;
  pageSize = 10;
  totalPages = 1;
  pages: number[] = [];

  constructor(
    private batchService: BatchService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // đọc message success 
    this.route.queryParamMap.subscribe((params) => {
      const msg = params.get('success');
      this.success = msg;
    });

    this.fetch();
  }

  fetch(): void {
    this.loading = true;
    this.error = null;

    this.batchService.list({ limit: 1000 }).subscribe({
      next: (res) => {
        console.log('Số lượng lô hàng API trả về:', res.length);
        this.batches = res;
        this.loading = false;
        this.applyFilterAndPaging();
      },
      error: () => {
        this.error = 'Không tải được danh sách lô.';
        this.loading = false;
      },
    });
  }

  // gọi khi gõ search
  onSearch(term: string): void {
    this.search = term;
    this.page = 1;
    this.applyFilterAndPaging();
  }

  // gom filter + phân trang 
  private applyFilterAndPaging(): void {
    const keyword = this.search.trim().toLowerCase();

    if (keyword) {
      this.filtered = this.batches.filter((b) => {
        const batchCode = (b.batchCode || '').toLowerCase();
        const productName = (b.product?.name || '').toLowerCase();
        const productSku = (b.product?.sku || '').toLowerCase();
        return (
          batchCode.includes(keyword) ||
          productName.includes(keyword) ||
          productSku.includes(keyword)
        );
      });
    } else {
      this.filtered = [...this.batches];
    }

    const total = this.filtered.length;
    this.totalPages = Math.max(1, Math.ceil(total / this.pageSize));
    if (this.page > this.totalPages) this.page = this.totalPages;

    const start = (this.page - 1) * this.pageSize;
    this.paged = this.filtered.slice(start, start + this.pageSize);

    // đơn giản: hiện hết số trang 
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages || p === this.page) return;
    this.page = p;
    this.applyFilterAndPaging();
  }

  gotoCreate(): void {
    this.router.navigate(['/dashboard/batches/new']);
  }

  goEdit(b: Batch): void {
    this.router.navigate(['/dashboard/batches', b.id, 'edit']);
  }

  trackById(_index: number, item: Batch): number {
    return item.id;
  }
  remove(b: Batch): void {
  if (!confirm('Bạn chắc chắn muốn xoá lô hàng này?')) return;

  this.loading = true;
  this.batchService.remove(b.id).subscribe({
    next: () => this.fetch(),
    error: () => {
      this.loading = false;
      this.error = 'Xoá lô hàng thất bại.';
    },
  });
}

}
