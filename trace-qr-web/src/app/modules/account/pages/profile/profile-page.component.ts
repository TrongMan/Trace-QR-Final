import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Me } from '../../../../core/models/auth.models';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.scss'],
})
export class ProfilePageComponent implements OnInit {
  me: Me | null = null;

  f!: FormGroup;
  submitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(private fb: FormBuilder, private auth: AuthService) {}

  ngOnInit(): void {
    // form đổi mật khẩu
    this.f = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
    });

    // lấy thông tin user hiện tại
    this.auth.me$.subscribe((me) => {
      this.me = me;
    });
  }

  get currentPasswordCtrl() {
    return this.f.get('currentPassword');
  }

  get newPasswordCtrl() {
    return this.f.get('newPassword');
  }

  submit(): void {
    if (this.f.invalid || !this.me) return;

    this.errorMessage = '';
    this.successMessage = '';
    this.submitting = true;

    const { currentPassword, newPassword } = this.f.value;

    // nếu sau này có API changePassword thì thay đoạn này
    const changePassword$ = (this.auth as any).changePassword
      ? (this.auth as any).changePassword(currentPassword, newPassword)
      : null;

    if (changePassword$) {
      changePassword$.subscribe({
        next: () => {
          this.submitting = false;
          this.successMessage = 'Đổi mật khẩu thành công.';
          this.f.reset();
        },
        error: (err: any) => {
          this.submitting = false;
          this.errorMessage =
            err?.error?.message || 'Không thể đổi mật khẩu, thử lại sau.';
        },
      });
    } else {
      // demo fallback nếu chưa có API
      setTimeout(() => {
        this.submitting = false;
        this.successMessage =
          'Đã gửi yêu cầu đổi mật khẩu (demo – chưa nối API).';
        this.f.reset();
      }, 600);
    }
  }
}
