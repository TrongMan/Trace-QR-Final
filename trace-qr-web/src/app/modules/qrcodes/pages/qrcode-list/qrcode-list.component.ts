import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';

// Import Interface chuẩn từ Service
import { QRCodeService, QRCodeItem } from '../../../../core/services/qrcode.service';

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

  items: QRCodeItem[] = []; // Dữ liệu hiển thị trực tiếp (Không dùng paged/filtered nữa)
  
  search = '';
  page = 1;
  pageSize = 8;
  totalItems = 0; // Tổng số bản ghi thực tế từ server
  totalPages = 1;
  pages: number[] = [];

  constructor(
    private qrService: QRCodeService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.success = params.get('success');
    });
    this.fetch();
  }

  fetch(): void {
    this.loading = true;
    this.error = null;

    // [QUAN TRỌNG] Gửi tham số lên server để phân trang đúng
    this.qrService.list({
      page: this.page,
      limit: this.pageSize,
      q: this.search
    }).subscribe({
      next: (res: any) => {
        // Backend trả về { items: [], total: number }
        this.items = res.items ?? [];
        this.totalItems = res.total || 0;
        
        this.calculatePages();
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
    this.page = 1; 
    this.fetch(); // Gọi lại server để tìm kiếm
  }

  calculatePages(): void {
    this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
    this.pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
        this.pages.push(i);
    }
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages || p === this.page) return;
    this.page = p;
    this.fetch(); // [QUAN TRỌNG] Gọi lại API khi chuyển trang
  }

  gotoGenerate(): void {
    this.router.navigate(['/dashboard/qrcodes/generate']);
  }

  // [ALABAS ĐÃ SỬA] Hàm này giúp chuyển trang trên cùng 1 tab
  openTrace(q: QRCodeItem): void {
    if (!q.code) return;
    
    // Dùng Router của Angular để chuyển hướng mượt mà
    this.router.navigate(['/dashboard/trace-viewer'], { 
      queryParams: { code: q.code } 
    });
  }

  onDelete(id: number): void {
    if (confirm('⚠️ CẢNH BÁO: Ngài có chắc chắn muốn xóa mã QR này không? Hành động này không thể hoàn tác.')) {
      this.qrService.delete(id).subscribe({
        next: () => {
          alert('Đã xóa thành công!');
          this.fetch(); // Tải lại danh sách ngay lập tức
        },
        error: (err) => {
          console.error(err);
          alert('Lỗi: Không thể xóa mã QR này (Có thể do mạng hoặc quyền hạn).');
        }
      });
    }
  }

  trackById(_index: number, item: QRCodeItem): number {
    return item.id;
  }
}