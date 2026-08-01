import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ArrowLeft, LucideAngularModule, PackagePlus, Plus, Save, Trash2 } from 'lucide-angular';
import { ToastrService } from 'ngx-toastr';
import { finalize, forkJoin } from 'rxjs';
import { Empleados } from '../../core/models/employees.model';
import { Products } from '../../core/models/product.model';
import { Supplier } from '../../core/models/supplier.model';
import { EmployeesService } from '../../core/services/employees.service';
import { InventoryServices } from '../../core/services/inventory.service';
import { SupplierService } from '../../core/services/supplier.service';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import { CreateInventoryEntryRequest } from './models/inventory-entry.model';
import { InventoryEntriesService } from './services/inventory-entries.service';

interface OrderLineForm {
  productId: number;
  productName: string;
  quantity: number;
  unitCost: number;
  profitMargin: number;
  finalPrice: number;
}

@Component({
  selector: 'app-create-inventory-order',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './create-inventory-order.component.html',
  styleUrl: './create-inventory-order.component.scss',
})
export class CreateInventoryOrderComponent implements OnInit {
  readonly icons = { back: ArrowLeft, order: PackagePlus, add: Plus, save: Save, remove: Trash2 };
  suppliers: Supplier[] = [];
  employees: Empleados[] = [];
  products: Products[] = [];
  supplierId: number | null = null;
  employeeId: number | null = null;
  supplierInvoiceNumber = '';
  observation = '';
  selectedProductId: number | null = null;
  selectedQuantity = 1;
  selectedUnitCost = 0;
  selectedProfitMargin = 0;
  selectedFinalPrice = 0;
  lines: OrderLineForm[] = [];
  loading = false;
  saving = false;
  loadError = '';

  constructor(
    private readonly supplierService: SupplierService,
    private readonly employeesService: EmployeesService,
    private readonly inventoryService: InventoryServices,
    private readonly entriesService: InventoryEntriesService,
    private readonly toastr: ToastrService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadFormData();
  }

  get estimatedTotal(): number {
    return this.lines.reduce((total, line) => total + line.quantity * line.unitCost, 0);
  }

  get totalUnits(): number {
    return this.lines.reduce((total, line) => total + line.quantity, 0);
  }

  loadFormData(): void {
    this.loading = true;
    this.loadError = '';

    forkJoin({
      suppliers: this.supplierService.getAll(),
      employees: this.employeesService.getAll(),
      products: this.inventoryService.getAll(),
    }).pipe(finalize(() => (this.loading = false))).subscribe({
      next: ({ suppliers, employees, products }) => {
        this.suppliers = suppliers.filter((item) => !item.is_Inactive);
        this.employees = employees.filter((item) => !item.is_Inactive);
        this.products = products.filter((item) => !item.is_Inactive);
      },
      error: (error) => (this.loadError = getApiErrorMessage(error)),
    });
  }

  selectProduct(): void {
    const product = this.products.find((item) => item.id === Number(this.selectedProductId));
    this.selectedUnitCost = product?.coste ?? 0;
    this.selectedProfitMargin = product?.profit_Margins ?? 0;
    this.selectedFinalPrice =
      product?.price ??
      this.calculateSuggestedPrice(
        this.selectedUnitCost,
        this.selectedProfitMargin,
      );
  }

  recalculateSelectedPrice(): void {
    this.selectedUnitCost = this.normalizeNonNegative(this.selectedUnitCost);
    this.selectedProfitMargin = this.normalizeNonNegative(
      this.selectedProfitMargin,
    );
    this.selectedFinalPrice = this.calculateSuggestedPrice(
      this.selectedUnitCost,
      this.selectedProfitMargin,
    );
  }

  addLine(): void {
    const product = this.products.find((item) => item.id === Number(this.selectedProductId));
    const quantity = Number(this.selectedQuantity);
    const unitCost = Number(this.selectedUnitCost);
    const profitMargin = Number(this.selectedProfitMargin);
    const finalPrice = Number(this.selectedFinalPrice);

    if (!product) {
      this.toastr.warning('Seleccione un producto.');
      return;
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      this.toastr.warning('La cantidad debe ser un número entero mayor a cero.');
      return;
    }
    if (!Number.isFinite(unitCost) || unitCost < 0) {
      this.toastr.warning('El costo unitario no puede ser negativo.');
      return;
    }
    if (!Number.isFinite(profitMargin) || profitMargin < 0) {
      this.toastr.warning('El margen de ganancia no puede ser negativo.');
      return;
    }
    if (!Number.isFinite(finalPrice) || finalPrice < 0) {
      this.toastr.warning('El precio final no puede ser negativo.');
      return;
    }
    if (this.lines.some((line) => line.productId === product.id)) {
      this.toastr.warning('El producto ya está agregado; modifique su línea existente.');
      return;
    }

    this.lines = [...this.lines, {
      productId: product.id,
      productName: product.product_Name,
      quantity,
      unitCost,
      profitMargin,
      finalPrice,
    }];
    this.selectedProductId = null;
    this.selectedQuantity = 1;
    this.selectedUnitCost = 0;
    this.selectedProfitMargin = 0;
    this.selectedFinalPrice = 0;
  }

  normalizeLine(line: OrderLineForm): void {
    line.quantity = Number(line.quantity);
    line.unitCost = this.normalizeNonNegative(line.unitCost);
    line.profitMargin = this.normalizeNonNegative(line.profitMargin);
    line.finalPrice = this.normalizeNonNegative(line.finalPrice);
    if (!Number.isInteger(line.quantity) || line.quantity < 1) line.quantity = 1;
    this.lines = [...this.lines];
  }

  recalculateLinePrice(line: OrderLineForm): void {
    this.normalizeLine(line);
    line.finalPrice = this.calculateSuggestedPrice(
      line.unitCost,
      line.profitMargin,
    );
    this.lines = [...this.lines];
  }

  calculateSuggestedPrice(unitCost: number, profitMargin: number): number {
    const cost = this.normalizeNonNegative(unitCost);
    const margin = this.normalizeNonNegative(profitMargin);
    return Math.round((cost * (1 + margin / 100) + Number.EPSILON) * 100) / 100;
  }

  isPriceBelowMargin(
    line: Pick<OrderLineForm, 'unitCost' | 'profitMargin' | 'finalPrice'>,
  ): boolean {
    return (
      Number(line.finalPrice) <
      this.calculateSuggestedPrice(line.unitCost, line.profitMargin)
    );
  }

  removeLine(productId: number): void {
    this.lines = this.lines.filter((line) => line.productId !== productId);
  }

  saveOrder(): void {
    if (this.saving) return;
    if (!this.supplierId || !this.employeeId) {
      this.toastr.warning('Seleccione el suplidor y el empleado responsable.');
      return;
    }
    if (!this.lines.length) {
      this.toastr.warning('Agregue al menos un producto al pedido.');
      return;
    }
    if (this.lines.some((line) =>
      !Number.isInteger(line.quantity) ||
      line.quantity <= 0 ||
      !Number.isFinite(line.unitCost) ||
      line.unitCost < 0 ||
      !Number.isFinite(line.profitMargin) ||
      line.profitMargin < 0 ||
      !Number.isFinite(line.finalPrice) ||
      line.finalPrice < 0
    )) {
      this.toastr.warning('Revise cantidades, costos, márgenes y precios.');
      return;
    }

    const request: CreateInventoryEntryRequest = {
      supplierId: this.supplierId,
      employeeId: this.employeeId,
      supplierInvoiceNumber: this.supplierInvoiceNumber.trim(),
      observation: this.observation.trim(),
      details: this.lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        unitCost: line.unitCost,
        profitMargin: line.profitMargin,
        finalPrice: line.finalPrice,
      })),
    };

    this.saving = true;
    this.entriesService.create(request)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (response) => {
          this.toastr.success(`${response.message} El inventario fue actualizado.`);
          this.router.navigate(['/pedidos']);
        },
        error: (error) => this.toastr.error(getApiErrorMessage(error)),
      });
  }

  goBack(): void {
    this.router.navigate(['/pedidos']);
  }

  private normalizeNonNegative(value: number): number {
    const numericValue = Number(value);
    return Number.isFinite(numericValue) && numericValue >= 0
      ? numericValue
      : 0;
  }
}
