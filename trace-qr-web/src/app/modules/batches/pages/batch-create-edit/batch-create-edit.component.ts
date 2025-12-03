// src/app/modules/batches/pages/batch-create-edit/batch-create-edit.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BatchService, Batch, BatchCreatePayload } from '../../../../core/services/batch.service';
import { ProductService, Product } from '../../../../core/services/product.service';
import { Observable, map } from 'rxjs';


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
    this.form = this.fb.group({
      batchCode: ['', Validators.required],
      productId: [null, Validators.required],
      productionDate: ['', Validators.required],
      expiryDate: ['', Validators.required],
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
      next: (res) => (this.products = res),
      error: () => {
        this.error = 'Không tải được danh sách sản phẩm.';
      },
    });
  }

  loadBatch(): void {
    this.loading = true;
    this.batchService.get(this.id).subscribe({
      next: (b: Batch) => {
        this.form.patchValue({
          batchCode: b.batchCode,
          productId: b.product?.id,
          productionDate: b.productionDate,
          expiryDate: b.expiryDate,
        });
        this.loading = false;
      },
      error: () => {
        this.error = 'Không tải được batch.';
        this.loading = false;
      },
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;

    const raw = this.form.value;

    const payload: BatchCreatePayload = {
      batchCode: raw.batchCode,
      productId: Number(raw.productId),
      productionDate: raw.productionDate,
      expiryDate: raw.expiryDate,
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
        console.error('Batch save error', err);
        this.loading = false;

        if (err?.status === 401 || err?.status === 403) {
          this.error = 'Phiên đăng nhập hết hạn hoặc không có quyền.';
        } else if (err?.error?.message) {
          this.error = Array.isArray(err.error.message)
            ? err.error.message.join('; ')
            : err.error.message;
        } else {
          this.error = 'Lưu batch thất bại.';
        }
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/dashboard/batches']);
  }
}
