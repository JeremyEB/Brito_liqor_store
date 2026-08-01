import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent,
      ),
    children: [
      {
        path: 'clientes',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor', 'Cajero'] },
        loadComponent: () =>
          import('./pages/clientes/clientes.component').then(
            (m) => m.ClientesComponent,
          ),
      },
      {
        path: 'suplidores',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor'] },
        loadComponent: () =>
          import('./pages/supplier/supplier.component').then(
            (m) => m.SupplierComponent,
          ),
      },
      {
        path: 'inventario',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor'] },
        loadComponent: () =>
          import('./pages/inventory/inventory.component').then(
            (m) => m.InventoryComponent,
          ),
      },
      {
        path: 'empleados',
        canActivate: [roleGuard],
        data: { roles: ['Administrador'] },
        loadComponent: () =>
          import('./pages/employees/employees-component.component').then(
            (m) => m.EmployeesComponentComponent,
          ),
      },
      {
        path: 'productos',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor'] },
        loadComponent: () =>
          import('./pages/product/product.component').then(
            (m) => m.ProductComponent,
          ),
      },
      {
        path: 'facturacion',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor', 'Cajero'] },
        loadComponent: () =>
          import('./pages/facturacion/facturacion.component').then(
            (m) => m.FacturacionComponent,
          ),
      },
      {
        path: 'crear/factura',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor', 'Cajero'] },
        loadComponent: () =>
          import('./pages/create-facturacion/create-facturacion.component').then(
            (m) => m.CreateFacturacionComponent,
          ),
      },
      {
        path: 'reportes',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor'] },
        loadComponent: () =>
          import('./pages/reports/sales-report.component').then(
            (m) => m.SalesReportComponent,
          ),
      },
      {
        path: 'pedidos',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor'] },
        loadComponent: () =>
          import('./pages/orders/inventory-orders.component').then(
            (m) => m.InventoryOrdersComponent,
          ),
      },
      {
        path: 'pedidos/nuevo',
        canActivate: [roleGuard],
        data: { roles: ['Administrador', 'Supervisor'] },
        loadComponent: () =>
          import('./pages/orders/create-inventory-order.component').then(
            (m) => m.CreateInventoryOrderComponent,
          ),
      },
      {
        path: 'acceso-denegado',
        loadComponent: () =>
          import('./pages/access-denied/access-denied.component').then(
            (m) => m.AccessDeniedComponent,
          ),
      },
      {
        path: 'configuracion',
        canActivate: [roleGuard],
        data: { roles: ['Administrador'] },
        loadComponent: () =>
          import('./pages/settings/settings.component').then(
            (m) => m.SettingsComponent,
          ),
      },
      { path: 'dashboard', redirectTo: 'facturacion', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
