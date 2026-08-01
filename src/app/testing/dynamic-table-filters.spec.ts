import { InventoryComponent } from '../pages/inventory/inventory.component';
import { InventoryOrdersComponent } from '../pages/orders/inventory-orders.component';
import { SupplierComponent } from '../pages/supplier/supplier.component';
import { EmployeesComponentComponent } from '../pages/employees/employees-component.component';
import { EmpleadosRol } from '../core/models/employees.model';
import { Products } from '../core/models/product.model';
import { Supplier } from '../core/models/supplier.model';
import { InventoryEntryListItem } from '../pages/orders/models/inventory-entry.model';
import { FormBuilder } from '@angular/forms';

describe('Dynamic table filters', () => {
  it('filters employees by role and ignores accents', () => {
    const component = new EmployeesComponentComponent({} as never, {} as never, {} as never, new FormBuilder());
    component.allEmployees = [
      { id: 1, name: 'José', last_Name: 'Pérez', phone: '1', address: '', cedula: '1', rol_Name: 'Cajero', rol_Id: 1, is_Inactive: false },
      { id: 2, name: 'Ana', last_Name: 'Brito', phone: '2', address: '', cedula: '2', rol_Name: 'Gerente', rol_Id: 2, is_Inactive: false },
    ] as EmpleadosRol[];
    component.searchTerm = 'JOSE';

    component.applyFilters();

    expect(component.empleadosRol.map((employee) => employee.id)).toEqual([1]);
  });

  it('combines supplier search and inactive status', () => {
    const component = new SupplierComponent({} as never, {} as never);
    component.allSuppliers = [
      { id: 1, name_Supply: 'Distribuidora Nacional', address: '', phone: '', rnc: '101', is_Inactive: true },
      { id: 2, name_Supply: 'Bodega Central', address: '', phone: '', rnc: '202', is_Inactive: false },
    ] as Supplier[];
    component.searchTerm = 'nacional';
    component.statusFilter = 'inactive';

    component.applyFilters();

    expect(component.supplier.map((supplier) => supplier.id)).toEqual([1]);
  });

  it('filters inventory by category and sorts stock numerically', () => {
    const component = new InventoryComponent({} as never, {} as never);
    component.allInventory = [
      { id: 1, product_Name: 'Ron', description: '', categoria_Id: 3, amount: 12, is_Inactive: false },
      { id: 2, product_Name: 'Whisky', description: '', categoria_Id: 3, amount: 5, is_Inactive: false },
      { id: 3, product_Name: 'Vino', description: '', categoria_Id: 4, amount: 30, is_Inactive: false },
    ] as Products[];
    component.categoryFilter = 3;
    component.sortBy('amount');

    expect(component.inventario.map((product) => product.id)).toEqual([2, 1]);
  });

  it('finds an order by supplier invoice number', () => {
    const component = new InventoryOrdersComponent({} as never, {} as never);
    component.allEntries = [
      { id: 10, supplierName: 'Nacional', employeeName: 'Ana', supplierInvoiceNumber: 'FAC-100', observation: '', isInactive: false, createdDate: '2026-01-01' },
      { id: 11, supplierName: 'Central', employeeName: 'Luis', supplierInvoiceNumber: 'FAC-200', observation: '', isInactive: false, createdDate: '2026-01-02' },
    ] as InventoryEntryListItem[];
    component.searchTerm = 'fac-200';

    component.applyFilters();

    expect(component.entries.map((entry) => entry.id)).toEqual([11]);
  });
});
