import { Component } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Search, Bell, LogOut } from 'lucide-angular';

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
}
