import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { Empleados, EmpleadosRol } from '../../core/models/employees.model';
import { EmployeesService } from '../../core/services/employees.service';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Roles } from '../../core/models/roles.models';
import { rolesServices } from '../../core/services/roles.service';
import { finalize } from 'rxjs';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import {
  compareTableValues,
  matchesStatus,
  normalizeTableText,
  SortDirection,
  StatusFilter,
} from '../../core/utils/table-filter.util';
import {
  dominicanCedulaValidator,
  formatDominicanCedula,
} from '../../core/utils/dominican-cedula.util';
import { DominicanCedulaMaskDirective } from '../../shared/directives/dominican-cedula-mask.directive';

type EmployeeSortKey = 'name' | 'last_Name' | 'phone' | 'address' | 'cedula' | 'rol_Name' | 'is_Inactive';

@Component({
  selector: 'app-employees-component',
  standalone: true,
  imports: [
    NgIf,
    NgClass,
    NgForOf,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DominicanCedulaMaskDirective,
  ],
  templateUrl: './employees-component.component.html',
  styleUrl: './employees-component.component.scss',
})
export class EmployeesComponentComponent implements OnInit {
  empleados: Empleados[] = [];
  empleadosRol: EmpleadosRol[] = [];
  allEmployees: EmpleadosRol[] = [];
  roles: Roles[] = [];
  loading = false;
  errorMessage = '';
  searchTerm = '';
  statusFilter: StatusFilter = 'all';
  sortKey: EmployeeSortKey = 'name';
  sortDirection: SortDirection = 'asc';
  isModalOpen = false;
  saving = false;
  editingEmployeeId: number | null = null;
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;
  readonly employeeForm = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    last_Name: ['', Validators.required],
    phone: ['', Validators.required],
    address: [''],
    cedula: ['', [Validators.required, dominicanCedulaValidator]],
    rol_Id: [0, Validators.min(1)],
    password: ['', [Validators.required, Validators.minLength(8)]],
    is_Inactive: [false],
  });

  constructor(
    private empleadosServices: EmployeesService,
    private toastr: ToastrService,
    private rolesServices: rolesServices,
    private formBuilder: FormBuilder,
  ) { }

  ngOnInit(): void {
    this.loadEmployeesRol();
    this.loadRoles();
  }

  /*loadEmployeesRol(): void {
    this.loading = true;

    this.empleadosServices.getAllData().subscribe({
      next: (data) => {
        this.empleadosRol = data;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Error cargando empleados';
        this.loading = false;
      }
    });
  }*/

  loadRoles(): void {
    this.rolesServices.getAll().subscribe({
      next: (data) => {
        this.roles = data;
      },
      error: (error) => {
        console.error(error);
        this.toastr.error('Error cargando roles');
      }
    });
  }

  loadEmployeesRol(): void {
    this.loading = true;
    this.errorMessage = '';

    this.empleadosServices
      .getAllData()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (employees) => {
          this.allEmployees = employees;
          this.applyFilters(false);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Error cargando empleados';
        },
      });
  }

  applyFilters(resetPage = true): void {
    if (resetPage) this.pageNumber = 1;
    const search = normalizeTableText(this.searchTerm);
    const filtered = this.allEmployees.filter((employee) =>
      matchesStatus(employee.is_Inactive, this.statusFilter) &&
      (!search || [employee.name, employee.last_Name, employee.phone, employee.cedula, employee.rol_Name]
        .some((value) => normalizeTableText(value).includes(search))),
    );

    filtered.sort((first, second) => {
      const firstValue = this.sortKey === 'is_Inactive'
        ? (first.is_Inactive ? 'Inactivo' : 'Activo')
        : first[this.sortKey];
      const secondValue = this.sortKey === 'is_Inactive'
        ? (second.is_Inactive ? 'Inactivo' : 'Activo')
        : second[this.sortKey];
      return compareTableValues(firstValue, secondValue, this.sortDirection);
    });

    this.totalCount = filtered.length;
    this.totalPages = Math.ceil(this.totalCount / this.pageSize);
    this.pageNumber = this.totalPages ? Math.min(this.pageNumber, this.totalPages) : 1;
    const start = (this.pageNumber - 1) * this.pageSize;
    this.empleadosRol = filtered.slice(start, start + this.pageSize);
  }

  sortBy(key: EmployeeSortKey): void {
    if (this.sortKey === key) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    else { this.sortKey = key; this.sortDirection = 'asc'; }
    this.applyFilters();
  }

  sortIndicator(key: EmployeeSortKey): string {
    return this.sortKey !== key ? '↕' : this.sortDirection === 'asc' ? '↑' : '↓';
  }

  ariaSort(key: EmployeeSortKey): 'ascending' | 'descending' | 'none' {
    return this.sortKey !== key ? 'none' : this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.applyFilters();
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) return;
    this.pageNumber++;
    this.applyFilters(false);
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;

    this.pageNumber--;
    this.applyFilters(false);
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.applyFilters(false);
  }

  openModal(): void {
    this.editingEmployeeId = null;
    this.resetEmployeeForm();
    this.configurePasswordValidation(true);
    this.isModalOpen = true;
    this.loadRoles();
  }

  editEmployee(employee: EmpleadosRol): void {
    this.editingEmployeeId = employee.id;
    this.employeeForm.setValue({
      name: employee.name,
      last_Name: employee.last_Name,
      phone: employee.phone,
      address: employee.address,
      cedula: formatDominicanCedula(employee.cedula),
      rol_Id: employee.rol_Id,
      password: '',
      is_Inactive: employee.is_Inactive,
    });
    this.configurePasswordValidation(false);
    this.employeeForm.markAsPristine();
    this.employeeForm.markAsUntouched();
    this.isModalOpen = true;
  }

  private resetEmployeeForm(): void {
    this.employeeForm.reset({
      name: '',
      last_Name: '',
      phone: '',
      address: '',
      cedula: '',
      rol_Id: 0,
      password: '',
      is_Inactive: false,
    });
  }

  private configurePasswordValidation(isCreating: boolean): void {
    const passwordControl = this.employeeForm.controls.password;
    if (isCreating) {
      passwordControl.setValidators([
        Validators.required,
        Validators.minLength(8),
      ]);
    } else {
      passwordControl.clearValidators();
    }
    passwordControl.updateValueAndValidity({ emitEvent: false });
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  saveEmployee(): void {
    if (this.saving) return;

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      this.toastr.warning('Complete los campos obligatorios', 'Formulario Incompleto');
      return;
    }

    const formValue = this.employeeForm.getRawValue();
    const employeePayload = {
      name: formValue.name.trim(),
      last_Name: formValue.last_Name.trim(),
      phone: formValue.phone.trim(),
      address: formValue.address.trim(),
      cedula: formatDominicanCedula(formValue.cedula),
      rol_Id: formValue.rol_Id,
    };

    this.saving = true;
    const request$ = this.editingEmployeeId === null
      ? this.empleadosServices.CreateEmployees({
          ...employeePayload,
          password: formValue.password,
        })
      : this.empleadosServices.updateEmployee(this.editingEmployeeId, {
          ...employeePayload,
          is_Inactive: formValue.is_Inactive,
        });

    request$
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
      next: () => {
        this.closeModal();

        this.resetEmployeeForm();

        this.toastr.success(
          this.editingEmployeeId === null ? 'Empleado creado correctamente' : 'Empleado actualizado correctamente',
          'Éxito',
        );
        this.editingEmployeeId = null;

        this.pageNumber = 1;
        this.loadEmployeesRol();
      },
      error: (error) => {
        console.error(error);
        this.toastr.error(getApiErrorMessage(error));
      }
      });
  }
}
