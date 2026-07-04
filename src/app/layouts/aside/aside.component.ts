import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { CommonModule } from '@angular/common';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  ReceiptText,
  Settings,
  HelpCircle,
  Plus,
  Truck,
  Users,
  UserRound,
  Wine,
  Warehouse,
  ShoppingCart,
  ChartColumn,
  CreditCard,
  CircleDollarSign,
  BadgeDollarSign,
  ClipboardList
} from 'lucide-angular';

@Component({
  selector: 'app-aside',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    CommonModule
  ],
  templateUrl: './aside.component.html',
  styleUrl: './aside.component.scss'
})
export class AsideComponent {

  icons = {
    dashboard: LayoutDashboard,
    suplidores: Truck,
    clientes: Users,
    empleados: UserRound,
    productos: Wine,
    inventory: Warehouse,
    pos: ShoppingCart,
    facturas: ReceiptText,
    reportes: ChartColumn,
    pagos: CreditCard,
    ingresos: CircleDollarSign,
    finanzas: BadgeDollarSign,
    ordenes: ClipboardList,
    settings: Settings,
    support: HelpCircle,
    plus: Plus
  };

  menuItems = [
    {
      label: 'Dashboard',
      icon: this.icons.dashboard,
      route: '/dashboard'
    },

    {
      label: 'Clientes',
      icon: this.icons.clientes,
      route: '/clientes'
    },

    {
      label: 'Empleados',
      icon: this.icons.empleados,
      route: '/empleados'
    },

    {
      label: 'Suplidores',
      icon: this.icons.suplidores,
      route: '/suplidores'
    },

    {
      label: 'Productos',
      icon: this.icons.productos,
      route: '/productos'
    },

    {
      label: 'Inventario',
      icon: this.icons.inventory,
      route: '/inventario'
    },

    {
      label: 'Punto de Venta',
      icon: this.icons.pos,
      route: '/pos'
    },

    {
      label: 'Facturación',
      icon: this.icons.facturas,
      route: '/facturacion'
    },
    {
      label: 'Reportes',
      icon: this.icons.reportes,
      route: '/reportes'
    }
  ];
}