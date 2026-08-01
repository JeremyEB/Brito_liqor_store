import { Component } from '@angular/core';
import { LucideAngularModule, Settings } from 'lucide-angular';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <section class="settings-page">
      <div class="icon"><lucide-angular [img]="settingsIcon" size="28" /></div>
      <span>CONFIGURACIÓN</span>
      <h1>Configuración del sistema</h1>
      <p>Este módulo está preparado para incorporar las opciones administrativas.</p>
    </section>
  `,
  styles: `
    .settings-page { min-height: 430px; display: flex; flex-direction: column; align-items: center;
      justify-content: center; color: #958883; text-align: center; border: 1px dashed #493936;
      border-radius: 14px; background: #151414; }
    .icon { width: 56px; height: 56px; margin-bottom: 16px; display: grid; place-items: center;
      color: #d0a05f; border: 1px solid #65482f; border-radius: 14px; background: #261e19; }
    span { color: #ae7b43; font-size: 9px; font-weight: 800; letter-spacing: .15em; }
    h1 { margin: 9px 0; color: #e8d9d1; font-family: 'Playfair Display', serif; font-size: 28px; }
    p { margin: 0; font-size: 12px; }
  `,
})
export class SettingsComponent {
  readonly settingsIcon = Settings;
}
