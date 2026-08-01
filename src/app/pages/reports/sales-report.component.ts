import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BadgeDollarSign,
  CalendarDays,
  LucideAngularModule,
  PackageCheck,
  ReceiptText,
  RefreshCw,
  TrendingUp,
} from 'lucide-angular';
import { finalize, Subscription } from 'rxjs';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import { SalesReport, SalesReportPeriod } from './models/sales-report.model';
import { ReportsService } from './services/reports.service';

@Component({
  selector: 'app-sales-report',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './sales-report.component.html',
  styleUrl: './sales-report.component.scss',
})
export class SalesReportComponent implements OnInit, OnDestroy {
  readonly icons = {
    sales: BadgeDollarSign,
    invoices: ReceiptText,
    units: PackageCheck,
    profit: TrendingUp,
    ticket: CalendarDays,
    refresh: RefreshCw,
  };

  report: SalesReport | null = null;
  selectedPeriod: SalesReportPeriod = 'month';
  fechaDesde = '';
  fechaHasta = '';
  loading = false;
  errorMessage = '';
  private request?: Subscription;

  constructor(private readonly reportsService: ReportsService) {}

  ngOnInit(): void {
    this.selectPeriod('month');
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  selectPeriod(period: SalesReportPeriod): void {
    this.selectedPeriod = period;
    if (period === 'custom') return;

    const today = this.startOfDay(new Date());
    let from = new Date(today);

    if (period === 'week') {
      const day = today.getDay() || 7;
      from.setDate(today.getDate() - day + 1);
    } else if (period === 'month') {
      from = new Date(today.getFullYear(), today.getMonth(), 1);
    }

    this.fechaDesde = this.toDateInput(from);
    this.fechaHasta = this.toDateInput(today);
    this.loadReport();
  }

  applyCustomRange(): void {
    this.selectedPeriod = 'custom';
    this.loadReport();
  }

  loadReport(): void {
    if (!this.fechaDesde || !this.fechaHasta) {
      this.errorMessage = 'Seleccione una fecha inicial y una fecha final.';
      return;
    }

    if (this.fechaHasta < this.fechaDesde) {
      this.errorMessage = 'La fecha final no puede ser menor que la fecha inicial.';
      return;
    }

    this.request?.unsubscribe();
    this.loading = true;
    this.errorMessage = '';

    this.request = this.reportsService
      .getSalesReport(this.fechaDesde, this.fechaHasta)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (report) => (this.report = report),
        error: (error) => {
          this.report = null;
          this.errorMessage = getApiErrorMessage(error);
        },
      });
  }

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private toDateInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
