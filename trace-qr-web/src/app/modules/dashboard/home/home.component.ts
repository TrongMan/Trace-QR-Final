import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, Subscription } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { Me } from '../../../core/models/auth.models';
import { ProductService } from '../../../core/services/product.service';
import { BatchService } from '../../../core/services/batch.service';
import { QRCodeService } from '../../../core/services/qrcode.service';

import {
  DashboardService,
  ScanlogSummary,
} from '../../../core/services/dashboard.service';

import {
  Chart,
  ChartConfiguration,
  ChartOptions,
} from 'chart.js/auto';

// ===== CUSTOM PLUGIN: shadow + value labels trên đầu cột =====
const barExtrasPlugin: any = {
  id: 'barExtrasPlugin',

  beforeDatasetsDraw(chart: any) {
    const { ctx } = chart;
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.9)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
  },

  afterDatasetsDraw(chart: any) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    const dataset = chart.data.datasets[0];

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = '#e5e7eb';
    ctx.font =
      '500 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    meta.data.forEach((bar: any, index: number) => {
      const value = dataset.data[index] as number | undefined;
      if (value == null) return;

      const x = bar.x;
      const y = bar.y - 6;
      ctx.fillText(String(value), x, y);
    });

    ctx.restore();
  },
};

Chart.register(barExtrasPlugin);

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [CommonModule, RouterLink, FormsModule],
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  me: Me | null = null;

  // dashboard stats
  totalProducts: number | null = null;
  totalBatches: number | null = null;
  totalQRCodes: number | null = null;
  totalScansToday: number | null = null;

  // 3 bản ghi mới nhất
  latestProducts: any[] = [];
  latestBatches: any[] = [];
  latestQRCodes: any[] = [];

  // hoạt động gần đây (scanlog)
  activities: ScanlogSummary['recent'] = [];

  // global search
  searchTerm = '';
  statsLoading = false;

  // Chart.js
  @ViewChild('overviewChart') overviewChartRef?: ElementRef<HTMLCanvasElement>;
  private chart: Chart | null = null;
  private statsSub?: Subscription;

  // labels + icon cho trục X
  private readonly labels = ['Sản phẩm', 'Lô hàng', 'QR Code'];
  private readonly labelIcons = ['📦', '📦', '🔗'];

  private chartDataConfig: ChartConfiguration<'bar'>['data'] = {
    labels: this.labels,
    datasets: [
      {
        label: 'Số lượng',
        data: [0, 0, 0],
        backgroundColor: [
          'rgba(77, 171, 247, 0.9)',
          'rgba(105, 219, 124, 0.9)',
          'rgba(177, 151, 252, 0.95)',
        ],
        borderColor: [
          'rgba(77, 171, 247, 1)',
          'rgba(105, 219, 124, 1)',
          'rgba(177, 151, 252, 1)',
        ],
        borderWidth: 1.5,
        borderRadius: 12,
        barPercentage: 0.55,
        categoryPercentage: 0.6,
        maxBarThickness: 70,
      },
    ],
  };

  private chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 900,
      easing: 'easeOutCubic',
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e2e8f0',
          font: {
            size: 13,
            weight: 500,
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.96)',
        titleColor: '#e5e7eb',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.5)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#cbd5e1',
          font: { size: 13 },
          callback: (value, index) => {
            const i = index as number;
            const label = this.labels[i] ?? '';
            const icon = this.labelIcons[i] ?? '';
            return `${icon} ${label}`;
          },
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.12)',
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: '#cbd5e1',
          font: { size: 12 },
          stepSize: 10,
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.16)',
        },
      },
    },
  };

  constructor(
    private auth: AuthService,
    private products: ProductService,
    private batches: BatchService,
    private qrs: QRCodeService,
    private dashboard: DashboardService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.auth.fetchMe().subscribe({
      next: (res) => (this.me = res),
      error: () => (this.me = null),
    });

    this.loadStats();
  }

  ngAfterViewInit(): void {
    this.tryRenderChart();
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
    this.statsSub?.unsubscribe();
  }

  // ===== GLOBAL SEARCH =====
  onSearch(): void {
    const term = this.searchTerm.trim();
    if (!term) return;

    const lower = term.toLowerCase();

    if (lower.startsWith('qr-')) {
      this.router.navigate(['/dashboard/qrcodes'], {
        queryParams: { search: term },
      });
    } else if (lower.startsWith('batch') || lower.startsWith('lh-')) {
      this.router.navigate(['/dashboard/batches'], {
        queryParams: { search: term },
      });
    } else {
      this.router.navigate(['/dashboard/products'], {
        queryParams: { search: term },
      });
    }
  }

  // ===== DASHBOARD STATS =====
  private loadStats(): void {
    this.statsLoading = true;

    this.statsSub = forkJoin({
      products: this.products.listAll(),
      batches: this.batches.listAll(),
      qrcodes: this.qrs.list(),
      scanSummary: this.dashboard.getScanlogSummary(6),
    }).subscribe({
      next: (res) => {
        const productsRes = res.products;
        const batchesRes = res.batches;
        const qrcodesRes = res.qrcodes;
        const summary = res.scanSummary;

        const productItems = this.extractItems(productsRes);
        const batchItems = this.extractItems(batchesRes);
        const qrItems = Array.isArray(qrcodesRes)
          ? qrcodesRes
          : this.extractItems(qrcodesRes);

        this.totalProducts = this.getTotal(productsRes, productItems);
        this.totalBatches = this.getTotal(batchesRes, batchItems);
        this.totalQRCodes = this.getTotal(qrcodesRes, qrItems);

        // 3 bản ghi mới nhất
        this.latestProducts = productItems.slice(0, 3);
        this.latestBatches = batchItems.slice(0, 3);
        this.latestQRCodes = qrItems.slice(0, 3);

        // Lượt truy xuất hôm nay + hoạt động gần đây
        this.totalScansToday = summary?.todayCount ?? 0;
        this.activities = summary?.recent ?? [];

        this.updateChartData();
        this.statsLoading = false;
      },

      error: () => {
        this.totalProducts =
          this.totalBatches =
          this.totalQRCodes =
          this.totalScansToday =
            null;

        this.latestProducts = [];
        this.latestBatches = [];
        this.latestQRCodes = [];
        this.activities = [];

        this.updateChartData(true);
        this.statsLoading = false;
      },
    });
  }

  // Lấy danh sách items
  private extractItems(data: any): any[] {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.items)) return data.items;
    if (Array.isArray(data.data)) return data.data;
    return [];
  }

  // Lấy tổng: ưu tiên raw.total
  private getTotal(raw: any, items: any[]): number {
    if (raw && typeof raw.total === 'number') {
      return raw.total;
    }
    return items.length;
  }

  // ===== CHART HELPERS =====
  private updateChartData(reset = false): void {
    const prod = reset ? 0 : this.totalProducts ?? 0;
    const batch = reset ? 0 : this.totalBatches ?? 0;
    const qr = reset ? 0 : this.totalQRCodes ?? 0;

    this.chartDataConfig = {
      ...this.chartDataConfig,
      datasets: [
        {
          ...this.chartDataConfig.datasets[0],
          data: [prod, batch, qr],
        },
      ],
    };

    if (this.chart) {
      this.chart.data = this.chartDataConfig;
      this.chart.update();
    } else {
      this.tryRenderChart();
    }
  }

  private tryRenderChart(): void {
    if (!this.overviewChartRef || this.chart) return;

    const canvas = this.overviewChartRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const createGradient = (index: number): CanvasGradient => {
      const chartArea = this.chart?.chartArea;
      const topColors = ['#74c0fc', '#8ce99a', '#d0bfff'];
      const bottomColors = ['#4dabf7', '#69db7c', '#b197fc'];

      const top = topColors[index] ?? '#74c0fc';
      const bottom = bottomColors[index] ?? '#4dabf7';

      if (!chartArea) {
        const g = ctx.createLinearGradient(0, 0, 0, 300);
        g.addColorStop(0, top);
        g.addColorStop(1, bottom);
        return g;
      }

      const g = ctx.createLinearGradient(
        0,
        chartArea.bottom,
        0,
        chartArea.top,
      );
      g.addColorStop(0, bottom);
      g.addColorStop(1, top);
      return g;
    };

    (this.chartDataConfig.datasets[0].backgroundColor as any) =
      (ctxParam: any) => {
        const index = ctxParam.dataIndex ?? 0;
        return createGradient(index);
      };

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: this.chartDataConfig,
      options: this.chartOptions,
    });
  }
}
