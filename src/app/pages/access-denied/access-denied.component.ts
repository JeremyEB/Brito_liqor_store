import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowLeft, LucideAngularModule, ShieldX } from 'lucide-angular';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <section class="access-denied">
      <div class="icon"><lucide-angular [img]="icons.shield" size="32" /></div>
      <span>ACCESO RESTRINGIDO</span>
      <h1>No tienes permisos para esta sección</h1>
      <p>Tu sesión es válida, pero tu rol no permite realizar esta operación.</p>
      <a routerLink="/dashboard">
        <lucide-angular [img]="icons.back" size="17" />
        Volver al dashboard
      </a>
    </section>
  `,
  styles: `
    :host { display: grid; min-height: calc(100vh - 150px); place-items: center; }
    .access-denied { width: min(480px, 100%); padding: 42px; border: 1px solid #493531;
      border-radius: 16px; background: #171515; color: #d9cbc4; text-align: center; }
    .icon { width: 60px; height: 60px; margin: 0 auto 20px; display: grid; place-items: center;
      border: 1px solid #77443f; border-radius: 16px; background: #2a1c1b; color: #df8580; }
    span { color: #b97770; font-size: 10px; font-weight: 800; letter-spacing: .15em; }
    h1 { margin: 11px 0; font-family: 'Playfair Display', serif; color: #f1e3dc; font-size: 27px; }
    p { margin: 0; color: #938681; font-size: 12px; line-height: 1.6; }
    a { width: fit-content; margin: 24px auto 0; padding: 10px 14px; display: flex; align-items: center;
      gap: 8px; border: 1px solid #755238; border-radius: 8px; color: #e0c4a0;
      text-decoration: none; background: #251c17; font-size: 12px; font-weight: 700; }
  `,
})
export class AccessDeniedComponent {
  readonly icons = { shield: ShieldX, back: ArrowLeft };
}
