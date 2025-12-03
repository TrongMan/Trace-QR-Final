import { Component, OnInit } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { ProductService, Product } from '../../../../core/services/product.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'],
})
export class ProductListComponent implements OnInit {
  loading = false;
  error: string | null = null;
  success: string | null = null;

  products: Product[] = [];     
  filtered: Product[] = [];     
  paged: Product[] = [];       

  // pagination state
  search = '';
  page = 1;
  pageSize = 10;
  totalPages = 1;

  constructor(
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.success = params.get('success');
    });

    this.fetch();
  }

  fetch(): void {
    this.loading = true;
    this.error = null;

    this.productService.list().subscribe({
      next: (res) => {
        this.products = res || [];
        this.page = 1;
        this.applyFilter();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 403) {
          this.error = 'Bạn không có quyền xem danh sách sản phẩm.';
        } else {
          this.error = 'Không tải được danh sách sản phẩm.';
        }
      },
    });
  }

  
  // SEARCH + PAGINATION
  onSearch(term: string): void {
    this.search = term;
    this.page = 1;
    this.applyFilter();
  }

  private applyFilter(): void {
    const term = this.search.trim().toLowerCase();

    let data = this.products;

    if (term) {
      data = data.filter(p => {
        const name = (p.name || '').toLowerCase();
        const sku = (p.sku || '').toLowerCase();
        return name.includes(term) || sku.includes(term);
      });
    }

    this.filtered = data;

    this.totalPages = Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
    if (this.page > this.totalPages) this.page = this.totalPages;

    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paged = this.filtered.slice(start, end);
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages || p === this.page) return;
    this.page = p;
    this.applyFilter();
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  
  // REMOVE + NAVIGATION
  remove(p: Product): void {
  if (!confirm(`Bạn chắc chắn muốn xoá sản phẩm "${p.name}"?`)) return;

  this.loading = true;
  this.error = null;
  this.success = null;

  this.productService.remove(p.id).subscribe({
    next: () => {
      this.success = 'Xoá sản phẩm thành công.';
      this.fetch();
    },
    error: () => {
      this.loading = false;
      this.error = 'Xoá sản phẩm thất bại.';
    },
  });
}


  gotoCreate(): void {
    this.router.navigate(['new'], { relativeTo: this.route });
  }

  gotoEdit(p: Product): void {
    this.router.navigate([p.id, 'edit'], { relativeTo: this.route });
  }
}
