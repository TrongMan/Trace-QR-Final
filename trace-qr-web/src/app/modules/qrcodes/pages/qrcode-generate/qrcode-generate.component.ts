// src/app/modules/qrcodes/pages/qrcode-generate/qrcode-generate.component.ts
import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup,Validators,ReactiveFormsModule,} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

// src/app/modules/qrcodes/pages/qrcode-generate/qrcode-generate.component.ts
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
      batchId: [null],
      quantity: [1, [Validators.required, Validators.min(1)]],
    });

    this.loadProducts();
    this.loadBatches();
  }

  loadProducts(): void {
    this.productService.list().subscribe({
      next: (res: any) => (this.products = res),
      error: () => (this.products = []),
    });
  }

  loadBatches(): void {
    this.batchService.list().subscribe({
      next: (res: any) => (this.batches = res),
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
