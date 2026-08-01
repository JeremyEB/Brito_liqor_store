import { Component } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Search, Bell, LogOut } from 'lucide-angular';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AuthenticatedEmployee } from '../../core/models/auth.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
   icons = {
    search: Search,
    bell: Bell,
    logout: LogOut
  };

  readonly employee: AuthenticatedEmployee | null;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {
    this.employee = this.authService.getAuthenticatedEmployee();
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
