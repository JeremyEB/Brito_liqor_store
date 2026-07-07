import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { Empleados, EmpleadosRol } from '../../core/models/employees.model';
import { EmployeesService } from '../../core/services/employees.service';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { Roles } from '../../core/models/roles.models';
import { rolesServices } from '../../core/services/roles.service';

@Component({
  selector: 'app-employees-component',
  standalone: true,
  imports: [NgIf, NgClass, NgForOf, CommonModule, FormsModule],
  templateUrl: './employees-component.component.html',
  styleUrl: './employees-component.component.scss',
})
export class EmployeesComponentComponent implements OnInit {
  empleados: Empleados[] = [];
  empleadosRol: EmpleadosRol[] = [];
  roles: Roles[] = [];
  loading = false;
  errorMessage = '';
  isModalOpen = false;
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;
  newEmployee = {
    name: '',
    last_Name: '',
    phone: '',
    address: '',
    cedula: '',
    rol_Id: 0
  };

  constructor(
    private empleadosServices: EmployeesService,
    private toastr: ToastrService,
    private rolesServices: rolesServices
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
      .getPaginated(this.pageNumber, this.pageSize)
      .subscribe({
        next: (data) => {
          this.empleadosRol = data.items;
          this.totalCount = data.totalCount;
          this.pageNumber = data.pageNumber;
          this.pageSize = data.pageSize;
          this.totalPages = data.totalPages;
          this.loading = false;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Error cargando empleados';
          this.loading = false;
        },
      });
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) return;
    this.pageNumber++;
    this.loadEmployeesRol();
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;

    this.pageNumber--;
    this.loadEmployeesRol();
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.loadEmployeesRol();
  }

  openModal(): void {
    this.isModalOpen = true;
    this.loadRoles();
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  saveEmployee(): void {
    if (
      this.newEmployee.name.trim() === '' ||
      this.newEmployee.last_Name.trim() === '' ||
      this.newEmployee.phone.trim() === '' ||
      !this.newEmployee.rol_Id
    ) {
      this.toastr.warning('Complete los campos obligatorios', 'Formulario Incompleto');
      return;
    }

    this.empleadosServices.CreateEmployees(this.newEmployee).subscribe({
      next: () => {
        this.closeModal();

        this.newEmployee = {
          name: '',
          last_Name: '',
          phone: '',
          address: '',
          cedula: '',
          rol_Id: 0
        };

        this.toastr.success('Empleado creado correctamente', 'Éxito');

        this.pageNumber = 1;
        this.loadEmployeesRol();
      },
      error: (error) => {
        console.error(error);
        this.toastr.error('Error creando empleado');
      }
    });
  }
}