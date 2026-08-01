import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LogOut, LucideAngularModule, Plus } from 'lucide-angular';
import { AuthenticatedEmployee } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import {
  getSidebarMenuForRole,
  SidebarMenuItem,
} from './sidebar-menu.config';

@Component({
  selector: 'app-aside',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
  ],
  templateUrl: './aside.component.html',
  styleUrl: './aside.component.scss',
})
export class AsideComponent {
  readonly icons = { logout: LogOut, plus: Plus };
  readonly employee: AuthenticatedEmployee | null;
  readonly visibleMenuItems: SidebarMenuItem[];

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {
    this.employee = this.authService.getAuthenticatedEmployee();
    this.visibleMenuItems = getSidebarMenuForRole(this.employee?.role);
  }

  get employeeInitials(): string {
    const names = this.employee?.fullName.trim().split(/\s+/).filter(Boolean) ?? [];
    if (!names.length) return 'US';

    return `${names[0][0] ?? ''}${names.at(-1)?.[0] ?? ''}`.toUpperCase();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
