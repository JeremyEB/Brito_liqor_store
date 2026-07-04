import { Routes } from '@angular/router';
import { ClientesComponent } from './pages/clientes/clientes.component';
import { SupplierComponent } from './pages/supplier/supplier.component';
import { InventoryComponent } from './pages/inventory/inventory.component';
import { EmployeesComponentComponent } from './pages/employees/employees-component.component';
import { FacturacionComponent } from './pages/facturacion/facturacion.component';
import { CreateFacturacionComponent } from './pages/create-facturacion/create-facturacion.component';

export const routes: Routes = [
    {
        path:'clientes',
        component: ClientesComponent
    },
    {
        path: 'suplidores',
        component: SupplierComponent
    },
    {
        path: 'inventario',
        component: InventoryComponent
    },
    {
        path: 'empleados',
        component: EmployeesComponentComponent
    },
    {
        path:'',
        redirectTo:'facturacion',
        pathMatch: 'full'
    },
    {
        path: 'facturacion',
        component: FacturacionComponent
    },
    {
        path: 'crear/factura',
        component: CreateFacturacionComponent
    }
];