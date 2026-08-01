import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryServices } from '../../core/services/inventory.service';
import { Products } from '../../core/models/product.model';
import { Category } from '../../core/models/category.model';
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

type InventorySortKey = 'product_Name' | 'coste' | 'price' | 'profit_Margins' | 'amount' | 'expired_Date' | 'description' | 'is_Inactive';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [NgIf, NgClass, NgForOf, CommonModule, FormsModule],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss',
})
export class InventoryComponent implements OnInit {
  inventario: Products[] = [];
  allInventory: Products[] = [];
  loading = false;
  errorMessage = '';
  searchTerm = '';
  statusFilter: StatusFilter = 'all';
  categoryFilter = 0;
  sortKey: InventorySortKey = 'product_Name';
  sortDirection: SortDirection = 'asc';
  isModalOpen = false;
  saving = false;
  editingProductId: number | null = null;
  originalStock = 0;
  categories: Category[] = [];
  newProduct = {
    productName: '',
    coste: 0,
    price: 0,
    profit_Margins: 0,
    amount: 0,
    description: '',
    categoria_Id: 0,
    expired_Date: null as string | null,
    is_Inactive: false,
  };
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  get suggestedPrice(): number {
    const cost = Number(this.newProduct.coste);
    const margin = Number(this.newProduct.profit_Margins);

    if (!Number.isFinite(cost) || !Number.isFinite(margin) || cost < 0 || margin < 0) {
      return 0;
    }

    return this.roundCurrency(cost * (1 + margin / 100));
  }

  get isPriceBelowSuggested(): boolean {
    const price = Number(this.newProduct.price);
    return Number.isFinite(price) && price + 0.005 < this.suggestedPrice;
  }

  get priceShortfall(): number {
    return this.roundCurrency(Math.max(this.suggestedPrice - Number(this.newProduct.price || 0), 0));
  }

  constructor(
    private inventoryServices: InventoryServices,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.loadInventory();
    this.loadCategory();
  }

  /*loadInventory(): void {
    this.loading = true;
    this.inventoryServices.getAll().subscribe({
      next: (data) => {
        this.inventario = data;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = "Error cargando inventario";
        this.loading = false;
      }
    })
  }*/

  loadInventory(): void {
    this.loading = true;
    this.errorMessage = '';

    this.inventoryServices
      .getAll()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (products) => {
          this.allInventory = products;
          this.applyFilters(false);
        },

        error: (error) => {
          console.error(error);

          this.errorMessage = 'Error cargando inventario';

        },
      });
  }

  applyFilters(resetPage = true): void {
    if (resetPage) this.pageNumber = 1;
    const search = normalizeTableText(this.searchTerm);
    const filtered = this.allInventory.filter((product) =>
      matchesStatus(product.is_Inactive, this.statusFilter) &&
      (!this.categoryFilter || product.categoria_Id === this.categoryFilter) &&
      (!search || [product.product_Name, product.description]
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
    this.inventario = filtered.slice(start, start + this.pageSize);
  }

  sortBy(key: InventorySortKey): void {
    if (this.sortKey === key) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    else { this.sortKey = key; this.sortDirection = 'asc'; }
    this.applyFilters();
  }

  sortIndicator(key: InventorySortKey): string {
    return this.sortKey !== key ? '↕' : this.sortDirection === 'asc' ? '↑' : '↓';
  }

  ariaSort(key: InventorySortKey): 'ascending' | 'descending' | 'none' {
    return this.sortKey !== key ? 'none' : this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.categoryFilter = 0;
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
    this.editingProductId = null;
    this.originalStock = 0;
    this.resetProductForm();
    this.isModalOpen = true;
  }

  editProduct(product: Products): void {
    this.editingProductId = product.id;
    this.originalStock = product.amount;
    this.newProduct = {
      productName: product.product_Name,
      coste: product.coste,
      price: product.price,
      profit_Margins: product.profit_Margins,
      amount: product.amount,
      description: product.description,
      categoria_Id: product.categoria_Id,
      expired_Date: product.expired_Date?.split('T')[0] ?? null,
      is_Inactive: product.is_Inactive,
    };
    this.isModalOpen = true;
  }

  private resetProductForm(): void {
    this.newProduct = {
      productName: '', coste: 0, price: 0, profit_Margins: 0, amount: 0,
      description: '', categoria_Id: 0, expired_Date: null, is_Inactive: false,
    };
  }

  recalculateSuggestedPrice(): void {
    this.newProduct.price = this.suggestedPrice;
  }

  private roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  loadCategory(): void {
    this.inventoryServices.getAllCategory().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  saveProduct(): void {
    if (this.saving) return;

    this.newProduct.productName = this.newProduct.productName.trim();
    if (
      !this.newProduct.productName ||
      !Number.isFinite(this.newProduct.coste) ||
      this.newProduct.coste < 0 ||
      !Number.isFinite(this.newProduct.price) ||
      this.newProduct.price <= 0 ||
      !Number.isFinite(this.newProduct.profit_Margins) ||
      this.newProduct.profit_Margins < 0 ||
      !Number.isInteger(this.newProduct.amount) ||
      this.newProduct.amount < 0 ||
      !this.newProduct.categoria_Id
    ) {
      this.toastr.warning(
        'Complete los campos; precio y stock deben tener valores válidos.',
        'Formulario inválido',
      );
      return;
    }

    if (
      this.editingProductId !== null &&
      this.newProduct.amount < this.originalStock &&
      !window.confirm(`El inventario se reducirá de ${this.originalStock} a ${this.newProduct.amount}. ¿Desea continuar?`)
    ) {
      return;
    }

    this.saving = true;
    const request$ = this.editingProductId === null
      ? this.inventoryServices.createProduct(this.newProduct)
      : this.inventoryServices.updateProduct(this.editingProductId, this.newProduct);

    request$
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
      next: () => {
        this.closeModal();
        this.resetProductForm();
        this.toastr.success(
          this.editingProductId === null ? 'Producto creado correctamente' : 'Producto actualizado correctamente',
          'Éxito',
        );
        this.editingProductId = null;
        this.loadInventory();
      },
      error: (error) => {
        console.error(error);
        this.toastr.error(getApiErrorMessage(error));
      },
      });
  }

}
