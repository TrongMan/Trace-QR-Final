import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  Validators,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
})
export class LoginComponent implements OnInit {
  loading = false;
  err = '';
  f!: FormGroup;

  showPassword = false;
  currentYear = new Date().getFullYear(); // dùng cho footer

  private returnUrl = '/dashboard';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.f = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });

    const q = this.route.snapshot.queryParamMap;
    this.returnUrl = q.get('returnUrl') || '/dashboard';

    if (q.get('sessionExpired')) {
      this.err = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
    }
  }

  submit(): void {
    if (this.loading || this.f.invalid) return;

    this.loading = true;
    this.err = '';

    const { email, password } = this.f.value;

    this.auth.login(email, password).subscribe({
      next: () => {
        this.loading = false;

        if (this.returnUrl && this.returnUrl !== '/auth/login') {
          this.router.navigateByUrl(this.returnUrl);
          return;
        }

        this.redirectAfterLogin();
      },
      error: (e) => {
        this.loading = false;

        console.error('Login error >>>', e);
        this.err =
          e?.status === 401
            ? 'Email hoặc mật khẩu không đúng'
            : e?.error?.message || 'Đăng nhập thất bại';
      },
    });
  }

  private redirectAfterLogin(): void {
    if (this.auth.isAdmin) {
      this.router.navigate(['/dashboard']);
    } else if (this.auth.isUser) {
      this.router.navigate(['/trace']);
    } else {
      this.router.navigate(['/trace']);
    }
  }
}
