import { Component, OnInit } from '@angular/core';
import {FormBuilder, Validators, FormGroup,ReactiveFormsModule,} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  imports: [CommonModule, ReactiveFormsModule],
})
export class RegisterComponent implements OnInit {
  f!: FormGroup;
  loading = false;
  err = '';
  success = '';

  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.f = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    });
  }

  submit(): void {
    if (this.loading || this.f.invalid) return;

    const { fullName, email, password, confirmPassword } = this.f.value;

    if (password !== confirmPassword) {
      this.err = 'Mật khẩu xác nhận không khớp';
      return;
    }

    this.loading = true;
    this.err = '';
    this.success = '';

    this.auth.register(email, password, fullName, 'user').subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Đăng ký thành công. Vui lòng đăng nhập.';
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 800);
      },
      error: (e) => {
        this.loading = false;
        this.err = e?.error?.message || 'Đăng ký thất bại';
      },
    });
  }
}
