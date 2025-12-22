// src/app/modules/qrcodes/pages/qrcode-generate/qrcode-generate.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

import { QRCodeService, QRCodeItem } from '../../../../core/services/qrcode.service';
import { ProductService } from '../../../../core/services/product.service';
import { BatchService } from '../../../../core/services/batch.service';

@Component({
  selector: 'app-qrcode-generate',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './qrcode-generate.component.html',
  styleUrls: ['./qrcode-generate.component.scss'],
})
export class QRCodeGenerateComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error: string | null = null;
  generated: QRCodeItem[] = [];

  products: any[] = [];
  batches: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private qrService: QRCodeService,
    private productService: ProductService,
    private batchService: BatchService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      productId: [null, Validators.required],
      batchId: [null], // Lô hàng (Optional)
      quantity: [1, [Validators.required, Validators.min(1)]],
    });

    this.loadProducts();

    // [ALABAS LOGIC] Lắng nghe sự thay đổi của Dropdown Sản phẩm
    this.form.get('productId')?.valueChanges.subscribe((pid) => {
      // 1. Reset danh sách lô và giá trị ô Lô đang chọn
      this.batches = [];
      this.form.get('batchId')?.setValue(null);

      // 2. Nếu có ID sản phẩm -> Gọi API lấy lô của sản phẩm đó
      if (pid) {
        this.loadBatches(pid);
      }
    });
  }

  loadProducts(): void {
    this.productService.list().subscribe({
      next: (res: any) => (this.products = res),
      error: () => (this.products = []),
    });
  }

  // [ALABAS UPDATE] Hàm load lô nhận vào productId
  loadBatches(productId: number): void {
    // Gọi API list với tham số productId để lọc
    this.batchService.list({ productId }).subscribe({
      next: (res: any) => {
        // Handle trường hợp API trả về mảng hoặc object { items: [] }
        this.batches = Array.isArray(res) ? res : (res.items || []);
      },
      error: () => (this.batches = []),
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;
    this.generated = [];

    const { productId, batchId, quantity } = this.form.value;

    this.qrService.create(productId, batchId || null, quantity).subscribe({
      next: (res) => {
        this.generated = Array.isArray(res) ? res : [res];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 401 || err.status === 403) {
          this.error = 'Phiên đăng nhập hết hạn hoặc không có quyền.';
        } else {
          this.error = 'Sinh QR code thất bại.';
        }
      },
    });
  }

  back(): void {
    this.router.navigate(['/dashboard/qrcodes']);
  }
}