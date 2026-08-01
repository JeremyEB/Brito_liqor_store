import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  LucideAngularModule,
  ShieldCheck,
  UserRound,
  Wine,
} from 'lucide-angular';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import {
  dominicanCedulaValidator,
  stripDominicanCedula,
} from '../../core/utils/dominican-cedula.util';
import { DominicanCedulaMaskDirective } from '../../shared/directives/dominican-cedula-mask.directive';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    DominicanCedulaMaskDirective,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  readonly icons = {
    eye: Eye,
    eyeOff: EyeOff,
    lock: LockKeyhole,
    login: LogIn,
    shield: ShieldCheck,
    user: UserRound,
    wine: Wine,
  };

  readonly loginForm = this.formBuilder.nonNullable.group({
    cedula: ['', [Validators.required, dominicanCedulaValidator]],
    password: ['', Validators.required],
  });

  loading = false;
  showPassword = false;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  submit(): void {
    if (this.loading) return;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.toastr.warning('Complete correctamente sus credenciales.', 'Formulario incompleto');
      return;
    }

    const formValue = this.loginForm.getRawValue();
    this.loading = true;

    this.authService
      .login({
        cedula: stripDominicanCedula(formValue.cedula),
        password: formValue.password,
      })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.toastr.success('Bienvenido a Brito Liquor Store.', 'Acceso correcto');
          this.router.navigate(['/dashboard']);
        },
        error: (error: unknown) => {
          const message =
            error instanceof HttpErrorResponse && error.status === 401
              ? 'Cédula o contraseña incorrecta.'
              : 'No fue posible iniciar sesión. Inténtelo nuevamente.';
          this.toastr.error(message, 'Error de autenticación');
        },
      });
  }
}
