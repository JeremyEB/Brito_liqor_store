import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { SupplierService } from '../../core/services/supplier.service';
import { Supplier } from '../../core/models/supplier.model';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import {
  compareTableValues,
  matchesStatus,
  normalizeTableText,
  SortDirection,
  StatusFilter,
} from '../../core/utils/table-filter.util';

type SupplierSortKey = 'name_Supply' | 'address' | 'phone' | 'rnc' | 'is_Inactive';

@Component({
  selector: 'app-supplier',
  standalone: true,
  imports: [NgIf, NgClass, NgForOf, CommonModule, FormsModule],
  templateUrl: './supplier.component.html',
  styleUrl: './supplier.component.scss',
})
export class SupplierComponent implements OnInit {
  supplier: Supplier[] = [];
  allSuppliers: Supplier[] = [];
  loading = false;
  errorMessage = '';
  searchTerm = '';
  statusFilter: StatusFilter = 'all';
  sortKey: SupplierSortKey = 'name_Supply';
  sortDirection: SortDirection = 'asc';
  isModalOpen = false;
  saving = false;
  editingSupplierId: number | null = null;
  newSupplier = {
    supplier_Name: '',
    address: '',
    phone: '',
    rnc: '',
    is_Inactive: false,
  };
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  constructor(
    private supplierServices: SupplierService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.loadSupplier();
  }

  /*loadSupplier(): void {
    this.loading = true;

    this.supplierServices.getAll().subscribe({
      next: (data) => {
        this.supplier = data;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Error cargando suplidores';
        this.loading = false;
      }
    })
  }*/

  loadSupplier(): void {
    this.loading = true;
    this.errorMessage = '';

    this.supplierServices
      .getAll()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (suppliers) => {
          this.allSuppliers = suppliers;
          this.applyFilters(false);
        },

        error: (error) => {
          console.error(error);

          this.errorMessage = 'Error cargando suplidores';

        },
      });
  }

  applyFilters(resetPage = true): void {
    if (resetPage) this.pageNumber = 1;
    const search = normalizeTableText(this.searchTerm);
    const filtered = this.allSuppliers.filter((supplier) =>
      matchesStatus(supplier.is_Inactive, this.statusFilter) &&
      (!search || [supplier.name_Supply, supplier.address, supplier.phone, supplier.rnc]
        .some((value) => normalizeTableText(value).includes(search))),
    );

    filtered.sort((first, second) => {
      const firstValue = this.sortKey === 'is_Inactive'
        ? (first.is_Inactive ? 'Inactivo' : 'Activo')
        : first[this.sortKey];
      const secondValue = this.sortKey === 'is_Inactive'
        ? (second.is_Inactive ? 'Inactivo' : 'Activo')
        : second[this.sortKey];
      return compareTableValues(firstValue, secondValue, this.sortDirection);
    });

    this.totalCount = filtered.length;
    this.totalPages = Math.ceil(this.totalCount / this.pageSize);
    this.pageNumber = this.totalPages ? Math.min(this.pageNumber, this.totalPages) : 1;
    const start = (this.pageNumber - 1) * this.pageSize;
    this.supplier = filtered.slice(start, start + this.pageSize);
  }

  sortBy(key: SupplierSortKey): void {
    if (this.sortKey === key) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    else { this.sortKey = key; this.sortDirection = 'asc'; }
    this.applyFilters();
  }

  sortIndicator(key: SupplierSortKey): string {
    return this.sortKey !== key ? '↕' : this.sortDirection === 'asc' ? '↑' : '↓';
  }

  ariaSort(key: SupplierSortKey): 'ascending' | 'descending' | 'none' {
    return this.sortKey !== key ? 'none' : this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.applyFilters();
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) return;

    this.pageNumber++;

    this.applyFilters(false);
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;

    this.pageNumber--;

    this.applyFilters(false);
  }

  changePageSize(): void {
    this.pageNumber = 1;

    this.applyFilters(false);
  }

  openModal(): void {
    this.editingSupplierId = null;
    this.resetSupplierForm();
    this.isModalOpen = true;
  }

  editSupplier(supplier: Supplier): void {
    this.editingSupplierId = supplier.id;
    this.newSupplier = {
      supplier_Name: supplier.name_Supply,
      address: supplier.address,
      phone: supplier.phone,
      rnc: supplier.rnc,
      is_Inactive: supplier.is_Inactive,
    };
    this.isModalOpen = true;
  }

  private resetSupplierForm(): void {
    this.newSupplier = { supplier_Name: '', address: '', phone: '', rnc: '', is_Inactive: false };
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  saveSupplier(): void {
    if (this.saving) return;
    this.newSupplier.supplier_Name = this.newSupplier.supplier_Name.trim();
    if (!this.newSupplier.supplier_Name) {
      this.toastr.warning(
        'Complete los campos obligatorios',
        'Formulario Incompleto',
      );
      return;
    }

    this.saving = true;
    const request$ = this.editingSupplierId === null
      ? this.supplierServices.createSupplier(this.newSupplier)
      : this.supplierServices.updateSupplier(this.editingSupplierId, this.newSupplier);

    request$
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
      next: () => {
        this.closeModal();
        this.resetSupplierForm();
        this.toastr.success(
          this.editingSupplierId === null ? 'Suplidor creado correctamente' : 'Suplidor actualizado correctamente',
          'Éxito',
        );
        this.editingSupplierId = null;
        this.loadSupplier();
      },
      error: (error) => {
        console.error(error);
        this.toastr.error(getApiErrorMessage(error));
      },
      });
  }

}
