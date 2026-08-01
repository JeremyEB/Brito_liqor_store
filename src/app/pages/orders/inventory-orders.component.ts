import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Eye, LucideAngularModule, PackagePlus, X } from 'lucide-angular';
import { finalize } from 'rxjs';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import { InventoryEntryDetail, InventoryEntryListItem } from './models/inventory-entry.model';
import { InventoryEntriesService } from './services/inventory-entries.service';
import {
  compareTableValues,
  matchesStatus,
  normalizeTableText,
  SortDirection,
  StatusFilter,
} from '../../core/utils/table-filter.util';

type OrderSortKey = 'id' | 'supplierName' | 'employeeName' | 'supplierInvoiceNumber' | 'productLines' | 'totalUnits' | 'totalPurchase' | 'createdDate' | 'isInactive';

@Component({
  selector: 'app-inventory-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './inventory-orders.component.html',
  styleUrl: './inventory-orders.component.scss',
})
export class InventoryOrdersComponent implements OnInit {
  readonly icons = { view: Eye, add: PackagePlus, close: X };
  entries: InventoryEntryListItem[] = [];
  allEntries: InventoryEntryListItem[] = [];
  selectedEntry: InventoryEntryDetail | null = null;
  loading = false;
  detailLoading = false;
  errorMessage = '';
  searchTerm = '';
  statusFilter: StatusFilter = 'all';
  sortKey: OrderSortKey = 'createdDate';
  sortDirection: SortDirection = 'desc';
  detailError = '';
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  constructor(
    private readonly entriesService: InventoryEntriesService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadEntries();
  }

  loadEntries(): void {
    this.loading = true;
    this.errorMessage = '';

    this.entriesService.getAll()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (entries) => {
          this.allEntries = entries;
          this.applyFilters(false);
        },
        error: (error) => (this.errorMessage = getApiErrorMessage(error)),
      });
  }

  applyFilters(resetPage = true): void {
    if (resetPage) this.pageNumber = 1;
    const search = normalizeTableText(this.searchTerm);
    const filtered = this.allEntries.filter((entry) =>
      matchesStatus(entry.isInactive, this.statusFilter) &&
      (!search || [
        entry.id,
        entry.supplierName,
        entry.employeeName,
        entry.supplierInvoiceNumber,
        entry.observation,
      ].some((value) => normalizeTableText(value).includes(search))),
    );

    filtered.sort((first, second) => {
      const firstValue = this.sortKey === 'isInactive'
        ? (first.isInactive ? 'Inactivo' : 'Activo')
        : first[this.sortKey];
      const secondValue = this.sortKey === 'isInactive'
        ? (second.isInactive ? 'Inactivo' : 'Activo')
        : second[this.sortKey];
      return compareTableValues(firstValue, secondValue, this.sortDirection);
    });

    this.totalCount = filtered.length;
    this.totalPages = Math.ceil(this.totalCount / this.pageSize);
    this.pageNumber = this.totalPages ? Math.min(this.pageNumber, this.totalPages) : 1;
    const start = (this.pageNumber - 1) * this.pageSize;
    this.entries = filtered.slice(start, start + this.pageSize);
  }

  sortBy(key: OrderSortKey): void {
    if (this.sortKey === key) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    else {
      this.sortKey = key;
      this.sortDirection = key === 'createdDate' || key === 'id' ? 'desc' : 'asc';
    }
    this.applyFilters();
  }

  sortIndicator(key: OrderSortKey): string {
    return this.sortKey !== key ? '↕' : this.sortDirection === 'asc' ? '↑' : '↓';
  }

  ariaSort(key: OrderSortKey): 'ascending' | 'descending' | 'none' {
    return this.sortKey !== key ? 'none' : this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.applyFilters();
  }

  openDetail(id: number): void {
    this.selectedEntry = null;
    this.detailError = '';
    this.detailLoading = true;

    this.entriesService.getById(id)
      .pipe(finalize(() => (this.detailLoading = false)))
      .subscribe({
        next: (entry) => (this.selectedEntry = entry),
        error: (error) => (this.detailError = getApiErrorMessage(error)),
      });
  }

  closeDetail(): void {
    this.selectedEntry = null;
    this.detailError = '';
    this.detailLoading = false;
  }

  createOrder(): void {
    this.router.navigate(['/pedidos/nuevo']);
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;
    this.pageNumber--;
    this.applyFilters(false);
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) return;
    this.pageNumber++;
    this.applyFilters(false);
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.applyFilters(false);
  }
}
