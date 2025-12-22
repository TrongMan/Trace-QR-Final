import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  TraceService,
  TraceResponse,
  TraceStep,
} from '../../../core/services/trace.service';
import { QRCodeModule } from 'angularx-qrcode';
import { AuthService } from '../../../core/services/auth.service';
import { Me } from '../../../core/models/auth.models';
import { HeaderComponent } from '../../../shared/layout/header/header.component';

// QR scan lib
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'app-trace-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, QRCodeModule, HeaderComponent],
  templateUrl: './trace-page.component.html',
  styleUrls: ['./trace-page.component.scss'],
})
export class TracePageComponent implements OnInit, OnDestroy {
  f!: FormGroup;
  result: TraceResponse | null = null;
  loading = false;
  error = '';

  // trạng thái user
  isLoggedIn = false;
  userEmail: string | null = null;
  isPublic = false;

  me: Me | null = null;
  menuOpen = false;

  // QR scan
  isScanning = false;
  scanLoading = false;
  scanError = '';
  lastScannedCode: string | null = null;
  private qrScanner: any = null;
  activeBatchCode: string | null = null;


  constructor(
    private readonly fb: FormBuilder,
    private readonly trace: TraceService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly auth: AuthService
  ) {
    this.f = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
    });
  }

  ngOnInit(): void {
    // đang ở /trace hay không
    const rootSegment = this.route.snapshot.pathFromRoot[1];
    const rootPath = rootSegment?.routeConfig?.path;
    this.isPublic = rootPath === 'trace';

    // trạng thái login + email ban đầu
    this.isLoggedIn = this.auth.isLoggedIn();
    this.userEmail = this.auth.getCurrentUserEmail();

    // lắng nghe thay đổi thông tin user
    this.auth.me$.subscribe((me) => {
      this.me = me;
      if (me) {
        this.isLoggedIn = true;
        this.userEmail = me.email;
      } else {
        this.isLoggedIn = false;
        this.userEmail = null;
      }
    });

    // nếu đã có token nhưng chưa có profile → fetchMe
    if (this.isLoggedIn && !this.me) {
      this.auth.fetchMe().subscribe({
        next: () => {},
        error: () => {},
      });
    }

    // Auto-read ?code=...
    this.route.queryParamMap.subscribe((params) => {
      const code = params.get('code');
      const batch = params.get('batch');

      if (batch) {
    this.activeBatchCode = batch.trim();
  }

      if (code && code.trim()) {
        const trimmed = code.trim();
        this.f.patchValue({ code: trimmed });
        this.runTrace(trimmed);
      }
    });
  }

  ngOnDestroy(): void {
    this.stopScan();
  }

  /* ========= HEADER / TOPBAR ACTIONS ========= */

  gotoDashboard(): void {
    if (this.isLoggedIn) {
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/auth/login']);
    }
  }

  gotoLogin(): void {
    this.menuOpen = false;
    this.router.navigate(['/auth/login']);
  }

  gotoProfile(): void {
    this.menuOpen = false;
    this.router.navigate(['/account/profile']);
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  getAvatarLetter(user: Me | null): string {
    if (!user) return '?';
    const name = (user.fullName || user.email || '').trim();
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  logout(): void {
    this.auth.logout();
    this.isLoggedIn = false;
    this.userEmail = null;
    this.me = null;
    this.menuOpen = false;
    this.router.navigate(['/auth/login']);
  }

  /* ========= FORM TRUY XUẤT ========= */

  submit(): void {
    if (this.f.invalid) {
      this.f.markAllAsTouched();
      return;
    }

    const code = String(this.f.value.code).trim();
    if (!code) return;

    this.runTrace(code);
  }

  private runTrace(code: string): void {
    this.loading = true;
    this.error = '';
    this.result = null;
    this.activeBatchCode

    this.trace.traceByCode(code).subscribe({
      next: (res) => {
        // --- LOGIC GỐC (Đã xóa Mock Data) ---
        this.activeBatchCode = res.activeBatchCode || null;
        // gom steps từ batches
        const steps: TraceStep[] = (res.batches ?? []).flatMap(
          (b) => b.steps ?? [],
        );

        // map scan logs thành scan history cho UI
        const scans = (res.scanLogs ?? []).map((l) => ({
          createdAt: l.at,
          location: null,
          device: l.ua ?? l.ip ?? 'Không rõ',
        }));

        this.result = { ...res, steps, scans };
        this.loading = false;

        setTimeout(() => {
          document
            .getElementById('trace-result-block')
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      },
      error: (err) => {
        this.loading = false;
        this.error =
          err?.error?.message || 'Không tìm thấy thông tin truy xuất.';
        this.result = null;
        console.error('Lỗi API Trace:', err); // Log lỗi ra F12 để kiểm tra
      },
    });
  }

  /* ========= QR SCAN ========= */

  toggleScan(): void {
    if (this.isScanning) {
      this.stopScan();
      return;
    }

    this.isScanning = true;
    this.scanError = '';
    this.scanLoading = true;
    this.lastScannedCode = null;

    // đợi Angular render <div id="qr-preview">
    setTimeout(() => {
      this.startScan();
    }, 0);
  }

  private async startScan(): Promise<void> {
    try {
      console.log('[QR] startScan init...');
      this.qrScanner = new Html5Qrcode('qr-preview');

      await this.qrScanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decoded: string) => {
          console.log('[QR] decoded:', decoded);
          this.lastScannedCode = decoded;

          this.f.patchValue({ code: decoded });
          this.stopScan();
          this.runTrace(decoded);
        },
        (_: unknown) => {
          // ignore decode error per frame
        }
      );

      console.log('[QR] startScan started.');
    } catch (err: any) {
      console.error('[QR] startScan error:', err);
      this.scanError =
        err?.message ||
        'Không thể mở camera. Hãy kiểm tra quyền truy cập trong trình duyệt.';
    } finally {
      this.scanLoading = false;
    }
  }

  private stopScan(): void {
    if (this.qrScanner) {
      this.qrScanner
        .stop()
        .catch((e: unknown) => {
          console.warn('[QR] stop error:', e);
        })
        .finally(() => {
          this.qrScanner?.clear();
          this.qrScanner = null;
        });
    }
    this.isScanning = false;
    this.scanLoading = false;
    this.scanError = '';
  }

  /* ========= PRODUCT IMAGE HELPER ========= */

  get productImageUrl(): string | null {
    const p: any = this.result?.product;
    return (
      p?.imageUrl ||
      p?.image ||
      p?.imagePath ||
      p?.thumbnailUrl ||
      p?.photoUrl ||
      null
    );
  }
}