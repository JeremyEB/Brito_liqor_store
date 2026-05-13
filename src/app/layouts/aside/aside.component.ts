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
  Plus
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
    pos: ShoppingBag,
    inventory: Package,
    billing: ReceiptText,
    settings: Settings,
    support: HelpCircle,
    plus: Plus
  };

  menuItems = [
    { label: 'Dashboard', icon: this.icons.dashboard, route: '/dashboard' },
    { label: 'Point of Sale', icon: this.icons.pos, route: '/pos' },
    { label: 'Inventory', icon: this.icons.inventory, route: '/inventory' },
    { label: 'Billing History', icon: this.icons.billing, route: '/billing' }
  ];
}
