import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { Empleados, EmpleadosRol } from '../../core/models/employees.model';
import { EmployeesService } from '../../core/services/employees.service';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';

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
  loading = false;
  errorMessage = '';
  isModalOpen = false;
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  constructor(
    private empleadosServices: EmployeesService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.loadEmployeesRol();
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
  }

  closeModal(): void {
    this.isModalOpen = false;
  }
}