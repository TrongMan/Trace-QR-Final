// src/app/modules/batches/pages/batch-create-edit/batch-create-edit.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { BatchService, Batch, BatchCreatePayload } from '../../../../core/services/batch.service';
import { ProductService, Product } from '../../../../core/services/product.service';

@Component({
  selector: 'app-batch-create-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './batch-create-edit.component.html',
  styleUrls: ['./batch-create-edit.component.scss'],
})
export class BatchCreateEditComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error: string | null = null;
  isEdit = false;
  id!: number;
  products: Product[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private batchService: BatchService,
    private productService: ProductService,
  ) {}

  ngOnInit(): void {
    // Khởi tạo form
    this.form = this.fb.group({
      batchCode: ['', Validators.required],
      productId: [null, Validators.required],
      productionDate: ['', Validators.required],
      expiryDate: ['', Validators.required],
      
      // [ALABAS UPDATE] Đổi mặc định thành 0 và đơn vị là 'Kg'
      quantity: [0, [Validators.required, Validators.min(0)]],
      unit: ['Kg', Validators.required], // <-- Đã sửa 'Mã QR' thành 'Kg'
    });

    this.loadProducts();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.loadBatch();
    }
  }

  loadProducts(): void {
    this.productService.list().subscribe({
      next: (res) => {
        this.products = Array.isArray(res) ? res : [];
      },
      error: () => {
        console.error('Lỗi tải sản phẩm');
      },
    });
  }

  loadBatch(): void {
    this.loading = true;
    this.batchService.get(this.id).subscribe({
      next: (b: any) => {
        // Xử lý ngày tháng an toàn
        let pDate = '';
        if (b.productionDate) pDate = String(b.productionDate).split('T')[0];

        let eDate = '';
        if (b.expiryDate) eDate = String(b.expiryDate).split('T')[0];

        this.form.patchValue({
          batchCode: b.batchCode,
          productId: b.product?.id || b.productId,
          productionDate: pDate,
          expiryDate: eDate,
          
          // Load dữ liệu cũ lên, nếu không có thì mặc định là Kg
          quantity: b.quantity || 0,
          unit: b.unit || 'Kg', 
        });
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Không tải được thông tin lô hàng.';
        this.loading = false;
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;

    const raw = this.form.value;

    const payload: BatchCreatePayload = {
      batchCode: String(raw.batchCode).trim(),
      productId: Number(raw.productId),
      productionDate: raw.productionDate,
      expiryDate: raw.expiryDate,
      quantity: Number(raw.quantity),
      unit: String(raw.unit).trim(),
    };

    const req$ = this.isEdit
      ? this.batchService.update(this.id, payload)
      : this.batchService.create(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard/batches']);
      },
      error: (err) => {
        console.error('Lỗi lưu batch:', err);
        this.loading = false;
        if (err?.error?.message) {
           this.error = Array.isArray(err.error.message) 
             ? err.error.message.join(', ') 
             : err.error.message;
        } else {
           this.error = 'Đã xảy ra lỗi khi lưu dữ liệu.';
        }
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/dashboard/batches']);
  }
}