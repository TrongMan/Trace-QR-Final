// src/app/modules/products/pages/product-create-edit/product-create-edit.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService, Product } from '../../../../core/services/product.service';

@Component({
  selector: 'app-product-create-edit',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './product-create-edit.component.html',
  styleUrls: ['./product-create-edit.component.scss'],
})
export class ProductCreateEditComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error: string | null = null;
  isEdit = false;
  id!: number;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      description: [''],
      certification: [''], // Chứng nhận
      usage: [''],         // Hướng dẫn sử dụng
      ingredients: [''], 
      producer: [''],
      category: [''],
      productStatus: ['Đang kinh doanh'],
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.load();
    }
  }

  load(): void {
    this.loading = true;
    this.productService.get(this.id).subscribe({
      next: (p: any) => {
        this.form.patchValue({
          code: p.sku,
          name: p.name,
          description: p.description || '',
          certification: p.certification || '',
          usage: p.usage || '',
          ingredients: p.ingredients || '',
          producer: p.producer || '',
          category: p.category || '',
          productStatus: p.productStatus || 'Đang kinh doanh',
        });
        this.loading = false;
      },
      error: () => {
        this.error = 'Không tải được sản phẩm.';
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

  const val = this.form.value;


  const payload = {
    sku: val.code,
    name: val.name,
    description: val.description || '',
    certification: val.certification || '',
      usage: val.usage || '',
      ingredients: val.ingredients || '',
      producer: val.producer || '',
          category: val.category || '',
          productStatus: val.productStatus || '',
  };

  const req$ = this.isEdit
    ? this.productService.update(this.id, payload)
    : this.productService.create(payload);

  req$.subscribe({
    next: (product: Product) => {
      if (!this.selectedFile) {
        this.loading = false;
        this.router.navigate(['/dashboard/products'], {
          queryParams: {
            success: this.isEdit
              ? 'Cập nhật sản phẩm thành công.'
              : 'Tạo sản phẩm thành công.',
          }
        });
        return;
      }

    
      const fd = new FormData();
      fd.append('file', this.selectedFile);

      this.productService.uploadImage(product.id, fd).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/dashboard/products'], {
            queryParams: {
              success: this.isEdit
                ? 'Cập nhật sản phẩm + ảnh thành công.'
                : 'Tạo sản phẩm + ảnh thành công.',
            }
          });
        },
        error: () => {
          this.loading = false;
          this.error = 'Sản phẩm đã lưu nhưng upload ảnh thất bại.';
        }
      });
    },

    error: (err) => {
      this.loading = false;
      this.error =
        err?.error?.message ||
        'Lưu sản phẩm thất bại.';
    },
  });
}
selectedFile: File | null = null;

onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) {
    this.selectedFile = null;
    return;
  }
  this.selectedFile = input.files[0];
}

cancel(): void {
    this.router.navigate(['/dashboard/products']);
  }
}

